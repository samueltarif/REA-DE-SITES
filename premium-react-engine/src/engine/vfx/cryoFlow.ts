import * as THREE from "three";

/**
 * Fluxo interno didático (não é CFD), M-F4.2: feixe de linhas de corrente finas e translúcidas
 * (mistura aditiva) interpoladas entre três trajetórias-guia da passagem em S da HEROSE 01321
 * (entra à esquerda, desce sob a sede, sobe pelo assento, sai à direita). Cada linha tem velocidade,
 * comprimento de traço e fase próprios; o filete acelera e turbilhona na garganta sob o obturador e a
 * folga acompanha a abertura. Substitui os três tubos sólidos da F4.1 ("mangueiras azuis").
 */
const S = 0.0045;
const AXIS = 38.25; // mm: eixo da tubulação acima do piso
const v = (x: number, z: number, y: number) => new THREE.Vector3(x * S, (z + AXIS) * S, -y * S);

/** Trajetórias-guia (x, z) em mm do CAD; ficam na metade traseira (dentro do corte). */
const GUIDES: [number, number][][] = [
  [[-60, 0], [-42, 0], [-30, -4], [-21, -13], [-9, -17], [-2, -12], [0, -5], [1, 1.5], [5, 4], [11, 7], [17, 8], [22, 4], [32, 1], [46, 0], [60, 0]],
  [[-60, 3], [-40, 3], [-27, -1], [-19, -9], [-7, -14], [-1, -9], [-0.5, -2], [-5, 3], [-12, 6], [-9, 7.6], [0, 7.4], [10, 7], [17, 6], [22, 3], [34, 2], [60, 3]],
  [[-60, -4], [-42, -4], [-31, -8], [-22, -16], [-11, -19], [-3, -15], [1, -6], [2, 0], [8, 2.5], [14, 3], [20, 1], [30, -2], [45, -3], [60, -3]],
];

const VERT = /* glsl */ `
uniform float uTime;
uniform float uOpen;
uniform float uSeed;
varying vec2 vUv;
varying float vFacing;
void main() {
  vUv = uv;
  vec3 p = position;
  // Sob o obturador o filete acompanha a folga real (curso 12,5 mm × abertura): fecha junto com a sede.
  float xmm = p.x / 0.0045, zmm = p.y / 0.0045 - 38.25;
  float gap = clamp((-4.2 + 12.5 * uOpen - 0.6 + 1.0) / 9.3, 0.06, 1.0);
  float w = (1.0 - smoothstep(14.0, 18.5, abs(xmm))) * step(-1.0, zmm);
  p.y = (mix(zmm, -1.0 + (zmm + 1.0) * gap, w) + 38.25) * 0.0045;
  // Turbulência localizada na garganta e na saída do assento (amplitude limitada: não sai da passagem).
  float turb = smoothstep(0.36, 0.47, uv.x) * (1.0 - smoothstep(0.6, 0.76, uv.x));
  float tt = uTime * (5.0 + 3.0 * uSeed);
  p += vec3(0.0, sin(tt + uv.x * 47.0 + uSeed * 9.0), cos(tt * 0.8 + uv.x * 31.0)) * 0.0016 * turb * uOpen;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vFacing = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = /* glsl */ `
uniform float uTime;
uniform float uOpen;
uniform float uOpacity;
uniform float uLen;
uniform float uSeed;
uniform vec3 uColor;
varying vec2 vUv;
varying float vFacing;
void main() {
  float throat = smoothstep(0.38, 0.48, vUv.x) * (1.0 - smoothstep(0.56, 0.7, vUv.x));
  // A garganta "encurta" a coordenada: o traço passa mais rápido onde a seção é menor.
  float s = vUv.x * uLen * (1.0 + 0.6 * throat) - uTime * (0.05 + 0.16 * uOpen) * (0.8 + 0.4 * uSeed) + uSeed * 7.0;
  float f = fract(s * (5.0 + 3.0 * uSeed));
  float dash = smoothstep(0.0, 0.08, f) * (1.0 - smoothstep(0.12, 0.6 + 0.3 * uSeed, f));
  float core = pow(vFacing, 1.5);
  float ends = smoothstep(0.0, 0.07, vUv.x) * (1.0 - smoothstep(0.93, 1.0, vUv.x));
  float a = (0.06 + 0.5 * dash) * core * ends * uOpacity * smoothstep(0.02, 0.2, uOpen);
  gl_FragColor = vec4(uColor * (0.6 + 0.6 * dash + 0.25 * throat), a);
}`;

export interface CryoFlow {
  group: THREE.Group;
  update: (time: number, open: number, cutaway: boolean, strokeY: number) => void;
  dispose: () => void;
}

const hash = (i: number) => {
  const h = Math.sin(i * 78.233 + 12.9898) * 43758.5453;
  return h - Math.floor(h);
};

export function createCryoFlow(lines = 14): CryoFlow {
  const group = new THREE.Group();
  group.name = "fluxo_interno";
  const guides = GUIDES.map((g) => new THREE.CatmullRomCurve3(g.map(([x, z]) => v(x, z, 0)), false, "centripetal"));
  const mats: THREE.ShaderMaterial[] = [];
  const geos: THREE.BufferGeometry[] = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let i = 0; i < lines; i++) {
    const pair = i % 2 === 0 ? [0, 1] : [0, 2];
    const w = 0.15 + 0.7 * hash(i), depth = 1.0 + 10.0 * hash(i + 31);
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 90; k++) {
      const u = k / 90;
      guides[pair[0]].getPointAt(u, a);
      guides[pair[1]].getPointAt(u, b);
      pts.push(a.clone().lerp(b, w).setZ(-depth * S));
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    const geo = new THREE.TubeGeometry(curve, 150, (0.28 + 0.22 * hash(i + 7)) * S, 6, false);
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 }, uOpen: { value: 0 }, uOpacity: { value: 0 },
        uLen: { value: curve.getLength() / S / 30 }, uSeed: { value: hash(i + 53) },
        uColor: { value: new THREE.Color("#bfe6ff") },
      },
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 3;
    group.add(mesh);
    mats.push(mat);
    geos.push(geo);
  }
  return {
    group,
    update: (time, open, cutaway) => {
      group.visible = open > 0.02;
      for (const m of mats) {
        m.uniforms.uTime.value = time;
        m.uniforms.uOpen.value = open;
        m.uniforms.uOpacity.value = cutaway ? 1.0 : 0.3;
      }
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}
