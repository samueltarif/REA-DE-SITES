"use client";

import { ButtonHTMLAttributes, ReactNode, useEffect, useRef } from "react";
import { gsap } from "gsap";

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "solid" | "ghost";
  reducedMotion?: boolean;
  /** Força do “ímã” em px. */
  strength?: number;
}

/**
 * Botão com microinteração magnética (acompanha o ponteiro) e preenchimento que varre o fundo.
 * As cores vêm de variáveis CSS do site (--btn-ink, --btn-fill, --btn-text), então o componente é
 * reutilizável em qualquer identidade visual.
 */
export function MagneticButton({ children, variant = "solid", reducedMotion, strength = 14, className = "", ...rest }: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const inner = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const label = inner.current;
    if (!el || !label || reducedMotion || !window.matchMedia("(hover: hover)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
    const lxTo = gsap.quickTo(label, "x", { duration: 0.6, ease: "power3.out" });
    const lyTo = gsap.quickTo(label, "y", { duration: 0.6, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      xTo(dx * strength);
      yTo(dy * strength * 0.6);
      lxTo(dx * strength * 0.35);
      lyTo(dy * strength * 0.25);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
      lxTo(0);
      lyTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      gsap.killTweensOf([el, label]);
    };
  }, [reducedMotion, strength]);

  const base =
    "group relative isolate inline-flex min-h-[48px] items-center justify-center overflow-hidden rounded-full px-7 text-[15px] font-semibold tracking-[0.01em] outline-none transition-colors duration-500 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--btn-fill)]";
  const look =
    variant === "solid"
      ? "bg-[var(--btn-ink)] text-[var(--btn-text)] hover:text-[var(--btn-text-hover)]"
      : "border border-[var(--btn-ink)]/25 text-[var(--btn-ink)] hover:text-[var(--btn-text-hover)]";

  return (
    <button ref={ref} className={`${base} ${look} ${className}`} {...rest}>
      <span
        aria-hidden
        className="absolute inset-0 -z-10 origin-bottom scale-y-0 rounded-full bg-[var(--btn-fill)] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-y-100"
      />
      <span ref={inner} className="inline-flex items-center gap-2">
        {children}
      </span>
    </button>
  );
}

/** Seta que desliza na passagem do ponteiro (use dentro de um elemento com `group`). */
export function ArrowGlyph({ down }: { down?: boolean }) {
  return (
    <span aria-hidden className="relative inline-flex h-4 w-4 overflow-hidden">
      <svg viewBox="0 0 16 16" className={`absolute inset-0 h-4 w-4 transition-transform duration-500 ${down ? "rotate-90 group-hover:translate-y-4" : "group-hover:translate-x-4"}`}>
        <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg viewBox="0 0 16 16" className={`absolute inset-0 h-4 w-4 transition-transform duration-500 ${down ? "rotate-90 -translate-y-4 group-hover:translate-y-0" : "-translate-x-4 group-hover:translate-x-0"}`}>
        <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
