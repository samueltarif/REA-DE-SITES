"use client";

import { MutableRefObject, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { storyPositionFromScroll } from "./scrollStory";

gsap.registerPlugin(ScrollTrigger);

/** Estado da rolagem compartilhado com a cena 3D (lido a cada quadro, sem re-renderizar React). */
export interface StoryScrollState {
  /** Posição de história alvo (seção i = [i, i + 1)). */
  s: number;
  /** Velocidade normalizada da rolagem (para efeitos secundários). */
  velocity: number;
  direction: 1 | -1;
}

export interface StoryScrollResult {
  storyRef: MutableRefObject<StoryScrollState>;
  /** Índice da seção ativa (para a navegação). */
  active: number;
  /** Cabeçalho recolhido ao descer a página. */
  headerHidden: boolean;
  /** A página saiu do topo. */
  scrolled: boolean;
}

/**
 * GSAP ScrollTrigger mede as seções (ids na ordem da narrativa) e converte a rolagem em s.
 * Recalcula em toda mudança de layout (refresh do ScrollTrigger) e é totalmente reversível.
 */
export function useStoryScroll(sectionIds: readonly string[]): StoryScrollResult {
  const storyRef = useRef<StoryScrollState>({ s: 0, velocity: 0, direction: 1 });
  const [active, setActive] = useState(0);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const tops: number[] = [];
    const heights: number[] = [];
    let lastActive = -1;
    let lastHidden = false;
    let lastScrolled = false;

    const measure = () => {
      tops.length = 0;
      heights.length = 0;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        tops.push(r.top + window.scrollY);
        heights.push(r.height);
      }
    };

    const update = (self: ScrollTrigger) => {
      const y = self.scroll();
      const s = storyPositionFromScroll(y, tops, heights);
      const st = storyRef.current;
      st.s = s;
      st.velocity = self.getVelocity() / 3000;
      st.direction = self.direction >= 0 ? 1 : -1;
      const idx = Math.min(sectionIds.length - 1, Math.floor(s + 0.25));
      if (idx !== lastActive) {
        lastActive = idx;
        setActive(idx);
      }
      const hidden = y > 160 && self.direction > 0;
      if (hidden !== lastHidden) {
        lastHidden = hidden;
        setHeaderHidden(hidden);
      }
      const sc = y > 24;
      if (sc !== lastScrolled) {
        lastScrolled = sc;
        setScrolled(sc);
      }
    };

    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onRefresh: (self) => {
        measure();
        update(self);
      },
      onUpdate: update,
    });
    measure();
    update(trigger);

    // Fontes e imagens mudam alturas depois da carga: remede sem esperar um resize.
    const ro = new ResizeObserver(() => ScrollTrigger.refresh());
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      trigger.kill();
    };
  }, [sectionIds]);

  return { storyRef, active, headerHidden, scrolled };
}

/** Rolagem suave até uma seção (respeita movimento reduzido). */
export function scrollToSection(id: string, reducedMotion: boolean): void {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
}
