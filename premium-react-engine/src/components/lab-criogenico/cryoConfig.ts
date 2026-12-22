import { StageLighting } from "@/engine/product/ProductStage";
import { FramingRequest } from "@/engine/product/StageCamera";

export type CryoVariantId = "desktop" | "mobile";
export type CryoLightingId = "gelo" | "perolado" | "criogenico" | "grafite";
export type CryoComponentFilterId = "todos" | "corpo" | "castelo" | "extensao" | "obturador" | "volante" | "vedacoes";

export interface CryoCameraPreset {
  id: string;
  label: string;
  req: Omit<FramingRequest, "getBox">;
}

export const CRYO_VARIANTS: Record<CryoVariantId, { label: string; url: string; sizeText: string }> = {
  desktop: {
    label: "Desktop (3,4 MB)",
    url: "/models/s-tarif-criogenico/s-tarif-criogenico-desktop.glb",
    sizeText: "3,4 MB · 15 componentes B-Rep (v3, sem gravação)",
  },
  mobile: {
    label: "Celular (2,5 MB)",
    url: "/models/s-tarif-criogenico/s-tarif-criogenico-mobile.glb",
    sizeText: "2,5 MB · malhas otimizadas (v3, sem gravação)",
  },
};

const NEUTRAL_SHADOW = { shadowColor: "#1d2733", contactColor: "#17202b" };

/** Três direções de luz (M-F4.1): fundo claro gelo, cinza titânio e câmara criogênica escura. */
export const CRYO_LIGHTING_PRESETS: Record<CryoLightingId, StageLighting & { label: string }> = {
  gelo: {
    label: "Estúdio Branco Gelo",
    hdri: "/hdr/studio_small_09_1k.hdr",
    bgHex: "#edf2f7",
    fogHex: "#edf2f7",
    envIntensity: 0.95,
    exposure: 0.96,
    isDark: false,
    accentHex: "#d4e8ff",
    rig: {
      key: { pos: [2.2, 6.4, 3.0], intensity: 1.45, color: "#fffdfa" },
      fill: { pos: [-3.4, 2.2, 1.6], intensity: 0.55, color: "#e3ecf7" },
      rim: { pos: [-0.6, 2.2, -3.0], intensity: 2.6, color: "#cfe5ff", angle: 0.55 },
      ambient: { intensity: 0.22, color: "#eef4fb" },
      shadowOpacity: 0.16, contactOpacity: 0.5, ...NEUTRAL_SHADOW,
    },
  },
  perolado: {
    label: "Estúdio Cinza Titânio",
    hdri: "/hdr/studio_small_03_1k.hdr",
    bgHex: "#b9bfc6",
    fogHex: "#b9bfc6",
    envIntensity: 1.0,
    exposure: 0.98,
    isDark: false,
    accentHex: "#ffffff",
    rig: {
      key: { pos: [-2.6, 5.8, 2.8], intensity: 1.35, color: "#fff6ec" },
      fill: { pos: [3.2, 1.8, 2.2], intensity: 0.4, color: "#dfe6ee" },
      rim: { pos: [1.2, 2.4, -3.0], intensity: 3.0, color: "#ffffff", angle: 0.5 },
      ambient: { intensity: 0.18, color: "#d8dde3" },
      shadowOpacity: 0.24, contactOpacity: 0.62, ...NEUTRAL_SHADOW,
    },
  },
  criogenico: {
    label: "Ambiente Criogênico Escuro",
    hdri: "/hdr/studio_small_09_512.hdr",
    bgHex: "#0b1220",
    fogHex: "#0b1220",
    envIntensity: 0.62,
    exposure: 1.05,
    isDark: true,
    accentHex: "#7cc4ff",
    rig: {
      key: { pos: [2.6, 5.6, 2.2], intensity: 0.95, color: "#e6f1ff" },
      fill: { pos: [-3.0, 1.4, 2.0], intensity: 0.22, color: "#5d7fa8" },
      rim: { pos: [-0.4, 2.3, -3.1], intensity: 5.2, color: "#7cc4ff", angle: 0.5 },
      ambient: { intensity: 0.08, color: "#2a3f5c" },
      shadowColor: "#02060c", shadowOpacity: 0.45, contactColor: "#000000", contactOpacity: 0.78,
    },
  },
  grafite: {
    label: "Estúdio Grafite (referência fotográfica)",
    hdri: "/hdr/studio_small_03_1k.hdr",
    bgHex: "#26282b",
    fogHex: "#26282b",
    envIntensity: 0.55,
    exposure: 1.0,
    isDark: true,
    accentHex: "#dfe6ee",
    rig: {
      key: { pos: [-2.4, 4.8, 2.6], intensity: 1.25, color: "#fbf8f4" },
      fill: { pos: [3.0, 1.2, 2.4], intensity: 0.22, color: "#c9d0d8" },
      rim: { pos: [0.8, 2.0, -3.0], intensity: 1.6, color: "#e8eef5", angle: 0.5 },
      ambient: { intensity: 0.1, color: "#8a9096" },
      shadowColor: "#08090a", shadowOpacity: 0.22, contactColor: "#000000", contactOpacity: 0.7,
    },
  },
};

export const CRYO_WARM_HDRIS: string[] = ["/hdr/studio_small_03_1k.hdr", "/hdr/studio_small_09_512.hdr"];

/** "geral" e "referencia" usam enquadramento automático: a vista explodida sempre cabe na tela. */
export const CRYO_CAMERAS: CryoCameraPreset[] = [
  { id: "geral", label: "Vista geral", req: { mode: "fit", fovDeg: 32, direction: [0.45, 0.22, 0.87], margin: 0.07 } },
  { id: "referencia", label: "Ângulo da referência", req: { mode: "fit", fovDeg: 22, direction: [0.55, 0.25, 0.8], margin: 0.05 } },
  { id: "placa", label: "Corpo fundido CF8", req: { mode: "fixed", fovDeg: 28, position: [0.2, 0.3, 0.92], target: [0.0, 0.16, 0.0] } },
  { id: "corte", label: "Corte interno", req: { mode: "fixed", fovDeg: 26, position: [0.1, 0.27, 0.96], target: [0.0, 0.2, 0.0] } },
  { id: "castelo", label: "Castelo bronze", req: { mode: "fixed", fovDeg: 26, position: [0.38, 0.56, 0.72], target: [0.0, 0.4, 0.0] } },
  { id: "macro-geada", label: "Macro Geada Realista", req: { mode: "fixed", fovDeg: 26, position: [-0.66, 0.66, 0.7], target: [-0.07, 0.26, 0.04] } },
  { id: "volante", label: "Volante e gaxeta", req: { mode: "fixed", fovDeg: 28, position: [0.48, 2.05, 0.7], target: [0.0, 1.66, 0.0] } },
];

export const CRYO_COMPONENT_FILTERS: { id: CryoComponentFilterId; label: string }[] = [
  { id: "todos", label: "Conjunto completo" },
  { id: "corpo", label: "Corpo fundido" },
  { id: "castelo", label: "Castelo e parafusos" },
  { id: "extensao", label: "Extensão criogênica" },
  { id: "obturador", label: "Obturador e sede" },
  { id: "volante", label: "Volante e haste" },
  { id: "vedacoes", label: "Vedações e molas" },
];
