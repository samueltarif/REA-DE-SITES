"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { detectPrefersReducedMotion } from "@/engine/qualityController";
import { isWebGLAvailable } from "@/engine/WebGLErrorBoundary";
import { SiteLoader } from "@/engine/site/SiteLoader";
import { createBackdropState } from "@/engine/site/StageBackdrop";
import { scrollToSection, useStoryScroll } from "@/engine/site/useStoryScroll";
import type { CryoVariantId } from "@/components/lab-criogenico/cryoConfig";
import { ContactSection, DataSection, Wordmark } from "./Closing";
import { HeatTrail } from "./heatTrail";
import { IndustrialStage } from "./IndustrialStage";
import { LOADER_CAPTION, NAV, SCENE_IDS } from "./industrialContent";
import { PagePainter } from "./pagePaint";
import { Scenes } from "./Scenes";
import { createWorld, IndustrialWorld, sampleWorld } from "./world";

const isPhone = () => window.innerWidth < 640 || window.innerHeight < 480;

function Lost({ onLost }: { onLost: () => void }) {
  useEffect(() => onLost(), [onLost]);
  return null;
}

/** Site 02: S. Tarif Industrial. A rolagem é a temperatura. */
export default function IndustrialPage() {
  const root = useRef<HTMLDivElement>(null);
  const world = useRef<IndustrialWorld>(createWorld());
  const backdrop = useRef(createBackdropState());
  const painter = useRef<PagePainter | null>(null);
  const heat = useMemo(() => new HeatTrail(), []);
  const [variant, setVariant] = useState<CryoVariantId | null>(null);
  const [webgl, setWebgl] = useState(true);
  const [rm, setRm] = useState(false);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const { storyRef, headerHidden } = useStoryScroll(SCENE_IDS);

  useEffect(() => {
    setRm(detectPrefersReducedMotion());
    setWebgl(isWebGLAvailable());
    setVariant(isPhone() ? "mobile" : "desktop");
    const onVis = () => setPaused(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVis);
    const html = document.documentElement, body = document.body;
    const prev = [body.style.background, html.style.overflowX, body.style.overflowX];
    body.style.background = "#12181f";
    html.style.overflowX = "clip";
    body.style.overflowX = "clip";
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      [body.style.background, html.style.overflowX, body.style.overflowX] = prev;
    };
  }, []);

  useEffect(() => {
    if (!root.current || !variant) return;
    if (webgl) {
      painter.current = new PagePainter(root.current, rm);
      return;
    }
    // Sem 3D: textos em fluxo sobre as imagens das mesmas cenas; só cores e temperatura acompanham.
    root.current.querySelectorAll<HTMLElement>("[data-cena],[data-linha],[data-frase]").forEach((e) => e.removeAttribute("style"));
    const p = new PagePainter(root.current, true);
    let id = 0;
    const loop = () => {
      p.paintColors(sampleWorld(world.current, storyRef.current.s, 1));
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [webgl, rm, variant, storyRef]);

  const onFrame = useCallback((w: IndustrialWorld) => painter.current?.paint(w, backdrop.current), []);
  const onReady = useCallback(() => setReady(true), []);
  const onLost = useCallback(() => setWebgl(false), []);
  const onDone = useCallback(() => setOpen(true), []);
  const toTop = () => window.scrollTo({ top: 0, behavior: rm ? "auto" : "smooth" });

  return (
    <div ref={root} className={`site-industrial ${webgl ? "" : "sem-3d"}`}>
      {webgl && variant && (
        <div className="fixed inset-0 z-0" data-testid="site-canvas">
          <IndustrialStage world={world} storyRef={storyRef} backdrop={backdrop} heat={heat} variant={variant} paused={paused}
            introStart={open} reducedMotion={rm} onFrame={onFrame} onReady={onReady} fallback={<Lost onLost={onLost} />} />
        </div>
      )}
      <div className="ind-veu" aria-hidden />
      <a href="#dados" className="ind-pular">Ir para os dados</a>
      <header className="ind-topo" data-oculto={headerHidden || undefined}>
        <a href="#presenca" aria-label="S. Tarif Industrial, início" onClick={(e) => (e.preventDefault(), toTop())}><Wordmark /></a>
        <nav aria-label="Principal">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={(e) => (e.preventDefault(), scrollToSection(n.id, rm))}>{n.label}</a>
          ))}
        </nav>
      </header>
      <div className="ind-termo" aria-hidden>
        <span className="ind-termo-linha" />
        <span className="ind-termo-valor" data-temp>+20 °C</span>
      </div>
      <main className="relative z-[2]">
        <Scenes webgl={webgl} />
        <DataSection />
        <ContactSection reducedMotion={rm} />
      </main>
      <SiteLoader ready={ready} skip={!webgl} brand={<Wordmark large />} caption={LOADER_CAPTION} reducedMotion={rm} onDone={onDone} />
    </div>
  );
}
