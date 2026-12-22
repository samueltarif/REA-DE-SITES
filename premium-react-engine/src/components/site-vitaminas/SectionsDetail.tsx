"use client";

import { FadeUp, RevealWords } from "@/engine/site/Reveal";
import { H2, MOBILE_VEIL, SECTION_BASE, SectionHead, WRAP } from "./SectionsIntro";
import { EXPERIENCIA, GOMAS, INGREDIENTES } from "./siteContent";

export function IngredientesSection({ rm }: { rm: boolean }) {
  return (
    <section id="ingredientes" aria-labelledby="titulo-ingredientes" className={`${SECTION_BASE} min-h-[115svh]`}>
      <div className={`${WRAP} lg:grid lg:grid-cols-12`}>
        <div className={`lg:col-span-5 ${MOBILE_VEIL}`} data-clear>
          <SectionHead index={INGREDIENTES.index} kicker={INGREDIENTES.kicker} rm={rm} />
          <RevealWords id="titulo-ingredientes" text={INGREDIENTES.title} reducedMotion={rm} accent={INGREDIENTES.accent} accentClass="italic text-rubi" className={H2} />
          <ul className="mt-8 max-w-[500px] lg:mt-10">
            {INGREDIENTES.items.map((it, i) => (
              <FadeUp as="li" key={it.name} reducedMotion={rm} delay={0.05 + i * 0.08} className="group relative border-t border-ink/15 py-4 lg:py-5">
                <span aria-hidden className="absolute left-0 top-0 h-px w-full origin-left scale-x-0 bg-rubi transition-transform duration-700 group-hover:scale-x-100" />
                <div className="flex items-baseline gap-5">
                  <span className="font-body text-[11px] font-semibold tracking-[0.2em] text-rubi">0{i + 1}</span>
                  <div>
                    <p className="font-display text-[22px] leading-tight text-ink transition-transform duration-500 group-hover:translate-x-1 lg:text-[23px]">{it.name}</p>
                    <p className="mt-1 font-body text-[14px] leading-relaxed text-ink-soft">{it.note}</p>
                  </div>
                </div>
              </FadeUp>
            ))}
          </ul>
          <FadeUp reducedMotion={rm} delay={0.3}>
            <p className="mt-5 max-w-[500px] font-body text-[12px] leading-relaxed text-ink-soft">{INGREDIENTES.disclaimer}</p>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

export function ExperienciaSection({ rm }: { rm: boolean }) {
  return (
    <section id="experiencia" aria-labelledby="titulo-experiencia" className={`${SECTION_BASE} min-h-[110svh]`}>
      <div className={`${WRAP} lg:grid lg:grid-cols-12`}>
        <div className={`lg:col-span-5 lg:col-start-8 xl:pr-20 ${MOBILE_VEIL}`} data-clear>
          <SectionHead index={EXPERIENCIA.index} kicker={EXPERIENCIA.kicker} rm={rm} />
          <RevealWords id="titulo-experiencia" text={EXPERIENCIA.title} reducedMotion={rm} accent={EXPERIENCIA.accent} accentClass="italic text-rubi" className={H2} />
          <FadeUp reducedMotion={rm} delay={0.1}>
            <p className="mt-6 max-w-[470px] font-body text-[16px] leading-relaxed text-ink-soft">{EXPERIENCIA.body}</p>
          </FadeUp>
          <FadeUp reducedMotion={rm} delay={0.2} className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 lg:mt-10">
            {EXPERIENCIA.words.map((w, i) => (
              <span key={w} className="flex items-center gap-5">
                <span className="cursor-default font-display text-[24px] italic text-ink transition-colors duration-500 hover:text-rubi lg:text-[26px]">{w}</span>
                {i < EXPERIENCIA.words.length - 1 && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-rubi/60" />}
              </span>
            ))}
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

export function GomasSection({ rm }: { rm: boolean }) {
  return (
    <section id="gomas" aria-labelledby="titulo-gomas" className={`${SECTION_BASE} min-h-[115svh]`}>
      <div className={`${WRAP} lg:grid lg:grid-cols-12`}>
        <div className={`lg:col-span-5 ${MOBILE_VEIL}`} data-clear>
          <SectionHead index={GOMAS.index} kicker={GOMAS.kicker} rm={rm} />
          <RevealWords id="titulo-gomas" text={GOMAS.title} reducedMotion={rm} accent={GOMAS.accent} accentClass="italic text-rubi" className={H2} />
          <FadeUp reducedMotion={rm} delay={0.1}>
            <p className="mt-6 max-w-[470px] font-body text-[16px] leading-relaxed text-ink-soft">{GOMAS.body}</p>
          </FadeUp>
          <div className="mt-8 grid max-w-[520px] grid-cols-3 gap-5 lg:mt-10 lg:gap-6">
            {GOMAS.specs.map((sp, i) => (
              <FadeUp key={sp.label} reducedMotion={rm} delay={0.15 + i * 0.08} className="border-t border-ink/15 pt-4">
                <p className="font-display text-[clamp(38px,4vw,60px)] font-light leading-none tracking-[-0.03em] text-rubi">{sp.value}</p>
                <p className="mt-2 font-body text-[13px] font-semibold leading-snug text-ink">{sp.label}</p>
                <p className="mt-1 font-body text-[12px] leading-snug text-ink-soft">{sp.note}</p>
              </FadeUp>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
