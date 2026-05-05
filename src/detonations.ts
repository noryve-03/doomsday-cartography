// Per-detonation particles + shockwave rings. The whole archive is built up
// front; the time cursor controls which ones are "lit". Scrubbing back wipes
// them; scrubbing forward animates fresh blooms for any newly-revealed tests.
import * as THREE from "three";
import { llToVec3 } from "./coords.js";
import { COUNTRY_COLOR, type ParticleTest, type Country } from "./data.js";

const GLOBE_R = 1;
const FLASH_DURATION_MS = 2200; // bloom + ring lifetime
const HIGHLIGHT_RADIUS = 0.014;
const BACKGROUND_RADIUS = 0.006;

export interface DetonationsOpts {
  scene: THREE.Object3D;
  data: ParticleTest[];
}

export class Detonations {
  private dotsByYear = new Map<number, ParticleTest[]>();
  private liveFlashes: Flash[] = [];
  private highlightLayer = new THREE.Group();
  private flashLayer = new THREE.Group();
  private dotLayer = new THREE.Group();
  private dotMeshByCountry = new Map<Country, { mesh: THREE.Points; reveal: Float32Array }>();
  private allRevealed = new Set<number>(); // ParticleTest indices currently visible
  private all: ParticleTest[];

  constructor(private opts: DetonationsOpts) {
    this.all = opts.data;
    opts.scene.add(this.dotLayer);
    opts.scene.add(this.highlightLayer);
    opts.scene.add(this.flashLayer);
    this.bucketByYear();
    this.buildBackgroundDots();
    this.buildHighlightMarkers();
  }

  // ─── construction ────────────────────────────────────────────────────────

  private bucketByYear() {
    for (const p of this.all) {
      let arr = this.dotsByYear.get(p.year);
      if (!arr) {
        arr = [];
        this.dotsByYear.set(p.year, arr);
      }
      arr.push(p);
    }
  }

