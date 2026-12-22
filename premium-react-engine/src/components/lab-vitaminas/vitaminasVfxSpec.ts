import type { ParticleVolume } from "@/engine/vfx/AmbientParticles";
import type { DropletField } from "@/engine/vfx/Droplets";
import type { RippleEvent } from "@/engine/vfx/rippleField";
import { DEMO_TIMING as T } from "./vitaminasProductSpec";

/**
 * Efeitos de água e partículas do S. Tarif — Vitaminas em Gomas, sincronizados às 8 etapas.
 * Tudo aqui é função PURA do progresso t (0..1) e dos pesos manuais: reversível e determinístico.
 * Visualização ilustrativa, não simulação física (REQ-VFX-20).
 */

/** Impactos na água: inclinação do frasco, saída das gomas, frutas, retorno e frasco no prumo. */
export const RIPPLE_EVENTS: RippleEvent[] = [
  { at: 0.17, amp: 0.55 },
  { at: 0.28, amp: 0.4 },
  { at: 0.38, amp: 0.5 },
  { at: 0.62, amp: 0.55 },
  { at: 0.69, amp: 0.85 },
  { at: 0.77, amp: 0.6 },
  { at: 0.835, amp: 0.7 },
];
/** Vida de cada onda em unidades de t (a última termina antes de t = 1: repouso garantido). */
export const RIPPLE_LIFE_T = 0.16;

export const DROPLET_FIELD: DropletField = {
  rMin: 0.6,
  rMax: 1.02,
  yMin: 0.2,
  yMax: 1.75,
  keepOutHalfAngle: 0.75,
  ambientShare: 0.3,
};

export const DUST_VOLUME: ParticleVolume = { rMin: 0.7, rMax: 3.4, yMin: -0.1, yMax: 2.6 };
export const BUBBLE_VOLUME: ParticleVolume = { rMin: 0.46, rMax: 1.15, yMin: 0.0, yMax: 0.42 };

export interface VfxState {
  /** Abertura (tampa): faz surgir as gotas. */
  open: number;
  /** Dispersão: gotas e partículas se afastam e sobem. */
  disperse: number;
  /** Impulso dos respingos (abertura, saída e retorno). */
  surge: number;
  /** Giro suave das partículas (radianos), zero nas extremidades. */
  swirl: number;
  /** Agitação contínua causada pelo produto em movimento (0..1). */
  stir: number;
}

export interface VfxManual {
  lid: number;
  disperse: number;
  explode: number;
}

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smoother = (a: number, b: number, x: number) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
/** Pulso suave que sobe em [a, b] e desce em [c, d]. */
const pulse = (t: number, a: number, b: number, c: number, d: number) => smoother(a, b, t) * (1 - smoother(c, d, t));

export function createVfxState(): VfxState {
  return { open: 0, disperse: 0, surge: 0, swirl: 0, stir: 0 };
}

/** Estado dos efeitos para o progresso t e os pesos manuais. Escreve em `out` (sem alocação). */
export function vfxStateAt(t: number, m: VfxManual, out: VfxState): VfxState {
  const lid = pulse(t, T.lidOpen[0], T.lidOpen[1], T.lidClose[0], T.lidClose[1]);
  const disp = pulse(t, T.exitRise, 0.5, T.returnArc, T.tiltOut[1] - 0.04);
  out.open = Math.max(lid, m.lid, m.explode * 0.6);
  out.disperse = Math.max(disp, m.disperse);
  out.surge = Math.max(
    pulse(t, 0.04, 0.16, 0.18, 0.3),
    0.8 * pulse(t, 0.3, 0.42, 0.46, 0.58),
    0.7 * pulse(t, 0.62, 0.7, 0.74, 0.86),
    0.45 * m.lid,
    0.6 * m.disperse,
  );
  out.swirl = 0.55 * pulse(t, T.exitRise, 0.55, T.returnArc, 0.9) + 0.35 * m.disperse;
  out.stir = Math.max(0.55 * pulse(t, T.tiltIn[0], T.tiltIn[1], T.tiltOut[0], T.tiltOut[1]), 0.3 * m.explode);
  return out;
}
