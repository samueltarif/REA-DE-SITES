export type VariantId = "master" | "desktop" | "mobile";
export type LightingId = "lavanda" | "porcelana" | "violeta";
export type CameraPresetId =
  | "completa"
  | "frontal"
  | "perspectiva"
  | "tampa"
  | "gomas"
  | "rotulo"
  | "aberto"
  | "mobile";

export type ComponentFilterId =
  | "todos"
  | "frasco"
  | "tampa"
  | "rotulo"
  | "gomas"
  | "frutas"
  | "agua";

export interface VariantSpec {
  id: VariantId;
  label: string;
  url: string;
  sizeLabel: string;
  notes: string;
}

export const MODEL_VARIANTS: Record<VariantId, VariantSpec> = {
  master: {
    id: "master",
    label: "Master Web",
    url: "/models/s-tarif/s-tarif-master-web.glb",
    sizeLabel: "4,97 MB",
    notes: "Máxima fidelidade (UVs orgânicas + 76 gomas + texturas PNG)",
  },
  desktop: {
    id: "desktop",
    label: "Desktop",
    url: "/models/s-tarif/s-tarif-desktop.glb",
    sizeLabel: "3,69 MB",
    notes: "Cubos açucarados instanciados + WebP 1024 px + 76 gomas",
  },
  mobile: {
    id: "mobile",
    label: "Mobile",
    url: "/models/s-tarif/s-tarif-mobile.glb",
    sizeLabel: "3,35 MB",
    notes: "43 gomas açucaradas + WebP 384 px + UVs orgânicas",
  },
};

export interface LightingSpec {
  id: LightingId;
  label: string;
  hdri: string;
  bgHex: string;
  fogHex: string;
  envIntensity: number;
  exposure: number;
  isDark: boolean;
}

export const LIGHTING_PRESETS: Record<LightingId, LightingSpec> = {
  lavanda: {
    id: "lavanda",
    label: "Lavanda Perolada",
    hdri: "/hdr/studio_small_09_2k.hdr",
    bgHex: "#e6dcf7",
    fogHex: "#e6dcf7",
    envIntensity: 1.05,
    exposure: 1.04,
    isDark: false,
  },
  porcelana: {
    id: "porcelana",
    label: "Porcelana Suave",
    hdri: "/hdr/studio_small_03_2k.hdr",
    bgHex: "#f4effb",
    fogHex: "#f4effb",
    envIntensity: 1.12,
    exposure: 1.06,
    isDark: false,
  },
  violeta: {
    id: "violeta",
    label: "Violeta Dramática",
    hdri: "/hdr/studio_small_09_2k.hdr",
    bgHex: "#1c0e34",
    fogHex: "#1c0e34",
    envIntensity: 0.88,
    exposure: 0.98,
    isDark: true,
  },
};

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  /** "fit": distância calculada pela caixa envolvente e pela área útil; "macro": detalhe intencional. */
  kind: "fit" | "macro";
}

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  completa: { id: "completa", label: "Completa", position: [-0.18, 0.90, 3.45], target: [0.0, 0.72, 0.0], fov: 30, kind: "fit" },
  frontal: { id: "frontal", label: "Frontal", position: [0.0, 0.74, 2.75], target: [0.0, 0.72, 0.0], fov: 27, kind: "fit" },
  perspectiva: { id: "perspectiva", label: "Perspectiva", position: [1.18, 0.96, 2.08], target: [0.0, 0.70, 0.0], fov: 32, kind: "fit" },
  tampa: { id: "tampa", label: "Tampa Cromada", position: [0.75, 1.52, 1.65], target: [0.0, 1.20, 0.0], fov: 28, kind: "macro" },
  gomas: { id: "gomas", label: "Gomas Internas", position: [0.24, 0.90, 1.38], target: [0.0, 0.85, 0.0], fov: 24, kind: "macro" },
  rotulo: { id: "rotulo", label: "Rótulo S. Tarif", position: [0.16, 0.56, 1.44], target: [0.0, 0.54, 0.0], fov: 25, kind: "macro" },
  aberto: { id: "aberto", label: "Frasco Aberto", position: [0.68, 1.24, 2.85], target: [0.0, 0.96, 0.0], fov: 31, kind: "fit" },
  mobile: { id: "mobile", label: "Celular Vertical", position: [0.0, 0.94, 4.65], target: [0.0, 0.90, 0.0], fov: 33, kind: "fit" },
};

export const COMPONENT_OPTIONS: { id: ComponentFilterId; label: string }[] = [
  { id: "todos", label: "Todos os Componentes" },
  { id: "frasco", label: "Frasco & Rosca" },
  { id: "tampa", label: "Tampa Cromada & Rosca" },
  { id: "rotulo", label: "Rótulo Lavanda (A+B)" },
  { id: "gomas", label: "Gomas Rubi" },
  { id: "frutas", label: "Frutas & Folhas" },
  { id: "agua", label: "Água, Ondas & Gotas" },
];

export const PBR_TEXTURE_MAPS = [
  { id: "basecolor", title: "Rótulo A+B · Albedo (sRGB)", src: "/models/s-tarif/textures/rotulo_AB_basecolor.png" },
  { id: "orm", title: "Rótulo · Metal / Roughness (Linear G+B)", src: "/models/s-tarif/textures/rotulo_AB_orm.png" },
  { id: "normal", title: "Rótulo · Normal Map Escovado (Metal032 CC0)", src: "/models/s-tarif/textures/rotulo_AB_normal.png" },
  { id: "morango", title: "Morango Cortado · Polpa Radial (sRGB)", src: "/models/s-tarif/textures/morango_polpa_albedo.png" },
  { id: "goma", title: "Goma Rubi · Micro-Normal Gelatinosa (Linear)", src: "/models/s-tarif/textures/goma_micro_normal.png" },
  { id: "folha", title: "Folha Botânica · Nervuras e Clorofila (sRGB)", src: "/models/s-tarif/textures/folha_nervuras_albedo.png" },
];
