"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { scrollToSection } from "@/engine/site/useStoryScroll";
import { BRAND, HERO, NAV_LINKS, RAIL_LABELS, SECTION_IDS, SectionId } from "./siteContent";

interface ChromeProps {
  active: number;
  hidden: boolean;
  scrolled: boolean;
  reducedMotion: boolean;
}

export function Wordmark({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span className="flex flex-col leading-none">
      <span className={`font-display italic tracking-[-0.02em] ${size === "lg" ? "text-5xl" : "text-[26px]"}`}>{BRAND.name}</span>
      <span className={`mt-1 font-body font-semibold uppercase tracking-[0.3em] ${size === "lg" ? "text-[11px]" : "text-[9px]"} opacity-70`}>
        {BRAND.category}
      </span>
    </span>
  );
}

/** Cabeçalho minimalista: some ao descer, volta ao subir; menu em tela cheia no celular. */
export function SiteHeader({ active, hidden, scrolled, reducedMotion }: ChromeProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const go = (id: SectionId) => {
    setOpen(false);
    scrollToSection(id, reducedMotion);
  };

  useEffect(() => {
    const el = menuRef.current;
    if (!el || !open) return;
    const items = el.querySelectorAll("[data-menu-item]");
    const tw = gsap.fromTo(items, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: reducedMotion ? 0.2 : 0.8, ease: "expo.out", stagger: 0.05 });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      tw.kill();
      window.removeEventListener("keydown", onKey);
    };
  }, [open, reducedMotion]);

  const activeId = SECTION_IDS[active];
  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] ${hidden && !open ? "-translate-y-full" : "translate-y-0"}`}
      >
        <div
          className={`mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-5 text-ink transition-colors duration-500 sm:h-[76px] sm:px-10 ${
            scrolled ? "bg-[#fcfbfd]/55 backdrop-blur-md" : ""
          }`}
        >
          <a href="#inicio" onClick={(e) => (e.preventDefault(), go("inicio"))} aria-label={`${BRAND.name} — ${BRAND.category}, voltar ao início`}>
            <Wordmark />
          </a>
          <nav aria-label="Seções" className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={(e) => (e.preventDefault(), go(l.id))}
                aria-current={activeId === l.id ? "true" : undefined}
                className="group relative py-2 font-body text-[14px] font-medium"
              >
                {l.label}
                <span
                  className={`absolute -bottom-0.5 left-0 h-px w-full origin-left bg-current transition-transform duration-500 ${
                    activeId === l.id ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <a
              href="#kits"
              onClick={(e) => (e.preventDefault(), go("kits"))}
              className="hidden rounded-full bg-ink px-5 py-2.5 font-body text-[13px] font-semibold text-white transition-colors duration-300 hover:bg-rubi sm:inline-flex"
            >
              {HERO.ctaSecondary}
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="menu-celular"
              className="relative flex h-11 w-11 items-center justify-center lg:hidden"
            >
              <span className="sr-only">{open ? "Fechar menu" : "Abrir menu"}</span>
              <span className={`absolute h-px w-6 bg-current transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-1"}`} />
              <span className={`absolute h-px w-6 bg-current transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-1"}`} />
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu-celular"
        ref={menuRef}
        hidden={!open}
        className={`fixed inset-0 z-40 flex-col ${open ? "flex" : "hidden"} justify-end bg-[#fcfbfd] px-6 pb-14 pt-24 text-ink lg:hidden`}
      >
        <nav aria-label="Menu" className="flex flex-col gap-1">
          {NAV_LINKS.map((l, i) => (
            <span key={l.id} className="overflow-hidden">
              <a
                data-menu-item
                href={`#${l.id}`}
                onClick={(e) => (e.preventDefault(), go(l.id))}
                className="flex items-baseline gap-4 py-1 font-display text-[42px] leading-[1.05] tracking-[-0.02em]"
              >
                <span className="font-body text-[12px] tracking-[0.2em] opacity-50">0{i + 1}</span>
                {l.label}
              </a>
            </span>
          ))}
        </nav>
      </div>
    </>
  );
}

/** Trilho lateral discreto (computador): pontos minimalistas e linha rubi sutil; some ao chegar no rodapé. */
export function ProgressRail({ active, reducedMotion }: { active: number; reducedMotion: boolean }) {
  const labels = RAIL_LABELS;
  return (
    <nav aria-label="Progresso da página" className="site-rail fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex">
      {SECTION_IDS.map((id, i) => (
        <a
          key={id}
          href={`#${id}`}
          onClick={(e) => (e.preventDefault(), scrollToSection(id, reducedMotion))}
          className="group flex items-center gap-2.5 py-0.5 text-ink"
          aria-label={labels[i]}
          aria-current={active === i ? "true" : undefined}
        >
          <span
            className={`font-body text-[10px] font-medium uppercase tracking-[0.22em] transition-all duration-500 ${
              active === i ? "translate-x-0 opacity-75 text-ink-soft" : "translate-x-1.5 opacity-0 group-hover:translate-x-0 group-hover:opacity-65"
            }`}
          >
            {labels[i]}
          </span>
          <span
            className={`rounded-full transition-all duration-500 ${
              active === i ? "h-[1.5px] w-5 bg-rubi/70" : "h-1 w-1 bg-ink/25 group-hover:h-px group-hover:w-2.5 group-hover:bg-ink/50"
            }`}
          />
        </a>
      ))}
    </nav>
  );
}
