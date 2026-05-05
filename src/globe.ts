// Globe + continent dot grid + drag-to-orbit camera. Detonation rendering is
// handled by Detonations (in detonations.ts) — this module owns the scene
// chrome: sphere, atmosphere, stars, continents.
import * as THREE from "three";
import { CONTINENT_BOXES, isLand } from "./landmass.js";
import { llToVec3 } from "./coords.js";
import { buildComposer } from "./crt.js";

export class GlobeScene {
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly globe = new THREE.Group();
  private composer: ReturnType<typeof buildComposer>;
  private clock = new THREE.Clock();
  private isDragging = false;
  private lastPointer = { x: 0, y: 0 };
  private targetYaw = 0;
  private targetPitch = 0;
  private currentYaw = 0;
  private currentPitch = 0;
  private animateFns: ((dt: number, now: number) => void)[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.setClearColor(0x040201, 1);

    this.camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(0, 0.6, 4.2);
    this.camera.lookAt(0, 0, 0);

    this.scene.add(this.globe);
    this.globe.add(this.buildBaseSphere());
    this.globe.add(this.buildAtmosphere());
    this.globe.add(this.buildContinentDots());
    this.globe.add(this.buildGraticule());

    this.scene.add(this.buildStars());

    window.addEventListener("resize", () => this.onResize());
    this.installPointerControls();
    this.composer = buildComposer(this.renderer, this.scene, this.camera);
  }

  /** Hook for sub-systems (detonations, etc.) to run their own per-frame work. */
  onAnimate(fn: (dt: number, now: number) => void) {
    this.animateFns.push(fn);
  }

  start() {
    const tick = () => {
      const dt = this.clock.getDelta();
      const now = performance.now();
      if (!this.isDragging) this.targetYaw += dt * 0.025;
      this.currentYaw += (this.targetYaw - this.currentYaw) * 0.12;
      this.currentPitch += (this.targetPitch - this.currentPitch) * 0.12;
      this.globe.rotation.y = this.currentYaw;
      this.globe.rotation.x = this.currentPitch;
      for (const fn of this.animateFns) fn(dt, now);
      this.composer.composer.render();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ─── scene chrome ───────────────────────────────────────────────────────

  private buildBaseSphere(): THREE.Object3D {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x0a0500,
      transparent: true,
      opacity: 1,
    });
    return new THREE.Mesh(new THREE.SphereGeometry(0.985, 48, 32), mat);
  }

  private buildAtmosphere(): THREE.Object3D {
    return new THREE.Mesh(
      new THREE.SphereGeometry(1.04, 48, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffb060,
        transparent: true,
        opacity: 0.06,
        side: THREE.BackSide,
      }),
    );
  }

  /** Sample roughly-evenly distributed points on the sphere; keep land. */
  private buildContinentDots(): THREE.Object3D {
    const positions: number[] = [];
    const N = 22000;
    // Fibonacci sphere — uniform on the sphere so dot density is constant.
    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = phi * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const lat = Math.asin(y) * (180 / Math.PI);
      // atan2 → [-π, π]; convert and flip sign so positive lon goes east.
      const lon = -Math.atan2(z, x) * (180 / Math.PI);
      if (!isLand(lat, lon)) continue;
      const v = llToVec3(lat, lon, 1.001);
      positions.push(v.x, v.y, v.z);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffb060,
      size: 1.6,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.92,
    });
    return new THREE.Points(geo, mat);
  }

  /** Equator + meridians, faintly drawn — gives orientation. */
  private buildGraticule(): THREE.Object3D {
    const group = new THREE.Group();
    const mat = new THREE.LineBasicMaterial({
      color: 0x4a3010,
      transparent: true,
      opacity: 0.55,
    });
    // Equator + 30° latitude rings
    for (const lat of [-60, -30, 0, 30, 60]) {
      const segs = 96;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= segs; i++) {
        const lon = -180 + (i / segs) * 360;
        pts.push(llToVec3(lat, lon, 1.0015));
      }
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      group.add(new THREE.Line(g, mat));
    }
    // Meridians every 30°
    for (let lon = -180; lon < 180; lon += 30) {
      const segs = 64;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= segs; i++) {
        const lat = -89 + (i / segs) * 178;
        pts.push(llToVec3(lat, lon, 1.0015));
      }
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      group.add(new THREE.Line(g, mat));
    }
    return group;
  }

  private buildStars(): THREE.Object3D {
    const stars = new THREE.BufferGeometry();
    const count = 1100;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 40 + Math.random() * 12;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    stars.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(
      stars,
      new THREE.PointsMaterial({ color: 0xffd9a0, size: 0.04, sizeAttenuation: false }),
    );
  }

  // ─── interaction ────────────────────────────────────────────────────────

  private onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.composer.resize();
  }

  private installPointerControls() {
    const el = this.renderer.domElement;
    el.addEventListener("pointerdown", (e) => {
      this.isDragging = true;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointerup", (e) => {
      this.isDragging = false;
      el.releasePointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.targetYaw += dx * 0.005;
      this.targetPitch = THREE.MathUtils.clamp(
        this.targetPitch + dy * 0.005, -1.2, 1.2,
      );
    });
    el.addEventListener("wheel", (e) => {
      e.preventDefault();
      const next = THREE.MathUtils.clamp(
        this.camera.position.length() + e.deltaY * 0.003,
        2.5, 10,
      );
      this.camera.position.setLength(next);
    }, { passive: false });
  }

  /** Briefly raise CRT distortion to react to the largest detonation each frame. */
  pulseCrt(strength = 1.4, ms = 600) {
    this.composer.setIntensity(strength);
    setTimeout(() => this.composer.setIntensity(1.0), ms);
  }
}

// Hand off the continent box list for any visual that wants to draw outlines.
export const _continents = CONTINENT_BOXES;
