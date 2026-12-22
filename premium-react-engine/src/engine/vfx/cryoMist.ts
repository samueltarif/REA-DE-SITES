import * as THREE from "three";

/**
 * Névoa criogênica em GPU: sopros instanciados (billboards) com turbulência analítica tipo curl,
 * queda junto ao corpo frio, espalhamento no piso e dissipação. Nenhum laço por quadro na CPU.
 */
const VERT = /* glsl */ `
uniform float uTime;
uniform float uMist;
attribute vec4 aSeed;
varying vec2 vUv;
varying float vAlpha;
varying vec2 vNoiseOff;
vec3 curlish(vec3 p, float t) {
  return vec3(sin(p.y * 7.0 + t * 0.9) + sin(p.z * 5.0 - t * 0.6), 0.0,
              cos(p.y * 6.0 - t * 0.7) + cos(p.x * 5.5 + t * 0.5)) * 0.5;
}
void main() {
  float life = 3.6 + aSeed.w * 3.2;
  float age = fract(uTime / life + aSeed.x);
  float ang = aSeed.y * 6.2831853;
  float y0 = 0.1 + aSeed.z * 0.42; // nasce junto às superfícies frias (corpo e castelo)
  float r0 = 0.12 + 0.05 * aSeed.w + (y0 > 0.4 ? -0.05 : 0.0);
  vec3 p = vec3(cos(ang) * r0, y0, sin(ang) * r0);
  float fall = age * life * (0.05 + 0.05 * aSeed.w);
  p.y = max(0.02, p.y - fall);
  float floorT = smoothstep(0.1, 0.02, p.y);
  float spread = age * (0.06 + floorT * 0.28);
  p.xz += normalize(p.xz + 1e-4) * spread;
  p += curlish(p * 2.0, uTime + aSeed.x * 10.0) * 0.045 * age;
  float size = mix(0.05, 0.17 + 0.12 * aSeed.w, smoothstep(0.0, 1.0, age)) * (1.0 + floorT * 0.9);
  // Pequenos redemoinhos: o sopro gira devagar e oscila em torno da trajetória de queda.
  p.xz += vec2(sin(uTime * 1.1 + aSeed.y * 9.0), cos(uTime * 0.9 + aSeed.z * 7.0)) * 0.012 * age;
  float rot = (aSeed.x - 0.5) * 1.2 + age * (aSeed.w - 0.5) * 1.6;
  vec2 q = mat2(cos(rot), -sin(rot), sin(rot), cos(rot)) * (position.xy * vec2(0.65, 1.0 + 0.8 * (1.0 - floorT) * age));
  p.y = max(p.y, size * 0.36); // o sopro deita sobre o piso sem ser cortado por ele
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  mv.xy += q * size;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy + 0.5;
  // Sopros colados à câmera (closes) somem: sem véu na lente e sem excesso de sobreposição.
  vAlpha = smoothstep(0.35, 0.9, -mv.z) * smoothstep(0.0, 0.18, age) * (1.0 - smoothstep(0.55, 1.0, age)) * uMist;
  vNoiseOff = aSeed.xy * 3.7 + vec2(uTime * 0.03, -uTime * 0.05);
}`;

const FRAG = /* glsl */ `
uniform sampler2D uNoise;
uniform vec3 uColor;
uniform vec3 uShade;
uniform float uOpacity;
varying vec2 vUv;
varying float vAlpha;
varying vec2 vNoiseOff;
void main() {
  vec2 c = vUv - 0.5;
  float r = length(c) * 2.0;
  if (r > 1.0 || vAlpha < 0.004) discard;
  float n1 = texture2D(uNoise, vUv * 0.55 + vNoiseOff).r;
  float n2 = texture2D(uNoise, vUv * 1.3 - vNoiseOff * 1.7).g;
  float dens = smoothstep(0.38, 0.95, n1 * 0.7 + n2 * 0.5 - r * 0.6) * (1.0 - smoothstep(0.55, 1.0, r));
  float a = dens * vAlpha * uOpacity;
  if (a < 0.003) discard;
  float lit = clamp(0.55 + 0.6 * (c.x * 0.6 - c.y) + 0.3 * n2, 0.0, 1.0);
  gl_FragColor = vec4(mix(uShade, uColor, lit), a);
}`;

export interface CryoMist {
  mesh: THREE.Mesh;
  uniforms: { uTime: THREE.IUniform<number>; uMist: THREE.IUniform<number>; uOpacity: THREE.IUniform<number>; uColor: THREE.IUniform<THREE.Color>; uShade: THREE.IUniform<THREE.Color> };
  dispose: () => void;
}

export function createCryoMist(count: number, noise: THREE.Texture): CryoMist {
  const base = new THREE.PlaneGeometry(1, 1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute("position", base.getAttribute("position"));
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count * 4; i++) {
    const h = Math.sin(i * 91.7 + 17.3) * 43758.5453;
    seeds[i] = h - Math.floor(h);
  }
  geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 4));
  geo.instanceCount = count;
  const uniforms = {
    uTime: { value: 0 },
    uMist: { value: 0 },
    uOpacity: { value: 0.5 },
    uColor: { value: new THREE.Color("#f2f7fc") },
    uShade: { value: new THREE.Color("#b9c8d8") },
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: { ...uniforms, uNoise: { value: noise } },
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  return { mesh, uniforms: mat.uniforms as unknown as CryoMist["uniforms"], dispose: () => { geo.dispose(); base.dispose(); mat.dispose(); } };
}
