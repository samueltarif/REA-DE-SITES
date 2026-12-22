/**
 * Direção de arte do site S. Tarif — Vitaminas em Gomas (configuração, não motor):
 * ambiente de estúdio, placas de luz refletidas, sombra de contato, luz por seção e ajuste dos
 * materiais do produto para fundos claros. HDRI: studio_small_09 (Poly Haven, CC0 confirmado em
 * biblioteca-3d/licencas), versão 1k derivada na M-F3.7.
 */
import * as THREE from "three";
import type { SiteStageLook } from "@/engine/site/SiteStage";
import type { LightStop } from "@/engine/site/StoryLights";

export const LOOK: SiteStageLook = {
  hdri: "/hdr/studio_small_09_512.hdr",
  envIntensity: 1.0,
  exposure: 1.04,
  fogHex: "#ece3f8",
  panels: [
    // "Tenda" de luz clara sem emendas: elimina áreas pretas na tampa cromada e destaca cristais.
    { position: [0, 1.0, 4.6], scale: [10, 4.2, 1], intensity: 1.0, color: "#f6f0fd" },
    { position: [-4.6, 1.0, 0], scale: [8, 4.0, 1], intensity: 0.82, color: "#efe8fb" },
    { position: [4.6, 1.0, 0], scale: [8, 4.0, 1], intensity: 0.82, color: "#fdeff4" },
    { position: [0, 1.0, -4.6], scale: [10, 4.0, 1], intensity: 0.65, color: "#f1e9fb" },
    { position: [0, -2.0, 2.5], scale: [9, 4.5, 1], intensity: 0.72, color: "#efe7fa" },
    // Faixas nítidas (realces e contorno).
    { position: [0, 4.2, 0.6], scale: [3.4, 1.4, 1], intensity: 2.4 },
    { position: [-3.1, 1.3, 1.4], scale: [0.45, 3.6, 1], intensity: 3.2 },
    { position: [3.0, 1.1, 1.0], scale: [0.55, 3.0, 1], intensity: 2.2, color: "#ffe9f0" },
    { position: [0.2, 1.3, -3.2], scale: [2.2, 2.2, 1], intensity: 1.4, color: "#f3e6ff", form: "ring" },
    { position: [0.6, 0.35, 3.3], scale: [2.6, 0.5, 1], intensity: 0.9 },
  ],
  shadow: { opacity: 0.6, blur: 2.8, far: 1.55, color: "#22103d" },
};

const stop = (at: number, key: number, fill: number, rim: number, back: number, keyHex: string, rimHex: string, backHex: string): LightStop =>
  ({ at, key, fill, rim, back, keyHex, rimHex, backHex });

/** Luz por seção: transições sutis de intensidade e temperatura (contorno lateral e contraluz). */
export const LIGHT_STOPS: LightStop[] = [
  stop(0, 1.55, 0.85, 1.5, 1.9, "#fff6fa", "#ffd9e6", "#ff9fb0"),
  stop(1, 1.7, 0.7, 2.1, 1.3, "#fff1ec", "#ffe2ea", "#ffb6c4"),
  stop(2, 1.45, 0.8, 1.6, 2.5, "#fff4f6", "#e5dcff", "#ffb3c2"),
  stop(3, 1.6, 0.8, 1.9, 2.1, "#fff3f4", "#ffd6e0", "#ff9fb0"),
  stop(4, 1.3, 0.95, 2.3, 1.7, "#f4f3ff", "#d6e6ff", "#c4dcff"),
  stop(5, 1.5, 0.75, 2.5, 2.7, "#fff0f3", "#ffd0dc", "#ff8fa6"),
  stop(6, 1.65, 0.85, 1.6, 1.6, "#fffaf6", "#f0e4ff", "#ffb3c2"),
  stop(7, 1.5, 0.9, 1.4, 1.4, "#fbf8ff", "#e9dcff", "#ffc2cf"),
  stop(8, 1.4, 0.8, 2.3, 2.5, "#fff4f8", "#e9d9ff", "#ff9fb0"),
  stop(9, 0.45, 0.25, 0.9, 1.1, "#e2d4f8", "#b99ae6", "#7a51ad"),
];

/** Efeitos de água mais legíveis sobre fundo claro (relevo das ondas e brilho das cristas). */
export const VFX_TUNING = { normalGain: 1.85, caustics: 1.45 };

type Phys = THREE.MeshPhysicalMaterial;
const setEnv = (m: Phys, v: number) => {
  m.envMapIntensity = v;
  m.userData.envLight = v;
};

/**
 * Ajuste dos materiais do produto antes da 1ª compilação (mesmos programas, só parâmetros):
 * cromo claro e nítido, vidro com mais corpo, gomas com brilho úmido e cor que "acende" na borda,
 * água com tom e reflexo visíveis no fundo lavanda e frutas com aspecto fresco.
 */
export function tuneSiteMaterials(materials: THREE.Material[]): void {
  for (const raw of materials) {
    const m = raw as Phys;
    if (!m.isMeshPhysicalMaterial) continue;
    const name = m.name || "";
    if (name.startsWith("Tampa_")) {
      m.color.set("#eef1f8");
      m.roughness = 0.062;
      m.normalScale.set(0.035, 0.035);
      setEnv(m, 1.85);
    } else if (name.startsWith("Vidro_")) {
      m.thickness = 0.28;
      m.roughness = 0.015;
      m.ior = 1.5;
      m.attenuationColor.set("#dccafb");
      m.attenuationDistance = 1.15;
      setEnv(m, 1.65);
    } else if (name.startsWith("Goma_Mat")) {
      const gel = name.includes("Gel");
      m.roughness = gel ? 0.72 : 0.82;
      m.emissiveIntensity = gel ? 0.25 : 0.2;
      m.normalScale.set(0.95, 0.95);
      setEnv(m, 0.54);
    } else if (name.startsWith("Agua_")) {
      m.color.set("#efe7ff");
      m.attenuationColor.set("#cab6f5");
      m.attenuationDistance = 1.75;
      m.specularIntensity = 1;
      m.roughness = 0.014;
      setEnv(m, 1.85);
    } else if (m.transmission === 0) {
      // Frutas e folhas: película úmida orgânica.
      m.clearcoat = Math.max(m.clearcoat, 0.42);
      m.clearcoatRoughness = 0.16;
    }
  }
}
