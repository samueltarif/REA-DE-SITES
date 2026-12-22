"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { MagneticButton } from "@/engine/site/MagneticButton";
import { kickProduct } from "@/engine/site/productImpulse";
import { FadeUp, RevealWords } from "@/engine/site/Reveal";
import { H2, MOBILE_VEIL, SECTION_BASE, SectionHead, WRAP } from "./SectionsIntro";
import { formatBRL, KITS } from "./siteContent";

/** Número que desliza até o novo valor (microinteração do total e da contagem de gomas). */
function Rolling({ value, format, rm, testId }: { value: number; format: (v: number) => string; rm: boolean; testId?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const cur = useRef({ v: value });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const tw = gsap.to(cur.current, {
      v: value,
      duration: rm ? 0 : 0.7,
      ease: "expo.out",
      onUpdate: () => void (el.textContent = format(cur.current.v)),
      onComplete: () => void (el.textContent = format(value)),
    });
    return () => void tw.kill();
  }, [value, format, rm]);
  return (
    <span ref={ref} data-testid={testId} data-value={format(value)}>
      {format(value)}
    </span>
  );
}

const fmtGummies = (v: number) => KITS.gummiesLabel(Math.round(v / 60));

/** Seção comercial DEMONSTRATIVA: escolha, quantidade e total em BRL; nada é enviado. */
export function KitsSection({ rm }: { rm: boolean }) {
  const [offerId, setOfferId] = useState(KITS.offers[1].id);
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState(false);
  const offer = KITS.offers.find((o) => o.id === offerId) ?? KITS.offers[0];
  const total = offer.price * qty;

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(false), 4200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const choose = (id: string) => {
    setOfferId(id);
    const o = KITS.offers.find((x) => x.id === id);
    kickProduct({ spin: o && o.jars > 1 ? 9 : 5, hop: 1.1, wobble: 0.8 });
  };
  const changeQty = (d: number) => {
    setQty((q) => Math.min(9, Math.max(1, q + d)));
    kickProduct({ spin: d * 3.2, hop: 0.55, wobble: 0.45 });
  };

  return (
    <section id="kits" aria-labelledby="titulo-kits" className={`${SECTION_BASE} min-h-[110svh]`}>
      <div className={`${WRAP} lg:grid lg:grid-cols-12`}>
        <div className={`lg:col-span-5 lg:col-start-8 xl:pr-20 ${MOBILE_VEIL}`} data-clear>
          <SectionHead index={KITS.index} kicker={KITS.kicker} rm={rm} />
          <RevealWords id="titulo-kits" text={KITS.title} reducedMotion={rm} accent={KITS.accent} accentClass="italic text-rubi" className={H2} />
          <FadeUp reducedMotion={rm} delay={0.1}>
            <p className="mt-5 max-w-[470px] font-body text-[15px] leading-relaxed text-ink-soft">{KITS.body}</p>
          </FadeUp>

          <FadeUp reducedMotion={rm} delay={0.15} className="mt-7 max-w-[500px]">
            <fieldset>
              <legend className="sr-only">Escolha o kit</legend>
              {KITS.offers.map((o) => {
                const on = o.id === offerId;
                return (
                  <label key={o.id} className="group relative flex cursor-pointer items-center gap-4 border-t border-ink/15 py-4 last:border-b">
                    <span aria-hidden className={`absolute inset-y-0 -left-3 w-0.5 origin-center bg-rubi transition-transform duration-500 ${on ? "scale-y-100" : "scale-y-0"}`} />
                    <input type="radio" name="kit" value={o.id} checked={on} onChange={() => choose(o.id)} className="peer sr-only" />
                    <span aria-hidden className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 peer-focus-visible:ring-2 peer-focus-visible:ring-rubi ${on ? "border-rubi" : "border-ink/40 group-hover:border-ink/70"}`}>
                      <span className={`h-2.5 w-2.5 rounded-full bg-rubi transition-transform duration-300 ${on ? "scale-100" : "scale-0"}`} />
                    </span>
                    <span className="flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className={`font-display text-[21px] leading-tight text-ink transition-transform duration-500 ${on ? "translate-x-1" : ""}`}>{o.title}</span>
                        {o.badge && <span className="rounded-full bg-rubi px-2.5 py-0.5 font-body text-[11px] font-semibold text-white">{o.badge}</span>}
                      </span>
                      <span className="mt-0.5 block font-body text-[13px] text-ink-soft">{o.detail}</span>
                    </span>
                    <span className={`font-display text-[20px] tabular-nums transition-colors duration-300 ${on ? "text-rubi" : "text-ink"}`}>
                      {formatBRL(o.price)}
                      <span className="font-body text-[12px] text-ink-soft">{o.unit}</span>
                    </span>
                  </label>
                );
              })}
            </fieldset>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-5">
              <div className="flex items-center gap-3">
                <span className="font-body text-[12px] font-semibold uppercase tracking-[0.22em] text-ink-soft" id="rotulo-qtd">{KITS.quantityLabel}</span>
                <div className="flex items-center rounded-full border border-ink/30" role="group" aria-labelledby="rotulo-qtd">
                  <button type="button" onClick={() => changeQty(-1)} className="flex h-11 w-11 items-center justify-center text-[18px] text-ink transition-colors hover:text-rubi" aria-label="Diminuir quantidade">−</button>
                  <output aria-live="polite" className="w-6 text-center font-body text-[15px] font-semibold tabular-nums text-ink">{qty}</output>
                  <button type="button" onClick={() => changeQty(1)} className="flex h-11 w-11 items-center justify-center text-[18px] text-ink transition-colors hover:text-rubi" aria-label="Aumentar quantidade">+</button>
                </div>
              </div>
              <div className="text-right">
                <p className="font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-soft">{KITS.totalLabel}</p>
                <p className="font-display text-[30px] leading-tight tabular-nums text-ink">
                  <Rolling value={total} format={formatBRL} rm={rm} testId="total-demonstrativo" />
                </p>
              </div>
            </div>
            <p className="mt-2 text-right font-body text-[13px] text-rubi" aria-live="polite">
              <Rolling value={offer.jars * qty * 60} format={fmtGummies} rm={rm} />
            </p>

            <div className="mt-5 flex flex-col gap-3">
              <MagneticButton reducedMotion={rm} onClick={() => (setToast(true), kickProduct({ spin: 7, hop: 1.4, wobble: 1 }))} className="w-full" strength={8}>
                {KITS.cta}
              </MagneticButton>
              <p className="font-body text-[12px] text-ink-soft" data-testid="aviso-demonstrativo">{KITS.note}</p>
            </div>
          </FadeUp>
        </div>
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 z-[60] w-[min(92vw,460px)] -translate-x-1/2 rounded-full bg-ink px-6 py-4 text-center font-body text-[14px] text-white shadow-[0_20px_60px_-20px_rgba(36,19,64,0.6)] transition-all duration-500 ${
          toast ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        }`}
      >
        {toast ? KITS.toast : ""}
      </div>
    </section>
  );
}
