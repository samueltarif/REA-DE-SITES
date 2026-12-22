import * as THREE from "three";
import { ComponentFilterId } from "./vitaminasConfig";
import {
  buildOrganicFruitMaterial,
  getCapMetalTextures,
  getGummyMicroTextures,
  injectRubyFresnelRim,
} from "./vitaminasOrganicTextures";

const RUBY_SHADES = ["#ffccd6", "#f4a6b6", "#ffc0cc"];

export function classifyNodeCategory(name: string): ComponentFilterId {
  if (name.startsWith("Frasco_")) return "frasco";
  if (name.startsWith("Tampa_") || name.startsWith("Pivot_Tampa")) return "tampa";
  if (name.startsWith("Rotulo_") || name.startsWith("Pivot_Rotulo")) return "rotulo";
  if (name.startsWith("Goma_") || name.startsWith("Grupo_Gomas")) return "gomas";
  if (name.startsWith("Morango_") || name.startsWith("Framboesa_") || name.startsWith("Folha_")) return "frutas";
  if (name.startsWith("Agua_") || name.startsWith("Arco_")) return "agua";
  return "todos";
}

export function upgradeWebGLMaterial(
  mat: THREE.Material,
  wireframe: boolean,
  isDarkEnv: boolean,
  variantIndex = 0,
): THREE.Material {
  const name = mat.name || "";
  if (name.startsWith("Vidro_")) {
    const glass = new THREE.MeshPhysicalMaterial({
      name,
      color: new THREE.Color("#f7f2ff"),
      roughness: 0.016,
      transmission: 0.95,
      ior: 1.5,
      thickness: 0.2,
      attenuationColor: new THREE.Color("#e4d5fb"),
      attenuationDistance: 1.35,
      specularIntensity: 1.0,
      envMapIntensity: isDarkEnv ? 1.1 : 1.55,
      transparent: false,
      wireframe,
    });
    injectEdgeTint(glass, "#5b3d96", 2.2, 0.34);
    return glass;
  }
  if (name.startsWith("Tampa_")) {
    const capTex = getCapMetalTextures();
    return new THREE.MeshPhysicalMaterial({
      name,
      color: new THREE.Color("#e8ebf4"),
      metalness: 1.0,
      roughness: 0.052,
      roughnessMap: capTex?.ormMap ?? null,
      normalMap: capTex?.normalMap ?? null,
      normalScale: new THREE.Vector2(0.035, 0.035),
      envMapIntensity: isDarkEnv ? 1.2 : 1.48,
      wireframe,
    });
  }
  if (name.startsWith("Goma_Mat")) {
    const isGel = name.includes("Gel");
    const isVelvet = name.includes("Aveludada");
    const sugar = getGummyMicroTextures();
    const shade = RUBY_SHADES[variantIndex % RUBY_SHADES.length];
    const gummy = new THREE.MeshPhysicalMaterial({
      name: `${name}_v${variantIndex}`,
      map: sugar?.albedoMap ?? null,
      color: new THREE.Color(shade),
      emissive: new THREE.Color("#4a000c"),
      emissiveIntensity: isGel ? 0.22 : 0.17,
      roughness: isGel ? 0.72 : isVelvet ? 0.88 : 0.8,
      roughnessMap: sugar?.ormMap ?? null,
      normalMap: sugar?.normalMap ?? null,
      normalScale: new THREE.Vector2(0.95, 0.95),
      transmission: 0.0,
      ior: 1.44,
      envMapIntensity: 0.5,
      wireframe,
    });
    injectRubyFresnelRim(gummy, "#eb1030", 1.9, 0.46);
    return gummy;
  }
  if (name.startsWith("Agua_")) {
    return new THREE.MeshPhysicalMaterial({
      name,
      color: new THREE.Color("#efe7ff"),
      roughness: 0.014,
      transmission: 0.94,
      ior: 1.333,
      thickness: 0.1,
      attenuationColor: new THREE.Color("#cab6f5"),
      attenuationDistance: 1.85,
      specularIntensity: 1.0,
      envMapIntensity: isDarkEnv ? 1.15 : 1.7,
      transparent: false,
      wireframe,
    });
  }
  if (mat instanceof THREE.MeshStandardMaterial) {
    return buildOrganicFruitMaterial(mat, wireframe);
  }
  return mat;
}

/** Bordas mais escuras (efeito de espessura) — barato, sem transmissão extra (não reintroduz ERR-0064). */
function injectEdgeTint(mat: THREE.MeshPhysicalMaterial, hex: string, power: number, strength: number): void {
  const tint = new THREE.Color(hex);
  mat.customProgramCacheKey = () => `s-tarif-edge-${hex}-${power}-${strength}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uEdgeTint = { value: tint };
    shader.fragmentShader =
      `uniform vec3 uEdgeTint;\n` +
      shader.fragmentShader.replace(
        "#include <dithering_fragment>",
        `float edgeK = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), ${power.toFixed(2)});
        gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * uEdgeTint * 1.6, edgeK * ${strength.toFixed(2)});
        #include <dithering_fragment>`,
      );
  };
}

/**
 * Cria os materiais UMA vez por modelo. Trocas de iluminação, wireframe e filtro apenas ajustam
 * propriedades e visibilidade, sem recriar nem recompilar programas (ERR-0072).
 */
export function applyMaterialUpgrades(root: THREE.Object3D): THREE.Material[] {
  const created: THREE.Material[] = [];
  const cache = new Map<string, THREE.Material>();
  let gummyIdx = 0;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const orig = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const shadeIdx = orig.name.startsWith("Goma_Mat") ? gummyIdx++ % RUBY_SHADES.length : 0;
    const key = `${orig.name}|${shadeIdx}`;
    let next = cache.get(key);
    if (!next) {
      next = upgradeWebGLMaterial(orig, false, false, shadeIdx);
      const dark = upgradeWebGLMaterial(orig, false, true, shadeIdx);
      const std = next as THREE.MeshStandardMaterial;
      next.userData.envLight = std.envMapIntensity;
      next.userData.envDark = (dark as THREE.MeshStandardMaterial).envMapIntensity;
      if (dark !== orig) dark.dispose();
      cache.set(key, next);
      if (next !== orig) created.push(next);
    }
    mesh.material = next;
    mesh.castShadow = !obj.name.includes("Ondas") && !obj.name.startsWith("Vidro_");
    mesh.receiveShadow = true;
  });
  return created;
}

export function updateMaterialLook(materials: THREE.Material[], wireframe: boolean, isDarkEnv: boolean): void {
  for (const m of materials) {
    const std = m as THREE.MeshStandardMaterial;
    if ("wireframe" in std) std.wireframe = wireframe;
    const env = isDarkEnv ? m.userData.envDark : m.userData.envLight;
    if (typeof env === "number" && "envMapIntensity" in std) std.envMapIntensity = env;
  }
}

export function applyComponentFilter(root: THREE.Object3D, filter: ComponentFilterId): void {
  root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const cat = classifyNodeCategory(obj.name);
    obj.visible = filter === "todos" || cat === filter || cat === "todos";
  });
}

export function disposeMaterialsOnly(materials: THREE.Material[]): void {
  materials.forEach((m) => m.dispose());
}
