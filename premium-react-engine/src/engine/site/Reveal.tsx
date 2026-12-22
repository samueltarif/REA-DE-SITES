"use client";

import { createElement, ElementType, Fragment, ReactNode, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface RevealWordsProps {
  text: string;
  as?: ElementType;
  className?: string;
  /** Palavras (índices) destacadas com a classe `accentClass`. */
  accent?: number[];
  accentClass?: string;
  delay?: number;
  reducedMotion: boolean;
  /** Anima ao carregar em vez de ao entrar na tela (título principal). */
  immediate?: boolean;
  id?: string;
}

/**
 * Título revelado palavra por palavra (máscara + subida). Reversível: ao voltar a rolagem para
 * cima o texto recolhe. O texto completo permanece no DOM para leitores de tela e SEO.
 */
export function RevealWords({ text, as = "h2", className, accent = [], accentClass = "", delay = 0, reducedMotion, immediate, id }: RevealWordsProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = el.querySelectorAll<HTMLElement>("[data-w]");
    const from = reducedMotion ? { opacity: 0 } : { yPercent: 115, rotate: 4, opacity: 0 };
    const to = reducedMotion
      ? { opacity: 1, duration: 0.4, delay }
      : { yPercent: 0, rotate: 0, opacity: 1, duration: 1.05, ease: "expo.out", stagger: 0.06, delay };
    const tween = gsap.fromTo(words, from, {
      ...to,
      scrollTrigger: immediate ? undefined : { trigger: el, start: "top 88%", toggleActions: "play none none reverse" },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [text, reducedMotion, delay, immediate]);

  const parts = text.split(" ");
  return createElement(
    as,
    { ref, id, className, "aria-label": text },
    parts.map((w, i) => (
      <Fragment key={i}>
        <span aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <span data-w className={`inline-block will-change-transform ${accent.includes(i) ? accentClass : ""}`}>
            {w}
          </span>
        </span>
        {i < parts.length - 1 ? " " : null}
      </Fragment>
    )),
  );
}

interface FadeUpProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  reducedMotion: boolean;
  as?: ElementType;
  /** Início do gatilho (ScrollTrigger). Padrão "top 90%"; elementos no pé da tela usam "top bottom". */
  start?: string;
}

/** Bloco que surge com leve subida ao entrar na tela (reversível). */
export function FadeUp({ children, className, delay = 0, reducedMotion, as = "div", start = "top 90%" }: FadeUpProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const tween = gsap.fromTo(
      el,
      reducedMotion ? { opacity: 0 } : { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: reducedMotion ? 0.4 : 1.1,
        ease: "expo.out",
        delay,
        scrollTrigger: { trigger: el, start, toggleActions: "play none none reverse" },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [reducedMotion, delay, start]);
  return createElement(as, { ref, className }, children);
}
