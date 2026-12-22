"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { impulse } from "./productImpulse";

/** Último instante (ms) de atividade do visitante: rolagem, ponteiro, toque, teclado ou microinteração. */
export const activity = { last: 0 };
export const markActive = () => void (activity.last = performance.now());

/** Telemetria do governador (testes): quadros desenhados, modo e DPR atual. */
export interface GovernorProbe {
  idle: boolean;
  dpr: number;
  dprChanges: number;
}

interface FrameGovernorProps {
  /** Sem atividade por este tempo, a cena passa à cadência de repouso. */
  idleAfterMs?: number;
  /** Cadência de repouso (o balanço e a água continuam vivos, com metade do custo). */
  idleFps?: number;
  /** Limites do DPR adaptativo para este aparelho. */
  dprMin: number;
  dprMax: number;
  dprStart: number;
  paused: boolean;
}

/**
 * Governador de quadros (frameloop "demand"):
 * - em atividade desenha a cada quadro do monitor; parado, desenha na cadência de repouso;
 * - DPR adaptativo medido SÓ durante atividade (a cadência de repouso não conta como lentidão):
 *   reduz 0,25 quando a média passa de 22 ms e volta a subir após 6 s folgados, sem oscilar.
 * Nada é reduzido além de `dprMin`; materiais, sombras e efeitos não mudam.
 */
export function FrameGovernor({ idleAfterMs = 2600, idleFps = 30, dprMin, dprMax, dprStart, paused }: FrameGovernorProps) {
  const invalidate = useThree((s) => s.invalidate);
  const setDpr = useThree((s) => s.setDpr);
  const dpr = useRef(dprStart);
  const ema = useRef(16.7);
  const acc = useRef({ t: 0, good: 0, lastChange: 0, downs: 0 });
  const probe = useRef<GovernorProbe>({ idle: false, dpr: dprStart, dprChanges: 0 });

  useEffect(() => {
    setDpr(dprStart);
    dpr.current = dprStart;
    (window as unknown as { __frameGovernor?: GovernorProbe }).__frameGovernor = probe.current;
  }, [dprStart, setDpr]);

  useEffect(() => {
    if (paused) return;
    markActive();
    const on = () => markActive();
    const evs = ["scroll", "pointermove", "pointerdown", "touchmove", "keydown", "resize", "wheel"] as const;
    evs.forEach((e) => window.addEventListener(e, on, { passive: true }));
    let id = 0;
    let lastDraw = 0;
    const loop = (now: number) => {
      const idle = now - Math.max(activity.last, impulse.at) > idleAfterMs;
      probe.current.idle = idle;
      if (!idle || now - lastDraw >= 1000 / idleFps - 4) {
        invalidate();
        lastDraw = now;
      }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(id);
      evs.forEach((e) => window.removeEventListener(e, on));
    };
  }, [paused, idleAfterMs, idleFps, invalidate]);

  useFrame((_, delta) => {
    if (probe.current.idle || delta > 0.25) return;
    const ms = delta * 1000;
    ema.current += (ms - ema.current) * 0.08;
    const a = acc.current;
    a.t += delta;
    if (a.t < 2) return;
    a.t = 0;
    const now = performance.now();
    if (ema.current > 22 && dpr.current > dprMin + 1e-3 && now - a.lastChange > 1500) {
      dpr.current = Math.max(dprMin, +(dpr.current - 0.25).toFixed(2));
      a.lastChange = now;
      a.good = 0;
      a.downs++;
      apply();
    } else if (ema.current < 17.6 && dpr.current < dprMax - 1e-3 && a.downs < 3) {
      a.good += 1;
      if (a.good >= 3) {
        dpr.current = Math.min(dprMax, +(dpr.current + 0.25).toFixed(2));
        a.lastChange = now;
        a.good = 0;
        apply();
      }
    } else a.good = 0;
  });

  function apply() {
    setDpr(dpr.current);
    probe.current.dpr = dpr.current;
    probe.current.dprChanges++;
  }
  return null;
}

/** Limites de DPR por aparelho: celulares começam em 1,5 (telas densas), computadores no DPR nativo até 2. */
export function dprBudget(isPhone: boolean, tier: "economic" | "high" | "ultra"): { min: number; max: number; start: number } {
  const native = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  const cap = tier === "economic" ? 1 : isPhone ? 2 : tier === "ultra" ? 2 : 1.75;
  const max = Math.max(1, Math.min(native, cap));
  const start = Math.min(max, isPhone ? 1.5 : max);
  return { min: Math.min(1, max), max, start };
}
