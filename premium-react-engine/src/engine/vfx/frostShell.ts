import * as THREE from "three";
import type { CryoUniforms } from "./cryogenicShader";
import { FROST_BUMP_GLSL, FROST_FUNCS_GLSL, FROST_UNIFORMS_GLSL } from "./glsl/frostGlsl";

/**
 * Casca volumétrica da geada (M-F4.2): malha secundária OPACA que acompanha a peça, deslocada pelas
 * normais SUAVIZADAS (bordas arredondadas, cantos e juntas preenchidos, sem rachar nas arestas vivas)
 * com espessura variável. Substitui as cascas com transparência estocástica da F4.1 (granulação e
 * cintilação). Uma segunda casca rala, recortada em espaço do objeto, faz a franja cristalina da
 * silhueta (pequenos agrupamentos, estáveis com a câmera em movimento).
 */
const MM = 0.0045; // 1 mm na escala da cena

const VERT = /* glsl */ `
  vFPos = position + uPartOffset;
  vFNrm = normalize(aSmoothN);
  vec4 nzv = frostTri(vFPos, vFNrm, 3.2);
  vec4 nfv = frostTri(vFPos, vFNrm, 13.0);
  float cv = frostCover(vFPos, vFNrm, nzv, nfv) * frostExterior(vFPos, vFNrm);
  float lump = (0.45 + 0.9 * nzv.g + 0.3 * (nfv.g - 0.5) + 0.25 * max(vFNrm.y, 0.0)) * mix(0.35, 1.0, frostCold(vFPos.y));
  vFH = uThick * smoothstep(0.15, 0.85, cv) * lump;
  transformed += aSmoothN * (vFH * uMaxH + uLift);
  // Franja: só vértices próximos da silhueta (o resto é descartado antes de rasterizar).
  if (uFringe > 0.5) {
    vec3 vn = normalize(normalMatrix * aSmoothN);
    vec3 vp = (modelViewMatrix * vec4(transformed, 1.0)).xyz;
    if (abs(dot(vn, normalize(-vp))) > 0.45 || vFH < 0.25) vFH = -1.0;
  }
`;

const FRAG_ALBEDO = /* glsl */ `
  if (vFH <= 0.02) discard; // descarte barato antes de qualquer busca de textura
  // Pesos triplanares pela face real (a normal suavizada da casca borra a projeção nas faces planas).
  vec3 fzFN = normalize(cross(dFdx(vFPos), dFdy(vFPos)));
  vec3 fzW = fzFN;
  vec4 fzN = frostTri(vFPos, fzW, 3.2);
  vec4 fzF = frostTri(vFPos, fzW, 13.0);
  float fzPx = length(fwidth(vFPos));
  // Borda orgânica da camada: recorte duro em espaço do objeto (sem alphaHash, sem cintilar).
  float edge = vFH - 0.06 - 0.12 * fzF.g - uFringe * (0.3 + 0.6 * smoothstep(0.55, 0.9, fzF.a * (1.0 - fzF.b)));
  if (edge <= 0.0) discard;
  vec4 fzX = frostTri(vFPos, fzW, 41.0);
  vec2 g1 = frostGrain(fzF, fzPx, 0.0007), g2 = frostGrain(fzX, fzPx, 0.00025);
  // Branco natural acinzentado; vales da camada e bordas finas mais escuros (oclusão), sem "tinta".
  float hMid = fzN.g * 0.7 + fzF.g * 0.3;
  float cav = smoothstep(0.0, 0.7, vFH) * (0.82 + 0.18 * smoothstep(0.25, 0.75, hMid));
  vec3 base = mix(vec3(0.5, 0.52, 0.54), vec3(0.74, 0.755, 0.77), cav);
  // Aglomerados cristalinos de 1–2 mm (mais claros e salientes), como os grumos da foto.
  float clump = smoothstep(0.72, 0.95, fzF.a) * g1.x * g1.y;
  diffuseColor.rgb = base * (0.78 + 0.1 * fzF.g + 0.22 * g1.x + 0.08 * g2.x - 0.06 * g2.y + 0.12 * clump);
  float fzSpark = step(0.93, fzX.a) * step(0.35, 1.0 - fzX.b) * g2.y; // facetas raras: reflexos discretos
`;

const FRAG_NORMAL = /* glsl */ `
  normal = frostBump(normal, hMid, 0.006 * uThick);
  normal = frostBump(normal, fzF.g * 0.4 + g1.x * 0.6 + clump * 0.8, 0.0026 * g1.y);
  normal = frostBump(normal, g2.x + fzSpark * fzX.a, 0.0005);
`;

