import * as THREE from "three";

export type FizziFlavorId =
  | "blackCherry"
  | "grape"
  | "lemonLime"
  | "strawberryLemonade"
  | "watermelon";

export interface FlavorSpec {
  id: FizziFlavorId;
  name: string;
  accentHex: string;
  labelPath: string;
  tagline: string;
}

export const FIZZI_FLAVORS: readonly FlavorSpec[] = [
  {
    id: "blackCherry",
    name: "Cereja Negra",
    accentHex: "#710523",
    labelPath: "/labels/cherry.png",
    tagline: "Explosão intensa de cereja com carbonatação leve",
  },
  {
    id: "grape",
    name: "Uva Intensa",
    accentHex: "#572981",
    labelPath: "/labels/grape.png",
    tagline: "Profundidade da uva sem excesso de açúcar",
  },
  {
    id: "lemonLime",
    name: "Limão Siciliano",
    accentHex: "#164405",
    labelPath: "/labels/lemon-lime.png",
    tagline: "Frescor cítrico vibrante com toque prebiótico",
  },
  {
    id: "strawberryLemonade",
    name: "Limonada de Morango",
    accentHex: "#690B3D",
    labelPath: "/labels/strawberry.png",
    tagline: "Acidez equilibrada de frutas vermelhas e limão",
  },
  {
    id: "watermelon",
    name: "Melancia Fresca",
    accentHex: "#4B7002",
    labelPath: "/labels/watermelon.png",
    tagline: "Final limpo de melancia com apenas 20 kcal por lata",
  },
] as const;

export const FLAVOR_LABEL_PATHS: Record<FizziFlavorId, string> = {
  blackCherry: "/labels/cherry.png",
  grape: "/labels/grape.png",
  lemonLime: "/labels/lemon-lime.png",
  strawberryLemonade: "/labels/strawberry.png",
  watermelon: "/labels/watermelon.png",
};

export interface PbrMaterialPreset {
  id: string;
  label: string;
  color: string;
  metalness: number;
  roughness: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  transmission?: number;
  ior?: number;
  envMapIntensity?: number;
}

export const PBR_COMPARISON_PRESETS: readonly PbrMaterialPreset[] = [
  {
    id: "brushed-aluminum",
    label: "Alumínio Fizzi",
    color: "#bbbbbb",
    metalness: 1.0,
    roughness: 0.3,
    envMapIntensity: 1.0,
  },
  {
    id: "satin-label",
    label: "Rótulo Acetinado",
    color: "#ffffff",
    metalness: 0.7,
    roughness: 0.15,
    envMapIntensity: 1.0,
  },
  {
    id: "machined-brass",
    label: "Latão Usinado",
    color: "#c9a24b",
    metalness: 0.92,
    roughness: 0.24,
    envMapIntensity: 1.1,
  },
  {
    id: "matte-rubber",
    label: "Borracha Técnica",
    color: "#1e2126",
    metalness: 0.0,
    roughness: 0.85,
    envMapIntensity: 0.6,
  },
  {
    id: "clear-glass",
    label: "Vidro Transparente",
    color: "#e6f4f8",
    metalness: 0.0,
    roughness: 0.05,
    transmission: 0.9,
    ior: 1.5,
    envMapIntensity: 1.2,
  },
] as const;

export type TextureChannelRole =
  | "baseColor"
  | "emissive"
  | "normal"
  | "metallicRoughness"
  | "ambientOcclusion";

/**
 * Prevents the linear-vs-sRGB data corruption documented in Mission 03.1B.2:
 * color maps stay in sRGB while PBR data maps must stay in Linear/NoColorSpace.
 */
export function configureTextureForRole(
  texture: THREE.Texture,
  role: TextureChannelRole,
  options: { gltfFlipY?: boolean } = {},
): THREE.Texture {
  const isColorMap = role === "baseColor" || role === "emissive";
  texture.colorSpace = isColorMap
    ? THREE.SRGBColorSpace
    : THREE.NoColorSpace;
  if (options.gltfFlipY ?? true) {
    texture.flipY = false;
  }
  texture.needsUpdate = true;
  return texture;
}

export function validateMaterialTextureColorSpaces(
  material: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial,
): string[] {
  const issues: string[] = [];
  if (material.map && material.map.colorSpace !== THREE.SRGBColorSpace) {
    issues.push("baseColor map must use THREE.SRGBColorSpace");
  }
  const linearSlots = [
    ["normalMap", material.normalMap],
    ["roughnessMap", material.roughnessMap],
    ["metalnessMap", material.metalnessMap],
    ["aoMap", material.aoMap],
  ] as const;
  for (const [slotName, tex] of linearSlots) {
    if (tex && tex.colorSpace === THREE.SRGBColorSpace) {
      issues.push(`${slotName} must NOT use SRGBColorSpace (must be linear)`);
    }
  }
  return issues;
}

export function createCanMetalMaterial(
  overrides: Partial<Pick<PbrMaterialPreset, "color" | "metalness" | "roughness">> = {},
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: overrides.color ?? "#bbbbbb",
    metalness: overrides.metalness ?? 1,
    roughness: overrides.roughness ?? 0.3,
  });
}
