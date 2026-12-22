import * as THREE from "three";
import { MAX_RIPPLES, WATER_FIELD_GLSL } from "./rippleField";

/**
 * Uniformes compartilhados por TODOS os materiais líquidos: uma única atualização por quadro
 * (sem alocação) alimenta água, respingos e gotas. Valores derivados do progresso 0..1.
 */
export interface LiquidUniforms {
  [key: string]: THREE.IUniform;
  uTime: THREE.IUniform<number>;
  uStir: THREE.IUniform<number>;
  uAmbient: THREE.IUniform<number>;
  uCenter: THREE.IUniform<THREE.Vector3>;
  uAges: THREE.IUniform<Float32Array>;
  uAmps: THREE.IUniform<Float32Array>;
  uOpen: THREE.IUniform<number>;
  uDisperse: THREE.IUniform<number>;
  uSurge: THREE.IUniform<number>;
  uSwirl: THREE.IUniform<number>;
  uNormalGain: THREE.IUniform<number>;
  uCaustics: THREE.IUniform<number>;
}

export function createLiquidUniforms(): LiquidUniforms {
  return {
    uTime: { value: 0 },
    uStir: { value: 0 },
    uAmbient: { value: 1 },
    uCenter: { value: new THREE.Vector3() },
    uAges: { value: new Float32Array(MAX_RIPPLES) },
    uAmps: { value: new Float32Array(MAX_RIPPLES) },
    uOpen: { value: 0 },
    uDisperse: { value: 0 },
    uSurge: { value: 0 },
    uSwirl: { value: 0 },
    uNormalGain: { value: 1 },
    uCaustics: { value: 0.6 },
  };
}

type Shader = THREE.WebGLProgramParametersWithUniforms;
const LIQ_UNIFORMS = `uniform float uOpen;\nuniform float uDisperse;\nuniform float uSurge;\nuniform float uSwirl;\nuniform float uNormalGain;\nuniform float uCaustics;\n`;

/** Instala um trecho de shader com chave de cache própria (programa compilado uma única vez). */
function inject(mat: THREE.Material, key: string, u: LiquidUniforms, edit: (s: Shader) => void): void {
  mat.customProgramCacheKey = () => `s-tarif-liquid-${key}`;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>\n${WATER_FIELD_GLSL}\n${LIQ_UNIFORMS}`);
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>\n${WATER_FIELD_GLSL}\n${LIQ_UNIFORMS}`);
    edit(shader);
  };
}

const after = (src: string, chunk: string, code: string) => src.replace(`#include <${chunk}>`, `#include <${chunk}>\n${code}`);
const before = (src: string, chunk: string, code: string) => src.replace(`#include <${chunk}>`, `${code}\n#include <${chunk}>`);

/** Superfície da água: ondulações (relevo + normal analítica), reflexo/refração distorcidos e cáusticas. */
export function injectWaterSurface(mat: THREE.Material, u: LiquidUniforms): void {
  inject(mat, "surface", u, (s) => {
    s.vertexShader = after(s.vertexShader, "common", "varying vec2 vWaterXZ;");
    s.vertexShader = after(
      s.vertexShader,
      "begin_vertex",
      `vec4 wWater = modelMatrix * vec4(transformed, 1.0);\nvWaterXZ = wWater.xz;\ntransformed.y += waterField(wWater.xz).x;`,
    );
    s.fragmentShader = after(s.fragmentShader, "common", "varying vec2 vWaterXZ;");
    s.fragmentShader = after(
      s.fragmentShader,
      "normal_fragment_maps",
      `vec3 wf = waterField(vWaterXZ);
      vec3 nW = normalize(vec3(-wf.y * uNormalGain, 1.0, -wf.z * uNormalGain));
      normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);`,
    );
    s.fragmentShader = before(
      s.fragmentShader,
      "opaque_fragment",
      `float crest = clamp(wf.x * 260.0, 0.0, 1.0);
      float rC = length(vWaterXZ - uCenter.xz);
      outgoingLight += uCaustics * 0.16 * crest * crest * crest * exp(-rC * 0.9) * vec3(1.0, 0.97, 1.0);`,
    );
  });
}

