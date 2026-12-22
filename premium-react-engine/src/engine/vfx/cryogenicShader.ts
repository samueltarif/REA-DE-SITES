import * as THREE from "three";
import { FINISH_ALBEDO_GLSL, FINISH_NORMAL_GLSL, FINISH_ROUGH_GLSL } from "./glsl/finishGlsl";
import { FROST_BUMP_GLSL, FROST_FUNCS_GLSL, FROST_UNIFORMS_GLSL } from "./glsl/frostGlsl";

/** Uniformes compartilhados por todas as peças (um único bloco por cena, sem recompilar). */
export interface CryoUniforms {
  [key: string]: THREE.IUniform;
  uTime: THREE.IUniform<number>;
  uFreeze: THREE.IUniform<number>;
  uReach: THREE.IUniform<number>;
  uThick: THREE.IUniform<number>;
  uCondense: THREE.IUniform<number>;
  uDroplets: THREE.IUniform<number>;
  uThaw: THREE.IUniform<number>;
  uColdBottom: THREE.IUniform<number>;
  uColdTop: THREE.IUniform<number>;
  uAxisY: THREE.IUniform<number>;
  uDark: THREE.IUniform<number>;
  uFrostNoise: THREE.IUniform<THREE.Texture | null>;
}

export type FinishId = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface SurfaceOptions {
  finish: FinishId;
  frost: boolean;
  /** Posição de repouso da peça no espaço da válvula (o gelo acompanha a peça na vista explodida). */
  partOffset: THREE.Vector3;
}

const VERT_HEAD = `#include <common>\nuniform vec3 uPartOffset;\nvarying vec3 vFPos;\nvarying vec3 vFNrm;`;
const FRAG_HEAD = `#include <common>\nvarying vec3 vFPos;\nvarying vec3 vFNrm;\n${FROST_UNIFORMS_GLSL}\n${FROST_FUNCS_GLSL}\n${FROST_BUMP_GLSL}`;

const FROST_ALBEDO = /* glsl */ `
  float fzCover = 0.0, fzWet = 0.0, fzDrop = 0.0, fzDome = 0.0, fzPx = length(fwidth(vFPos));
  #ifdef CRYO_FROST
  float fzOut = frostExterior(vFPos, vFNrm);
  if (fzOut > 0.01) {
    float fzCold = frostCold(vFPos.y) * fzOut;
    fzCover = frostCover(vFPos, vFNrm, fzN, fzF) * fzOut;
    fzWet = clamp(uCondense * 1.1 + uThaw * 0.7, 0.0, 1.0) * fzCold * (1.0 - fzCover);
    vec4 fzD = frostTri(vFPos, vFNrm, 4.5); // gotas de ~2 mm (célula Voronoi), esparsas
    float rad = 0.25 + 0.3 * fzD.a;
    fzDome = clamp(1.0 - fzD.b / rad, 0.0, 1.0);
    fzDrop = smoothstep(0.0, 0.25, fzDome) * step(0.58, fzD.a) * max(uDroplets, uThaw * 0.8) * fzCold * (1.0 - fzCover);
    diffuseColor.rgb *= 1.0 - 0.22 * fzWet - 0.12 * fzDrop;
    // Camadas 1–2: microcristais aderidos (véu fosco) -> geada branca compacta, sem pontos isolados.
    vec3 fCol = vec3(0.84, 0.865, 0.885) * (0.93 + 0.07 * fzF.g);
    float veil = smoothstep(0.0, 0.7, fzCover) * (0.55 + 0.45 * fzF.g), dense = smoothstep(0.55, 1.0, fzCover);
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb * 0.7 + fCol * 0.32, fCol, dense), veil);
  }
  #endif
`;

const FROST_ROUGH = /* glsl */ `
  #ifdef CRYO_FROST
  roughnessFactor = mix(roughnessFactor, 0.08, fzWet * 0.85);
  roughnessFactor = mix(roughnessFactor, 0.03, fzDrop);
  roughnessFactor = mix(roughnessFactor, 0.9, smoothstep(0.02, 0.6, fzCover));
  #endif
`;

const FROST_METAL = `#ifdef CRYO_FROST\n  metalnessFactor *= 1.0 - smoothstep(0.05, 0.6, fzCover);\n#endif`;

const FROST_NORMAL = /* glsl */ `
  #ifdef CRYO_FROST
  if (fzCover > 0.01) {
    vec2 gr = frostGrain(fzF, fzPx, 0.0007);
    normal = frostBump(normal, gr.x, 0.0006 * fzCover);
    normal = frostBump(normal, fzN.g, 0.0012 * fzCover);
  }
  if (fzDrop > 0.01) normal = frostBump(normal, sqrt(fzDome) * fzDrop, 0.0016);
  #endif
`;

const FROST_LIGHT = /* glsl */ `
  #ifdef CRYO_FROST
  if (fzCover > 0.01) {
    float fres = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0);
    outgoingLight += fzCover * fres * mix(vec3(0.05, 0.06, 0.07), vec3(0.07, 0.11, 0.16), uDark);
  }
  #endif
`;
/**
 * Injeta no MeshStandardMaterial o acabamento industrial da peça e, se `frost`, a condensação,
 * as gotas e a geada progressiva (sem deslocar vértices: o volume vem das cascas de frostShell).
 */
export function injectSurface(mat: THREE.MeshStandardMaterial, u: CryoUniforms, o: SurfaceOptions): void {
  mat.defines = { ...(mat.defines ?? {}), FINISH_ID: o.finish, ...(o.frost ? { CRYO_FROST: "" } : {}) };
  mat.customProgramCacheKey = () => `s-tarif-surface-${o.finish}-${o.frost ? 1 : 0}`;
  const partOffset = { value: o.partOffset.clone() };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u, { uPartOffset: partOffset });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", VERT_HEAD)
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFPos = position + uPartOffset;\nvFNrm = normalize(objectNormal);");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", FRAG_HEAD)
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>\nvec4 fzN = frostTri(vFPos, vFNrm, 3.2);\nvec4 fzF = frostTri(vFPos, vFNrm, 13.0);\n${FINISH_ALBEDO_GLSL}\n${FROST_ALBEDO}`,
      )
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n${FINISH_ROUGH_GLSL}\n${FROST_ROUGH}`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>\n${FROST_METAL}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${FINISH_NORMAL_GLSL}\n${FROST_NORMAL}`)
      .replace("#include <opaque_fragment>", `${FROST_LIGHT}\n#include <opaque_fragment>`);
  };
  mat.needsUpdate = true;
}
