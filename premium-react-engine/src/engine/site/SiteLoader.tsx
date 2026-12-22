"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { useProgress } from "@react-three/drei";
import { gsap } from "gsap";

interface SiteLoaderProps {
  /** A cena avisou que o primeiro quadro completo foi desenhado. */
  ready: boolean;
  /** Sem WebGL não há o que esperar: a cortina sai logo. */
  skip: boolean;
  brand: ReactNode;
  caption: string;
  reducedMotion: boolean;
  onDone?: () => void;
}

/**
 * Cortina de carregamento elegante: marca, linha de progresso real (drei useProgress, em pt-BR)
 * e saída em cortina. Nunca bloqueia por mais de 12 s (rede lenta): o site continua utilizável.
 */
export function SiteLoader({ ready, skip, brand, caption, reducedMotion, onDone }: SiteLoaderProps) {
  const { progress } = useProgress();
  const [gone, setGone] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const shown = Math.round(ready || skip ? 100 : Math.min(99, progress));

  useEffect(() => {
    const id = window.setTimeout(() => setTimedOut(true), 12000);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (gone || !(ready || skip || timedOut) || !root.current) return;
    const el = root.current;
    const tl = gsap.timeline({
      onComplete: () => {
        setGone(true);
        onDone?.();
      },
    });
    if (reducedMotion) tl.to(el, { opacity: 0, duration: 0.25 });
    else {
      tl.to(el.querySelectorAll("[data-loader-fade]"), { opacity: 0, y: -10, duration: 0.28, ease: "power2.in", stagger: 0.03 })
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.48, ease: "expo.inOut" }, "-=0.06");
    }
    return () => {
      tl.kill();
    };
  }, [ready, skip, timedOut, gone, reducedMotion, onDone]);

  if (gone) return null;
  return (
    <div
      ref={root}
      role="status"
      aria-live="polite"
      aria-label={`${caption} ${shown}%`}
      data-testid="site-loader"
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[var(--loader-bg)] text-[var(--loader-ink)]"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
    >
      <div data-loader-fade className="text-center">
        {brand}
      </div>
      <div data-loader-fade className="relative mt-8 h-px w-44 overflow-hidden">
        <div className="absolute inset-0 bg-current opacity-15" />
        <div className="relative h-full origin-left bg-current transition-transform duration-500" style={{ transform: `scaleX(${shown / 100})` }} />
      </div>
      <p data-loader-fade className="mt-4 text-[12px] uppercase tracking-[0.28em] opacity-70">
        {caption} · {shown.toLocaleString("pt-BR")}%
      </p>
    </div>
  );
}
