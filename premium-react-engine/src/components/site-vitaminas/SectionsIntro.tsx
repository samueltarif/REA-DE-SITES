"use client";

import { ArrowGlyph, MagneticButton } from "@/engine/site/MagneticButton";
import { FadeUp, RevealWords } from "@/engine/site/Reveal";
import { scrollToSection } from "@/engine/site/useStoryScroll";
import { HERO, RITUAL, SABOR } from "./siteContent";

export const WRAP = "mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-16";
export const H2 = "font-display text-[clamp(36px,4.6vw,76px)] font-light leading-[1.02] tracking-[-0.03em] text-ink";

export function SectionHead({ index, kicker, rm }: { index: string; kicker: string; rm: boolean }) {
  return (
    <FadeUp reducedMotion={rm} className="mb-5 flex items-center gap-4 font-body text-[12px] font-semibold uppercase tracking-[0.28em] text-ink-soft">
      <span className="text-rubi">{index}</span>
      <span className="h-px w-10 bg-current opacity-40" />
      <span>{kicker}</span>
    </FadeUp>
  );
}

/**
 * Véu do celular: névoa progressiva sem bordas no topo nem na base. O texto fica nítido em z-index
 * superior enquanto o desfoque localizado dissolve gradualmente o frasco e as frutas atrás dele.
 */
export const MOBILE_VEIL = "site-veil max-lg:-mx-6 max-lg:px-6 max-lg:pt-[96px] max-lg:pb-[10svh]";

/** Seções com texto embaixo no celular e ao lado no computador. */
export const SECTION_BASE = "relative flex items-end lg:items-center";

export function HeroSection({ rm, started }: { rm: boolean; started: boolean }) {
  const h1 = "font-display text-[clamp(40px,6.1vw,104px)] font-light leading-[0.98] tracking-[-0.035em]";
  return (
    <section id="inicio" aria-labelledby="titulo-inicio" className={`${SECTION_BASE} min-h-[100svh]`}>
      <div className={WRAP}>
        <div className={`max-w-[600px] lg:max-w-[min(46vw,640px)] ${MOBILE_VEIL} max-lg:pb-[6svh]`} data-clear>
          <p className="mb-5 font-body text-[11px] font-semibold uppercase tracking-[0.3em] text-ink-soft sm:text-[12px]">{HERO.eyebrow}</p>
          {started ? (
            <RevealWords as="h1" id="titulo-inicio" immediate delay={0.35} reducedMotion={rm} text={HERO.title} accent={HERO.accent} accentClass="italic text-rubi" className={`${h1} text-ink`} />
          ) : (
            <h1 id="titulo-inicio" className={`${h1} text-transparent`}>
              {HERO.title}
            </h1>
          )}
          <p className="mt-5 max-w-[440px] font-body text-[15px] leading-relaxed text-ink-soft sm:text-[17px]">{HERO.body}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3 lg:mt-9">
            <MagneticButton reducedMotion={rm} onClick={() => scrollToSection("sabor", rm)}>
              {HERO.ctaPrimary}
              <ArrowGlyph down />
            </MagneticButton>
            <MagneticButton reducedMotion={rm} variant="ghost" onClick={() => scrollToSection("kits", rm)}>
              {HERO.ctaSecondary}
            </MagneticButton>
          </div>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-ink-soft lg:flex">
        <span className="font-body text-[11px] uppercase tracking-[0.3em]">{HERO.scrollHint}</span>
        <span className="relative h-12 w-px overflow-hidden">
          <span className="absolute inset-x-0 top-0 h-full bg-current opacity-25" />
          <span className="site-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-rubi" />
        </span>
      </div>
    </section>
  );
}

export function SaborSection({ rm }: { rm: boolean }) {
  return (
    <section id="sabor" aria-labelledby="titulo-sabor" className={`${SECTION_BASE} min-h-[105svh]`}>
      <div className={`${WRAP} lg:grid lg:grid-cols-12`}>
        <div className={`lg:col-span-5 lg:col-start-8 xl:pr-20 ${MOBILE_VEIL}`} data-clear>
          <SectionHead index={SABOR.index} kicker={SABOR.kicker} rm={rm} />
          <RevealWords id="titulo-sabor" text={SABOR.title} reducedMotion={rm} accent={SABOR.accent} accentClass="italic text-rubi" className={H2} />
          <FadeUp reducedMotion={rm} delay={0.1}>
            <p className="mt-6 max-w-[480px] font-body text-[16px] leading-relaxed text-ink-soft">{SABOR.body}</p>
          </FadeUp>
          <dl className="mt-8 max-w-[480px] lg:mt-10">
            {SABOR.details.map((d, i) => (
              <FadeUp key={d.label} reducedMotion={rm} delay={0.12 + i * 0.08} className="group flex items-baseline justify-between gap-6 border-t border-ink/15 py-4">
                <dt className="font-body text-[12px] font-semibold uppercase tracking-[0.24em] text-ink-soft">{d.label}</dt>
                <dd className="text-right font-display text-[19px] italic text-ink transition-transform duration-500 group-hover:-translate-x-1">{d.value}</dd>
              </FadeUp>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/** Ritual: seção longa com conteúdo fixo; as legendas acompanham a abertura do frasco. */
export function RitualSection({ rm, step }: { rm: boolean; step: number }) {
  return (
    <section id="ritual" aria-labelledby="titulo-ritual" className="relative h-[300svh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-between pb-[5svh] pt-[84px] lg:pb-[6svh] lg:pt-[120px]">
        {/* Véus de leitura do celular: dissipação progressiva sem recortes horizontais. */}
        <span aria-hidden className="site-veil-ritual-top pointer-events-none absolute inset-x-0 top-0 h-[34svh] lg:hidden" />
        <span aria-hidden className="site-veil-ritual-bottom pointer-events-none absolute inset-x-0 bottom-0 h-[34svh] lg:hidden" />
        <div className={`${WRAP} relative`}>
          <SectionHead index={RITUAL.index} kicker={RITUAL.kicker} rm={rm} />
          <h2 id="titulo-ritual" className="max-w-[560px] font-display text-[clamp(34px,4.2vw,68px)] font-light leading-[1.02] tracking-[-0.03em] text-ink">
            {RITUAL.title} <span className="italic text-rubi">{RITUAL.titleAccent}</span>
          </h2>
        </div>
        <div className={`${WRAP} relative`}>
          <div className="relative max-w-[420px] pl-6">
            <span aria-hidden className="absolute bottom-0 left-0 h-full w-px bg-ink/15" />
            <span aria-hidden className="absolute bottom-0 left-0 h-full w-px origin-top bg-rubi" style={{ transform: "scaleY(var(--ritual, 0))" }} />
            <ol className="flex flex-col gap-2.5 lg:gap-3" aria-live="polite">
              {RITUAL.steps.map((s, i) => (
                <li
                  key={s.label}
                  className={`font-body text-[15px] leading-snug transition-all duration-700 sm:text-[17px] ${
                    i === step ? "translate-x-0 text-ink opacity-100" : i < step ? "text-ink-soft opacity-55" : "translate-x-2 text-ink-soft opacity-30"
                  }`}
                >
                  {s.label}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
