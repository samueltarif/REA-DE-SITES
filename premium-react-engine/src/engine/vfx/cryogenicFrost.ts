import * as THREE from "three";
import type { CryoUniforms } from "./cryogenicShader";

/**
 * Estado visual do ciclo térmico criogênico (representação ilustrativa, sem precisão termodinâmica).
 * Cada campo é um "dial" [0..1] lido pelos shaders de gelo, pela névoa e pelas gotas.
 */
export interface ThermalPhaseState {
  phaseLabel: string;
  tempCelsius: number;
  /** Película de umidade microscópica (metal escurece e fica espelhado). */
  condense: number;
  /** Gotas de condensação discretas sobre o metal frio. */
  droplets: number;
  /** Cobertura de geada (crescimento a partir das regiões mais frias). */
  freeze: number;
  /** Avanço da frente fria pelo tubo de extensão (0 = só o corpo, 1 = até o limite superior). */
  reach: number;
  /** Espessura/volume do gelo (cascas e cristais). */
  thick: number;
  thaw: number;
  crystals: number;
  mist: number;
  meltDrops: number;
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Dez estágios da progressão térmica visual pedida para a M-F4.1 (t ∈ [0, 1] do ciclo completo). */
export const THERMAL_STAGES = [
  { from: 0.0, to: 0.06, label: "Temperatura ambiente (+20 °C)" },
  { from: 0.06, to: 0.13, label: "Início do resfriamento" },
  { from: 0.13, to: 0.2, label: "Condensação microscópica" },
  { from: 0.2, to: 0.28, label: "Formação de gotas" },
  { from: 0.28, to: 0.37, label: "Surgimento de cristais" },
  { from: 0.37, to: 0.48, label: "Crescimento irregular da geada" },
  { from: 0.48, to: 0.58, label: "Acúmulo de gelo no corpo" },
  { from: 0.58, to: 0.68, label: "Avanço pelo tubo de extensão" },
  { from: 0.68, to: 0.8, label: "Estabilização criogênica (-196 °C)" },
  { from: 0.8, to: 1.0, label: "Degelo e escoamento" },
] as const;

/** Fração do ciclo em que o congelamento manual (0..1) termina: a etapa 9, sem degelo. */
const MANUAL_SPAN = 0.8;

function stateAt(t: number): ThermalPhaseState {
  const thawDown = smooth(0.8, 0.97, t);
  const keep = 1 - thawDown;
  const condense = smooth(0.08, 0.17, t) * (1 - 0.7 * smooth(0.32, 0.5, t)) + 0.55 * thawDown * (1 - smooth(0.95, 1, t));
  const droplets = smooth(0.17, 0.26, t) * (1 - smooth(0.33, 0.46, t)) + 0.8 * smooth(0.84, 0.92, t) * (1 - smooth(0.96, 1, t));
  const freeze = smooth(0.22, 0.72, t) * (1 - 0.92 * thawDown);
  const reach = 0.12 + 0.74 * smooth(0.4, 0.7, t) * (1 - 0.6 * thawDown);
  const thick = smooth(0.42, 0.79, t) * (1 - 0.95 * thawDown);
  const crystals = smooth(0.28, 0.62, t) * keep;
  const mist = smooth(0.1, 0.55, t) * (1 - smooth(0.82, 0.93, t));
  const meltDrops = smooth(0.83, 0.9, t) * (1 - smooth(0.97, 1, t));
  const cool = smooth(0.05, 0.72, t);
  const tempCelsius = Math.round(20 - 216 * cool + 216 * cool * thawDown);
  const stage = THERMAL_STAGES.find((s) => t >= s.from && t <= s.to) ?? THERMAL_STAGES[0];
  return { phaseLabel: stage.label, tempCelsius, condense, droplets, freeze, reach, thick, thaw: thawDown, crystals, mist, meltDrops };
}

/**
 * Converte o congelamento manual `freezeLevel` (0..1, etapas 1–9) OU o progresso do ciclo automático
 * `cycleT` (0..1, etapas 1–10 com degelo) em todos os parâmetros visuais.
 */
export function evaluateThermalState(freezeLevel: number, cycleT?: number): ThermalPhaseState {
  if (cycleT === undefined) return stateAt(clamp01(freezeLevel) * MANUAL_SPAN);
  return stateAt(clamp01(cycleT));
}

export function createCryoUniforms(coldBottomY = 0.42, coldTopY = 1.5, axisY = 0.172): CryoUniforms {
  return {
    uTime: { value: 0 },
    uFreeze: { value: 0 },
    uReach: { value: 0 },
    uThick: { value: 0 },
    uCondense: { value: 0 },
    uDroplets: { value: 0 },
    uThaw: { value: 0 },
    uColdBottom: { value: coldBottomY },
    uColdTop: { value: coldTopY },
    uAxisY: { value: axisY },
    uDark: { value: 0 },
    uFrostNoise: { value: null },
  };
}

export function bindFrostNoise(u: CryoUniforms, tex: THREE.Texture): void {
  u.uFrostNoise.value = tex;
}

export function applyThermalToUniforms(u: CryoUniforms, s: ThermalPhaseState, elapsedSec: number): void {
  u.uTime.value = elapsedSec;
  u.uFreeze.value = s.freeze;
  u.uReach.value = s.reach;
  u.uThick.value = s.thick;
  u.uCondense.value = s.condense;
  u.uDroplets.value = s.droplets;
  u.uThaw.value = s.thaw;
}
