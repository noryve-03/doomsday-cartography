// CRT post-process: bloom + barrel + scanlines + chromatic aberration + grain.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG = /* glsl */ `
uniform sampler2D tDiffuse;
uniform vec2 uResolution;
uniform float uTime;
uniform float uIntensity;
varying vec2 vUv;

vec2 barrel(vec2 uv, float k) {
  vec2 c = uv - 0.5;
  float r2 = dot(c, c);
  return uv + c * r2 * k;
}

float scanlines(vec2 uv) {
  return 0.94 + 0.06 * sin(uv.y * uResolution.y * 1.2);
}

float vignette(vec2 uv) {
  vec2 c = uv - 0.5;
  return smoothstep(0.95, 0.25, dot(c, c) * 2.4);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = vUv;
  vec2 buv = barrel(uv, 0.14 * uIntensity);
  if (buv.x < 0.0 || buv.x > 1.0 || buv.y < 0.0 || buv.y > 1.0) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return;
  }
  vec2 dir = (buv - 0.5);
  float ca = 0.0028 * uIntensity;
  vec3 col;
  col.r = texture2D(tDiffuse, buv + dir * ca).r;
  col.g = texture2D(tDiffuse, buv).g;
  col.b = texture2D(tDiffuse, buv - dir * ca).b;
  col *= vec3(1.04, 0.99, 0.92); // slightly cool phosphor
  col *= scanlines(buv);
  col *= mix(0.55, 1.0, vignette(buv));
  col += (hash(buv * uResolution + uTime) - 0.5) * 0.035 * uIntensity;
  gl_FragColor = vec4(col, 1.0);
}`;

export function buildComposer(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
) {
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloom = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.7, 0.55, 0.4,
  );
  composer.addPass(bloom);

  const uniforms = {
    tDiffuse: { value: null as THREE.Texture | null },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uTime: { value: 0 },
    uIntensity: { value: 1.0 },
  };
  const crt = new ShaderPass({ uniforms, vertexShader: VERT, fragmentShader: FRAG });
  composer.addPass(crt);

  const clock = new THREE.Clock();
  function tick() {
    uniforms.uTime.value = clock.getElapsedTime();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    composer.setSize(w, h);
    uniforms.uResolution.value.set(w, h);
    bloom.setSize(w, h);
  }
  window.addEventListener("resize", resize);

  return {
    composer,
    setIntensity: (i: number) => (uniforms.uIntensity.value = i),
    resize,
  };
}
