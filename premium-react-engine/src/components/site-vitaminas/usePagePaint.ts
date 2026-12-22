"use client";

import { Dispatch, MutableRefObject, RefObject, SetStateAction, useCallback, useEffect, useRef } from "react";
import * as THREE from "three";
import { sampleColor, StoryPose } from "@/engine/site/scrollStory";
import type { StoryScrollState } from "@/engine/site/useStoryScroll";
import { RITUAL } from "./siteContent";
import { BG_STOPS, ritualStepAt } from "./siteStory";

/**
 * Pinta a página a partir da cena (fundo, brilho, progresso do ritual e legenda ativa), escrevendo no
 * DOM só quando algo muda. Sem WebGL, um laço leve mantém as cores acompanhando a rolagem.
 */
export function usePagePaint(
  root: RefObject<HTMLDivElement>,
  setStep: Dispatch<SetStateAction<number>>,
  webgl: boolean,
  storyRef: MutableRefObject<StoryScrollState>,
) {
  const last = useRef({ bg: -1, glow: -1, s: -1, gx: -1, gy: -1, r: -1, step: -2 });
  const paint = useCallback((bg: THREE.Color, glow: THREE.Color, s: number, pose: Pick<StoryPose, "shiftX" | "shiftY" | "t">) => {
    const el = root.current;
    if (!el) return;
    const l = last.current;
    const bgHex = bg.getHex();
    if (bgHex !== l.bg) {
      l.bg = bgHex;
      el.style.setProperty("--bg", `#${bg.getHexString()}`);
      document.body.style.background = `#${bg.getHexString()}`;
    }
    const glowHex = glow.getHex();
    if (glowHex !== l.glow) {
      l.glow = glowHex;
      el.style.setProperty("--glow", `#${glow.getHexString()}`);
    }
    const sq = Math.round(s * 400) / 400;
    if (sq !== l.s) {
      l.s = sq;
      el.style.setProperty("--s", String(sq));
    }
    const gx = Math.round((50 + pose.shiftX * 100) * 10) / 10;
    const gy = Math.round((48 - pose.shiftY * 100) * 10) / 10;
    if (gx !== l.gx || gy !== l.gy) {
      l.gx = gx;
      l.gy = gy;
      el.style.setProperty("--gx", `${gx}%`);
      el.style.setProperty("--gy", `${gy}%`);
    }
    const r = Math.round(Math.min(1, pose.t / 0.53) * 200) / 200;
    if (r !== l.r) {
      l.r = r;
      el.style.setProperty("--ritual", String(r));
    }
    const st = ritualStepAt(pose.t, RITUAL.steps);
    if (st !== l.step) {
      l.step = st;
      setStep(st);
    }
  }, [root, setStep]);

  // Sem WebGL: as cores da página continuam acompanhando a rolagem.
  useEffect(() => {
    if (webgl) return;
    const bg = new THREE.Color();
    let id = 0;
    const loop = () => {
      const s = storyRef.current.s;
      sampleColor(BG_STOPS, s, bg);
      paint(bg, bg, s, { shiftX: 0, shiftY: 0, t: 0 });
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [webgl, paint, storyRef]);

  return paint;
}
