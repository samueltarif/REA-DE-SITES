/**
 * Camada de sombreamento do Site 02 sobre os materiais criogênicos (não altera os módulos do laboratório):
 * calor da mão que derrete a geada, dissolução da meia-carcaça, sombra da cavidade e destaque da peça.
 */
import * as THREE from "three";

export const HEAT_POINTS = 10;

export interface ShadingUniforms {
  [k: string]: THREE.IUniform;
  /** xyz no espaço da válvula, w = intensidade 0..1. */
  uHeat: THREE.IUniform<THREE.Vector4[]>;
  uCut: THREE.IUniform<number>;
  /** 1 = peças montadas (a cavidade faz sombra). */
  uInside: THREE.IUniform<number>;
  uGlow: THREE.IUniform<number>;
}

export const createShadingUniforms = (): ShadingUniforms => ({
  uHeat: { value: Array.from({ length: HEAT_POINTS }, () => new THREE.Vector4(0, -9, 0, 0)) },
  uCut: { value: 0 }, uInside: { value: 1 }, uGlow: { value: 0 },
});

const HEAT = /* glsl */ `
// Interior do corpo (perfil medido no modelo): tubulacao, camara e furo do castelo nao recebem geada.
float indInside(vec3 p) {
  float r = length(vec2(p.y - 0.172, p.z * 1.1)), q = length(p.xz);
  float rin = mix(0.135, 0.0688, smoothstep(0.1, 0.215, abs(p.x)));
  float low = step(r, rin) * step(p.y, 0.195), up = step(q, 0.1) * step(0.195, p.y) * step(p.y, 0.345);
  return max(step(length(vec2(p.y - 0.172, p.z)), 0.0688), max(low, up));
}
uniform vec4 uHeat[${HEAT_POINTS}];
float heatAt(vec3 p) {
  float h = 0.0;
  for (int i = 0; i < ${HEAT_POINTS}; i++) {
    vec3 d = p - uHeat[i].xyz;
    h = max(h, uHeat[i].w * (1.0 - smoothstep(0.03, 0.12, length(d))));
  }
  return smoothstep(0.08, 0.62, h);
}`;

const DISSOLVE = /* glsl */ `
  if (uCut > 0.0005) {
    float dn = frostTri(vFPos, normalize(vFNrm + 1e-4), 1.9).r * 0.55 + frostTri(vFPos, normalize(vFNrm + 1e-4), 7.0).g * 0.12;
    float de = dn + length((vFPos.xy - vec2(0.0, 0.17)) * vec2(0.8, 1.0)) * 1.9 - uCut * 1.32;
    if (de < 0.0) discard;
    float rim = 1.0 - smoothstep(0.0, 0.05, de);
    outgoingLight += vec3(0.42, 0.72, 0.95) * rim * rim * 1.5 * smoothstep(0.0, 0.06, uCut);
  }
`;

/** Cavidade: o navegador não calcula a sombra entre peças (M-F2); aqui ela cresce com a profundidade. */
const INNER = /* glsl */ `
  {
    #ifdef IND_CORE
      float section = step(0.9, abs(vFNrm.z)) * step(abs(vFPos.z), 0.004);
      float inner = indInside(vFPos) * (1.0 - section);
      // Face do corte: tom plano e limpo, como um desenho em secao.
      float hatch = 0.94 + 0.06 * sin((vFPos.x + vFPos.y) * 900.0) * (1.0 - smoothstep(0.2, 0.6, fwidth((vFPos.x + vFPos.y) * 143.0)));
      vec3 cutTone = mix(vec3(0.3, 0.33, 0.36), vec3(0.085, 0.115, 0.145), uDark) * hatch;
      outgoingLight = mix(outgoingLight, cutTone, 0.88 * section);
    #else
      float inner = 1.0;
    #endif
    inner *= smoothstep(0.37, 0.335, vFPos.y) * uInside;
    float deep = clamp(-vFPos.z / 0.062, 0.0, 1.0);
    float shade = mix(0.82, 0.16, pow(deep, 0.75));
    float ceilS = smoothstep(0.2, 0.34, vFPos.y) * 0.55;
    outgoingLight *= mix(1.0, shade * (1.0 - ceilS), inner);
    float wave = 0.6 + 0.4 * sin(vFPos.x * 46.0 - uTime * 3.2);
    outgoingLight += vec3(0.05, 0.16, 0.25) * uGlow * inner * (0.35 + 0.65 * deep) * wave * smoothstep(0.27, 0.16, vFPos.y) * 0.55;
  }
`;

