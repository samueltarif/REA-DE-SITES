import type { EffectiveQualityTier } from "@/engine/qualityController";

/**
 * Níveis de qualidade dos efeitos (VFX). Os buffers são alocados UMA vez com os máximos abaixo;
 * trocar de nível só muda quantos itens são desenhados (sem recompilar nem realocar).
 */
export interface VfxProfile {
  tier: EffectiveQualityTier;
  /** Gotas instanciadas ao redor do produto. */
  droplets: number;
  /** Partículas de luz em suspensão (profundidade e paralaxe). */
  dust: number;
  /** Microbolhas subindo junto à superfície da água. */
  bubbles: number;
  /** Intensidade do relevo das ondulações no sombreamento (reflexo e refração). */
  normalGain: number;
  /** Brilho das cáusticas sobre a água. */
  caustics: number;
}

export const VFX_MAX = { droplets: 64, dust: 320, bubbles: 96 } as const;

export const VFX_PROFILES: Record<EffectiveQualityTier, VfxProfile> = {
  economic: { tier: "economic", droplets: 18, dust: 80, bubbles: 24, normalGain: 1.1, caustics: 0.0 },
  high: { tier: "high", droplets: 40, dust: 200, bubbles: 60, normalGain: 1.45, caustics: 0.6 },
  ultra: { tier: "ultra", droplets: 64, dust: 320, bubbles: 96, normalGain: 1.6, caustics: 1.0 },
};

/** Celular: menos itens no mesmo nível (tela menor, GPU limitada e bateria). */
export function resolveVfxProfile(tier: EffectiveQualityTier, compactDevice: boolean): VfxProfile {
  const base = VFX_PROFILES[tier];
  if (!compactDevice) return base;
  const k = 0.6;
  return {
    ...base,
    droplets: Math.round(base.droplets * k),
    dust: Math.round(base.dust * k),
    bubbles: Math.round(base.bubbles * k),
    caustics: base.caustics * 0.7,
  };
}