  /** One BufferGeometry per country, with per-vertex revelation flag. */
  private buildBackgroundDots() {
    const byCountry = new Map<Country, ParticleTest[]>();
    for (const p of this.all) {
      if (p.highlight) continue; // highlights have their own mesh
      let arr = byCountry.get(p.country);
      if (!arr) {
        arr = [];
        byCountry.set(p.country, arr);
      }
      arr.push(p);
    }
    for (const [country, arr] of byCountry) {
      const positions = new Float32Array(arr.length * 3);
      const reveal = new Float32Array(arr.length); // 0..1 fade-in
      for (let i = 0; i < arr.length; i++) {
        const p = arr[i]!;
        const v = llToVec3(p.lat, p.lon, GLOBE_R * 1.005);
        positions[i * 3 + 0] = v.x;
        positions[i * 3 + 1] = v.y;
        positions[i * 3 + 2] = v.z;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("aReveal", new THREE.BufferAttribute(reveal, 1));
      // Custom shader so per-point opacity rides the revelation flag without
      // having to rebuild the buffer when the cursor moves.
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uColor: { value: new THREE.Color(COUNTRY_COLOR[country]) },
          uSize: { value: BACKGROUND_RADIUS * 220 }, // empirical scale
        },
        vertexShader: /* glsl */ `
          attribute float aReveal;
          varying float vReveal;
          uniform float uSize;
          void main() {
            vReveal = aReveal;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = uSize * (300.0 / -mv.z);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          varying float vReveal;
          uniform vec3 uColor;
          void main() {
            vec2 c = gl_PointCoord - vec2(0.5);
            float d = length(c);
            if (d > 0.5) discard;
            float falloff = smoothstep(0.5, 0.05, d);
            float alpha = falloff * vReveal * 0.85;
            gl_FragColor = vec4(uColor, alpha);
          }`,
      });
      const points = new THREE.Points(geo, mat);
      // Stash the country-local index → all-list index mapping by writing the
      // per-particle "reveal index" into the ParticleTest object itself.
      for (let i = 0; i < arr.length; i++) (arr[i] as any).__bgIdx = { country, i };
      this.dotMeshByCountry.set(country, { mesh: points, reveal });
      this.dotLayer.add(points);
    }
  }

  /** Curated highlights live as InstancedMesh of glowing capsules — they
   *  always render once revealed (so user can click them). */
  private highlightMesh!: THREE.InstancedMesh;
  private highlightTints!: Float32Array;
  private highlightAlive!: Float32Array;
  private highlightOrder: ParticleTest[] = [];

  private buildHighlightMarkers() {
    const list = this.all.filter((p): p is ParticleTest & { highlight: NonNullable<ParticleTest["highlight"]> } => !!p.highlight);
    this.highlightOrder = list;
    const geo = new THREE.SphereGeometry(HIGHLIGHT_RADIUS, 14, 10);
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true });
    const inst = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
    inst.frustumCulled = false;
    const tints = new Float32Array(list.length * 3);
    const alive = new Float32Array(list.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < list.length; i++) {
      const p = list[i]!;
      const v = llToVec3(p.lat, p.lon, GLOBE_R * 1.012);
      m.compose(v, q, s);
      inst.setMatrixAt(i, m);
      const c = new THREE.Color(COUNTRY_COLOR[p.country]);
      tints[i * 3 + 0] = c.r;
      tints[i * 3 + 1] = c.g;
      tints[i * 3 + 2] = c.b;
      // hidden until revealed: scale to zero
      m.compose(v, q, new THREE.Vector3(0, 0, 0));
      inst.setMatrixAt(i, m);
      alive[i] = 0;
    }
    inst.instanceColor = new THREE.InstancedBufferAttribute(tints, 3);
    inst.instanceMatrix.needsUpdate = true;
    this.highlightLayer.add(inst);
    this.highlightMesh = inst;
    this.highlightTints = tints;
    this.highlightAlive = alive;
  }

  // ─── time-cursor API ────────────────────────────────────────────────────

  /** Reveal everything strictly before `cutoff` (exclusive), hide rest.
   *  Spawns flashes for dots that crossed from hidden→revealed since last call. */
  setCutoff(cutoffMs: number, prevCutoffMs: number, nowMs: number) {
    // Fast-forward: spawn flashes for entries between prev..cutoff
    if (cutoffMs > prevCutoffMs) {
      for (let i = 0; i < this.all.length; i++) {
        if (this.allRevealed.has(i)) continue;
        const t = dateToMs(this.all[i]!.date);
        if (t <= cutoffMs) {
          this.allRevealed.add(i);
          this.spawnFlash(this.all[i]!, nowMs);
          this.applyReveal(i, true);
        }
      }
    } else {
      // Rewind: hide entries past cutoff.
      for (const i of [...this.allRevealed]) {
        const t = dateToMs(this.all[i]!.date);
        if (t > cutoffMs) {
          this.allRevealed.delete(i);
          this.applyReveal(i, false);
        }
      }
    }
  }

  private applyReveal(idx: number, revealed: boolean) {
    const p = this.all[idx]!;
    if (p.highlight) {
      const hi = this.highlightOrder.indexOf(p);
      if (hi >= 0) {
        const v = llToVec3(p.lat, p.lon, GLOBE_R * 1.012);
        const m = new THREE.Matrix4();
        const q = new THREE.Quaternion();
        const s = revealed ? 1 : 0;
        m.compose(v, q, new THREE.Vector3(s, s, s));
        this.highlightMesh.setMatrixAt(hi, m);
        this.highlightMesh.instanceMatrix.needsUpdate = true;
        this.highlightAlive[hi] = revealed ? 1 : 0;
      }
    } else {
      const slot = (p as any).__bgIdx as { country: Country; i: number } | undefined;
      if (!slot) return;
      const m = this.dotMeshByCountry.get(slot.country);
      if (!m) return;
      m.reveal[slot.i] = revealed ? 1 : 0;
      m.mesh.geometry.attributes.aReveal!.needsUpdate = true;
    }
  }

  /** Flash = expanding ring + emissive sphere; lifetime FLASH_DURATION_MS. */
  private spawnFlash(p: ParticleTest, nowMs: number) {
    const v = llToVec3(p.lat, p.lon, GLOBE_R * 1.006);
    const color = new THREE.Color(COUNTRY_COLOR[p.country]);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.01, 0.018, 32),
      new THREE.MeshBasicMaterial({
        color, transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: false,
      }),
    );
    ring.position.copy(v);
    ring.lookAt(0, 0, 0);
    this.flashLayer.add(ring);
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 12, 8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 }),
    );
    ball.position.copy(v);
    this.flashLayer.add(ball);
    // Bigger flash for big yields.
    const yieldScale = p.yieldKt > 0 ? Math.min(8, 1 + Math.log10(p.yieldKt + 1) * 1.5) : 1;
    this.liveFlashes.push({ ring, ball, born: nowMs, yieldScale });
  }

  /** Animate live flashes; called each frame from the globe loop. */
  tick(nowMs: number) {
    for (let i = this.liveFlashes.length - 1; i >= 0; i--) {
      const f = this.liveFlashes[i]!;
      const k = (nowMs - f.born) / FLASH_DURATION_MS;
      if (k >= 1) {
        f.ring.geometry.dispose();
        (f.ring.material as THREE.Material).dispose();
        f.ball.geometry.dispose();
        (f.ball.material as THREE.Material).dispose();
        this.flashLayer.remove(f.ring, f.ball);
        this.liveFlashes.splice(i, 1);
        continue;
      }
      const ring = f.ring;
      const ball = f.ball;
      // Cap ring growth so big yields don't swallow whole continents.
      ring.scale.setScalar(1 + k * 4 * Math.min(2.5, f.yieldScale));
      (ring.material as THREE.MeshBasicMaterial).opacity = 1 - k;
      ball.scale.setScalar((1 - k * 0.6) * Math.min(2.0, f.yieldScale));
      (ball.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.9;
    }
  }

  /** For click handling: ray-test against the highlight instances. */
  pickHighlight(raycaster: THREE.Raycaster): ParticleTest | null {
    const hits = raycaster.intersectObject(this.highlightMesh);
    if (hits.length === 0) return null;
    const h = hits[0]!;
    if (h.instanceId == null) return null;
    if (this.highlightAlive[h.instanceId] === 0) return null;
    return this.highlightOrder[h.instanceId] ?? null;
  }

  /** True for any test whose date <= cutoff. Used by counters/stats. */
  countsAt(cutoffMs: number): { total: number; perCountry: Map<Country, number> } {
    let total = 0;
    const perCountry = new Map<Country, number>();
    for (const p of this.all) {
      if (dateToMs(p.date) <= cutoffMs) {
        total++;
        perCountry.set(p.country, (perCountry.get(p.country) ?? 0) + 1);
      }
    }
    return { total, perCountry };
  }
}

interface Flash {
  ring: THREE.Mesh;
  ball: THREE.Mesh;
  born: number;
  yieldScale: number;
}

function dateToMs(iso: string): number {
  return new Date(iso + "T00:00:00Z").getTime();
}