export interface ShadeOptions {
  /** Peca do corpo fundido (tem interior). */
  body?: boolean;
  cap?: boolean;
  inner?: "core" | "part";
  shell?: boolean;
  /** Peca com espiga dentro do corpo: sem volume de gelo abaixo da junta. */
  spigot?: boolean;
  dim: THREE.IUniform<number>;
}

/** Encadeia o onBeforeCompile existente: o programa ganha chave própria, sem afetar o laboratório. */
export function enhanceMaterial(mat: THREE.MeshStandardMaterial, u: ShadingUniforms, o: ShadeOptions): void {
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey.bind(mat);
  const body = !!o.body;
  const tag = `ind-${body ? "b" : ""}${o.cap ? "c" : ""}${o.inner ?? ""}${o.shell ? "s" : ""}${o.spigot ? "e" : ""}`;
  mat.customProgramCacheKey = () => `${prevKey()}|${tag}`;
  if (o.inner === "core") mat.defines = { ...(mat.defines ?? {}), IND_CORE: "" };
  mat.onBeforeCompile = (shader, gl) => {
    prev.call(mat, shader, gl);
    Object.assign(shader.uniforms, u, { uDim: o.dim });
    const own = `${HEAT}\nuniform float uCut;\nuniform float uInside;\nuniform float uGlow;\nuniform float uDim;`;
    // As funções próprias vêm depois das da geada (usam frostTri e frostExterior).
    shader.fragmentShader = shader.fragmentShader.replace("void main() {", `${own}\nvoid main() {`);
    shader.fragmentShader = shader.fragmentShader
      .replace("fzCover = frostCover(vFPos, vFNrm, fzN, fzF) * fzOut;", "fzCover = frostCover(vFPos, vFNrm, fzN, fzF) * fzOut * (1.0 - heatAt(vFPos))" + (body ? " * (1.0 - indInside(vFPos));" : ";"))
      .replace("fnLathe = sin(", "fnLathe = 0.28 * sin(")
      .replace("#include <opaque_fragment>", `${o.inner ? INNER : ""}\noutgoingLight *= uDim;\n${o.cap ? DISSOLVE : ""}\n#include <opaque_fragment>`);
    if (!o.shell) return;
    if (body) {
      // Gelo cortado junto com a carcaca e ausente das paredes internas.
      shader.vertexShader = shader.vertexShader.replace("void main() {", "varying float vIz;\nvoid main() {")
        .replace("#include <project_vertex>", "vIz = transformed.z;\n#include <project_vertex>");
      shader.fragmentShader = shader.fragmentShader.replace("void main() {", "varying float vIz;\nvoid main() {")
        .replace("if (vFH <= 0.02) discard;", `if (vFH <= 0.02 || indInside(vFPos) > 0.5${o.cap ? "" : " || (uCut > 0.02 && vIz > -0.0028)"}) discard;`);
    }
    if (o.spigot) shader.fragmentShader = shader.fragmentShader.replace("if (vFH <= 0.02) discard;", "if (vFH <= 0.02 || vFPos.y < 0.3665) discard;");
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", `${HEAT}\nuniform float uCut;\nvoid main() {`)
      // Junto ao plano de corte a camada afina ate a superficie: borda limpa, sem casca solta.
      .replace("* lump;", `* lump * (1.0 - heatAt(vFPos))${body && !o.cap ? " * mix(1.0, smoothstep(0.004, 0.06, -vFPos.z), smoothstep(0.0, 0.4, uCut))" : ""}${o.spigot ? " * smoothstep(0.3665, 0.374, vFPos.y)" : ""};`);
  };
  mat.needsUpdate = true;
}
