"use client";

import { useId, useState } from "react";
import { ArrowGlyph, MagneticButton } from "@/engine/site/MagneticButton";
import { FadeUp, RevealWords } from "@/engine/site/Reveal";
import { scrollToSection } from "@/engine/site/useStoryScroll";
import { H2, MOBILE_VEIL, SECTION_BASE, SectionHead, WRAP } from "./SectionsIntro";
import { Wordmark } from "./SiteChrome";
import { DUVIDAS, FINAL, FOOTER, NAV_LINKS } from "./siteContent";


function FaqItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <div className="border-t border-ink/15 last:border-b">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle} className="group flex w-full items-center justify-between gap-6 py-5 text-left">
          <span className="font-display text-[20px] leading-snug text-ink transition-colors duration-300 group-hover:text-rubi sm:text-[23px]">{q}</span>
          <span aria-hidden className="relative h-4 w-4 shrink-0 text-rubi">
            <span className="absolute left-0 top-1/2 h-px w-4 bg-current" />
            <span className={`absolute left-1/2 top-0 h-4 w-px bg-current transition-transform duration-500 ${open ? "scale-y-0" : "scale-y-100"}`} />
          </span>
        </button>
      </h3>
      <div id={id} role="region" className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <p className={`max-w-[520px] pb-6 font-body text-[15px] leading-relaxed text-ink-soft transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`}>{a}</p>
        </div>
      </div>
    </div>
  );
}

export function DuvidasSection({ rm }: { rm: boolean }) {
  const [open, setOpen] = useState(0);
  return (
    <section id="duvidas" aria-labelledby="titulo-duvidas" className={`${SECTION_BASE} min-h-[110svh]`}>
      <div className={`${WRAP} lg:grid lg:grid-cols-12`}>
        <div className={`lg:col-span-6 ${MOBILE_VEIL}`} data-clear>
          <SectionHead index={DUVIDAS.index} kicker={DUVIDAS.kicker} rm={rm} />
          <RevealWords id="titulo-duvidas" text={DUVIDAS.title} reducedMotion={rm} accent={DUVIDAS.accent} accentClass="italic text-rubi" className={H2} />
          <FadeUp reducedMotion={rm} delay={0.1} className="mt-8 max-w-[600px]">
            {DUVIDAS.items.map((it, i) => (
              <FaqItem key={it.q} q={it.q} a={it.a} open={open === i} onToggle={() => setOpen((o) => (o === i ? -1 : i))} />
            ))}
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

/**
 * Encerramento: frase no alto, frasco no centro diante da marca gigante e botões embaixo.
 * Ao chegar o rodapé, o frasco sobe junto com a seção (pose travada à rolagem): os botões nunca o cruzam.
 */
export function FinalSection({ rm }: { rm: boolean }) {
  return (
    <section id="final" aria-labelledby="titulo-final" className="relative z-20 flex min-h-[100svh] flex-col items-center justify-between pb-[11svh] pt-[12svh] text-center lg:pb-[12svh] lg:pt-[14svh]">
      <div className={`${WRAP} site-veil flex flex-col items-center max-lg:py-8`} data-clear>
        <RevealWords
          id="titulo-final"
          text={FINAL.line}
          reducedMotion={rm}
          accent={FINAL.accent}
          accentClass="italic text-rubi"
          className="max-w-[760px] font-display text-[clamp(32px,4.2vw,64px)] font-light leading-[1.04] tracking-[-0.03em] text-ink"
        />
      </div>
      <FadeUp reducedMotion={rm} delay={0.15} start="top bottom" className="relative z-20 flex flex-wrap justify-center gap-3 px-6">
        <MagneticButton reducedMotion={rm} onClick={() => scrollToSection("kits", rm)}>
          {FINAL.ctaBuy}
          <ArrowGlyph />
        </MagneticButton>
        <MagneticButton reducedMotion={rm} variant="ghost" className="!border-ink/40 bg-pearl" onClick={() => scrollToSection("inicio", rm)}>
          {FINAL.ctaTop}
        </MagneticButton>
      </FadeUp>
    </section>
  );
}

/** Rodapé autoral (REQ-ASS): fundo sólido, assinatura legível em computador e celular. */
export function SiteFooter({ rm }: { rm: boolean }) {
  return (
    <footer className="relative z-[2] bg-ink text-[#f4eefc]">
      <div aria-hidden className="site-footer-bridge pointer-events-none absolute inset-x-0 -top-[238px] h-[240px]" />
      <div className={`${WRAP} grid gap-10 py-14 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          <Wordmark />
          <p className="mt-5 max-w-[380px] font-body text-[14px] leading-relaxed text-[#d9cdee]" data-testid="aviso-rodape">{FOOTER.disclaimer}</p>
        </div>
        <nav aria-label="Rodapé" className="grid grid-cols-2 gap-x-8 gap-y-3 lg:col-span-4 lg:col-start-7">
          {NAV_LINKS.map((l) => (
            <a key={l.id} href={`#${l.id}`} onClick={(e) => (e.preventDefault(), scrollToSection(l.id, rm))} className="w-fit font-body text-[14px] text-[#e9e1f7] underline-offset-4 transition-colors hover:text-white hover:underline">
              {l.label}
            </a>
          ))}
        </nav>
      </div>
      <div className={`${WRAP} flex flex-col gap-2 border-t border-white/15 py-6 sm:flex-row sm:items-center sm:justify-between`}>
        <p className="font-body text-[13px] text-[#d9cdee]">{FOOTER.rights}</p>
        <p className="font-body text-[14px] font-medium text-[#f7f2ff]" data-testid="assinatura">
          {/* Preparado para link futuro ao portfólio de Samuel Tarif. */}
          {FOOTER.signature}
        </p>
      </div>
    </footer>
  );
}