/** Respingos existentes: fluxo ao longo do arco, impulso sincronizado e brilho refrativo cintilante. */
export function injectSplashFlow(mat: THREE.Material, u: LiquidUniforms): void {
  inject(mat, "splash", u, (s) => {
    s.vertexShader = after(s.vertexShader, "common", "varying vec3 vSplashP;");
    s.vertexShader = after(
      s.vertexShader,
      "begin_vertex",
      `vSplashP = transformed;
      transformed.y *= 1.0 + 0.12 * uSurge;
      transformed.xz *= 1.0 + 0.05 * uSurge;
      float fl = sin(vSplashP.y * 15.0 - uTime * 4.2 + vSplashP.x * 5.0);
      transformed += objectNormal * (0.0035 + 0.005 * uSurge) * fl * uAmbient;`,
    );
    s.fragmentShader = after(s.fragmentShader, "common", "varying vec3 vSplashP;");
    s.fragmentShader = after(
      s.fragmentShader,
      "normal_fragment_maps",
      `float f1 = sin(vSplashP.y * 21.0 - uTime * 5.0);
      float f2 = cos(vSplashP.x * 17.0 + vSplashP.z * 13.0 + uTime * 3.6);
      normal = normalize(normal + (0.10 + 0.12 * uSurge) * uAmbient * vec3(f1, f2, 0.0));`,
    );
  });
}

/** Gotas suspensas do modelo: deriva orgânica e afastamento durante a dispersão (campo de baixa frequência). */
export function injectDropDrift(mat: THREE.Material, u: LiquidUniforms): void {
  inject(mat, "drops", u, (s) => {
    s.vertexShader = after(
      s.vertexShader,
      "begin_vertex",
      `float dph = dot(transformed, vec3(3.7, 2.3, 4.1));
      vec3 drift = vec3(sin(uTime * 0.9 + dph), 1.4 * sin(uTime * 0.7 + dph * 1.3), cos(uTime * 0.8 + dph * 0.7));
      vec2 rd = normalize(transformed.xz + vec2(1e-3));
      transformed += drift * 0.012 * uAmbient + vec3(rd.x * 0.14, 0.09 + 0.04 * sin(dph), rd.y * 0.14) * uDisperse;`,
    );
  });
}

/** Gotas instanciadas: trajetória inteira no vértice (zero matrizes por quadro) e borda de Fresnel. */
export function injectInstancedDroplets(mat: THREE.Material, u: LiquidUniforms): void {
  inject(mat, "droplets", u, (s) => {
    s.vertexShader = after(s.vertexShader, "common", "attribute vec4 aDrop;\nattribute vec4 aDrop2;");
    s.vertexShader = after(
      s.vertexShader,
      "begin_vertex",
      `float dAng = aDrop.x + 0.25 * sin(uTime * aDrop2.x * 0.2 + aDrop2.y) * uAmbient + uSwirl * (0.5 + 0.5 * aDrop2.w);
      float dRad = aDrop.y * (1.0 + 0.3 * uDisperse);
      float dY = aDrop.z + 0.035 * sin(uTime * aDrop2.x + aDrop2.y) * uAmbient + uDisperse * 0.22 * aDrop2.w;
      float emerge = clamp((uOpen * 1.2 - aDrop2.z) * 5.0, 0.0, 1.0);
      float wob = 0.07 * sin(uTime * 3.1 + aDrop2.y * 6.0) * uAmbient;
      transformed = transformed * aDrop.w * emerge * vec3(1.0 + wob, 1.0 - wob, 1.0 + wob);
      transformed += uCenter + vec3(cos(dAng) * dRad, dY, sin(dAng) * dRad);`,
    );
    s.fragmentShader = before(
      s.fragmentShader,
      "dithering_fragment",
      `float dFr = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.0);
      gl_FragColor.a *= mix(0.2, 0.95, dFr);`,
    );
  });
}