const FRAG_LIGHT = /* glsl */ `
  {
    vec3 vd = normalize(vViewPosition);
    float fres = pow(1.0 - abs(dot(normal, vd)), 3.0);
    // Espalhamento subsuperficial aproximado: a geada porosa clareia nas bordas e nas sombras.
    outgoingLight += diffuseColor.rgb * (0.015 + 0.08 * fres) * mix(vec3(1.0), vec3(0.8, 0.88, 1.0), uDark);
  }
`;

function createShellMaterial(u: CryoUniforms, own: Record<string, THREE.IUniform>) {
  const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.92, metalness: 0, envMapIntensity: 0.7 });
  mat.polygonOffset = true;
  mat.polygonOffsetFactor = -1;
  mat.polygonOffsetUnits = -2;
  mat.customProgramCacheKey = () => "s-tarif-frost-shell-v2";
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u, own);
    const head = `#include <common>\nattribute vec3 aSmoothN;\nuniform vec3 uPartOffset;\nuniform float uMaxH;\nuniform float uLift;\nuniform float uFringe;\nvarying vec3 vFPos;\nvarying vec3 vFNrm;\nvarying float vFH;\n${FROST_UNIFORMS_GLSL}\n${FROST_FUNCS_GLSL}`;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", head)
      .replace("#include <beginnormal_vertex>", "vec3 objectNormal = normalize(aSmoothN);\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3(tangent.xyz);\n#endif")
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${VERT}`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `${head.replace("attribute vec3 aSmoothN;\n", "")}\n${FROST_BUMP_GLSL}`)
      .replace("#include <map_fragment>", `#include <map_fragment>\n${FRAG_ALBEDO}`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(0.93, 0.32, fzSpark);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${FRAG_NORMAL}`)
      .replace("#include <opaque_fragment>", `${FRAG_LIGHT}\n#include <opaque_fragment>`);
  };
  return mat;
}

/** Normais médias por posição (une os vértices duplicados das arestas vivas): casca sem frestas. */
function smoothShellGeometry(src: THREE.BufferGeometry): THREE.BufferGeometry {
  const pos = src.getAttribute("position") as THREE.BufferAttribute;
  const idx = src.getIndex();
  const n = pos.count, acc = new Map<string, THREE.Vector3>(), keys: string[] = new Array(n);
  const q = (v: number) => Math.round(v * 1e5);
  for (let i = 0; i < n; i++) keys[i] = `${q(pos.getX(i))},${q(pos.getY(i))},${q(pos.getZ(i))}`;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), fn = new THREE.Vector3();
  const tri = idx ? idx.count / 3 : n / 3;
  for (let t = 0; t < tri; t++) {
    const i0 = idx ? idx.getX(t * 3) : t * 3, i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    a.fromBufferAttribute(pos, i0); b.fromBufferAttribute(pos, i1); c.fromBufferAttribute(pos, i2);
    fn.subVectors(c, b).cross(a.clone().sub(b)); // ponderada pela área
    for (const i of [i0, i1, i2]) {
      const k = keys[i];
      const v = acc.get(k);
      if (v) v.add(fn); else acc.set(k, fn.clone());
    }
  }
  const sn = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const v = acc.get(keys[i])!.clone().normalize();
    sn[i * 3] = v.x; sn[i * 3 + 1] = v.y; sn[i * 3 + 2] = v.z;
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(idx);
  for (const name of Object.keys(src.attributes)) g.setAttribute(name, src.getAttribute(name));
  g.setAttribute("aSmoothN", new THREE.BufferAttribute(sn, 3));
  g.boundingSphere = src.boundingSphere?.clone() ?? null;
  return g;
}

export interface ShellOptions {
  /** Espessura máxima em mm (parafusos usam menos para preservar o sextavado interno). */
  maxMm: number;
  /** Franja cristalina na silhueta (segunda casca rala). */
  fringe: boolean;
}

/** Cria as cascas (filhas da própria peça: acompanham abertura, giro e vista explodida). */
export function attachFrostShells(mesh: THREE.Mesh, u: CryoUniforms, partOffset: THREE.Vector3, o: ShellOptions): THREE.Mesh[] {
  const geo = smoothShellGeometry(mesh.geometry);
  const defs = o.fringe ? [[0, 0], [0.55, 1]] : [[0, 0]];
  return defs.map(([liftMm, fringe], i) => {
    const own = {
      uPartOffset: { value: partOffset.clone() }, uMaxH: { value: o.maxMm * MM },
      uLift: { value: liftMm * MM }, uFringe: { value: fringe },
    };
    const shell = new THREE.Mesh(geo, createShellMaterial(u, own));
    shell.name = `${mesh.name}__geada${i}`;
    shell.castShadow = false;
    shell.receiveShadow = true;
    shell.visible = false;
    shell.renderOrder = -1; // desenhada antes do metal: o sombreamento caro sob a geada é rejeitado pelo teste de profundidade
    shell.userData.frostShell = true;
    shell.userData.ownsGeometry = i === 0;
    mesh.add(shell);
    return shell;
  });
}
