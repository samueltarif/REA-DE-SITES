/** Cristais de gelo em suspensão (profundidade) e piso suave com sombra de apoio e anel da gota. */
import * as THREE from "three";

const DUST_VERT = /* glsl */ `
uniform float uTime; uniform float uK; uniform float uSize;
attribute vec4 aSeed; varying float vA;
void main() {
  vec3 p = position;
  p.y = mod(p.y - uTime * (0.012 + 0.02 * aSeed.x) + 0.2, 2.4) - 0.2;
  p.x += sin(uTime * 0.22 + aSeed.y * 40.0) * 0.08;
  p.z += cos(uTime * 0.18 + aSeed.z * 40.0) * 0.08;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(uSize * (0.5 + aSeed.w) / -mv.z, 1.0, 26.0);
  float tw = 0.55 + 0.45 * sin(uTime * (0.8 + aSeed.x * 2.0) + aSeed.y * 60.0);
  vA = uK * tw * smoothstep(0.03, 0.25, -mv.z) * smoothstep(4.5, 1.2, -mv.z);
}`;
const DUST_FRAG = /* glsl */ `
varying float vA;
void main() { float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, r); gl_FragColor = vec4(vec3(0.72, 0.86, 1.0), a * a * vA * 0.55); }`;

export function createIceDust(n: number) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), seed = new Float32Array(n * 4);
  const h = (i: number) => { const x = Math.sin(i * 53.17 + 7.7) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < n; i++) {
    const a = h(i) * Math.PI * 2, r = 0.25 + h(i + 991) * 1.5;
    pos.set([Math.cos(a) * r, h(i + 331) * 2.4 - 0.2, Math.sin(a) * r], i * 3);
    seed.set([h(i + 17), h(i + 71), h(i + 137), h(i + 211)], i * 4);
  }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
  const m = new THREE.ShaderMaterial({ vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uSize: { value: 7 } } });
  const points = new THREE.Points(g, m);
  points.frustumCulled = false;
  points.renderOrder = 6;
  return {
    points,
    update: (t: number, k: number, dist: number) => {
      points.visible = k > 0.05;
      m.uniforms.uTime.value = t;
      m.uniforms.uK.value = k * Math.min(1, dist / 0.7);
    },
    dispose: () => { g.dispose(); m.dispose(); },
  };
}

const FLOOR_FRAG = /* glsl */ `
uniform float uK; uniform float uRing; uniform float uDark; varying vec2 vP;
void main() {
  float d = length(vP * vec2(0.78, 1.0));
  float shade = exp(-d * d * 14.0) * 0.26 + exp(-d * d * 3.2) * 0.14;
  float ring = 0.0;
  if (uRing > 0.0 && uRing < 1.0) {
    float r = length(vP - vec2(0.02, 0.03));
    ring = (exp(-pow((r - uRing * 0.62) * 34.0, 2.0)) + 0.6 * exp(-pow((r - uRing * 0.4) * 40.0, 2.0))) * (1.0 - uRing);
  }
  float a = shade * uK * mix(1.0, 0.75, uDark) + ring * 0.35;
  gl_FragColor = vec4(mix(vec3(0.16, 0.2, 0.25), vec3(0.0), uDark), a);
}`;

export function createFloor() {
  const g = new THREE.PlaneGeometry(4, 4);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 1 }, uRing: { value: -1 }, uDark: { value: 0 } },
    vertexShader: "varying vec2 vP; void main(){ vP = position.xy * vec2(1.0, -1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: FLOOR_FRAG });
  const mesh = new THREE.Mesh(g, m), group = new THREE.Group();
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.2;
  mesh.renderOrder = -800;
  group.add(mesh);
  return {
    group,
    update: (k: number, dark: number) => { m.uniforms.uK.value = k; m.uniforms.uDark.value = dark; },
    ripple: (r: number) => { m.uniforms.uRing.value = r; },
    dispose: () => { g.dispose(); m.dispose(); },
  };
}
