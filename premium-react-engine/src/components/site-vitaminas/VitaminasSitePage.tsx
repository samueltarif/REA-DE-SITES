"use client";

import { CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { detectPrefersReducedMotion } from "@/engine/qualityController";
import { isWebGLAvailable } from "@/engine/WebGLErrorBoundary";
import { ProgressDriver } from "@/engine/product/progressDriver";
import { sampleColor, StoryKey, StoryPose } from "@/engine/site/scrollStory";
import { SiteLoader } from "@/engine/site/SiteLoader";
import { SiteStage } from "@/engine/site/SiteStage";
import { StoryLights } from "@/engine/site/StoryLights";
import { createBackdropState } from "@/engine/site/StageBackdrop";
import { useStoryScroll } from "@/engine/site/useStoryScroll";
import { useQualityStore } from "@/hooks/useQualityStore";
import { VariantId } from "@/components/lab-vitaminas/vitaminasConfig";
import { DEMO_DURATION_SEC } from "@/components/lab-vitaminas/vitaminasProductSpec";
import { KitsSection } from "./SectionCommerce";
import { ExperienciaSection, GomasSection, IngredientesSection } from "./SectionsDetail";
import { HeroSection, RitualSection, SaborSection } from "./SectionsIntro";
import { DuvidasSection, FinalSection, SiteFooter } from "./SectionsOutro";
import { ProgressRail, SiteHeader, Wordmark } from "./SiteChrome";
import { LOADER_CAPTION, NO_WEBGL, RITUAL, SECTION_IDS } from "./siteContent";
import { LIGHT_STOPS, LOOK } from "./siteLook";
import { BG_STOPS, DESKTOP_KEYS, MOBILE_KEYS, ritualStepAt } from "./siteStory";
import { usePagePaint } from "./usePagePaint";
import { VitaminasSiteScene } from "./VitaminasSiteScene";

const isNarrow = () => window.innerWidth < 1024;
const isPhone = () => window.innerWidth < 640 || window.innerHeight < 480;

const ROOT_VARS = {
  "--bg": "#ece3f8",
  "--glow": "#f3c6d6",
  "--s": "0",
  "--gx": "67%",
  "--gy": "48%",
  "--btn-ink": "#241340",
  "--btn-text": "#ffffff",
  "--btn-fill": "#a50e38",
  "--btn-text-hover": "#ffffff",
  "--loader-bg": "#ece3f8",
  "--loader-ink": "#241340",
} as CSSProperties;

/** Se o contexto WebGL falhar depois da montagem, a página passa ao modo sem 3D. */
function WebGLLost({ onLost }: { onLost: () => void }) {
  useEffect(() => onLost(), [onLost]);
  return null;
}

export default function VitaminasSitePage() {
  const driver = useMemo(() => new ProgressDriver(DEMO_DURATION_SEC), []);
  const root = useRef<HTMLDivElement>(null);
  const keysRef = useRef<StoryKey[]>(DESKTOP_KEYS);
  const fogRef = useRef<THREE.Fog | null>(null);
  const backdrop = useRef(createBackdropState());
  const [variantId, setVariantId] = useState<VariantId | null>(null);
  const [webgl, setWebgl] = useState(true);
  const [rm, setRm] = useState(false);
  const [ready, setReady] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [step, setStep] = useState(0);
  const { storyRef, active, headerHidden, scrolled } = useStoryScroll(SECTION_IDS);

  useEffect(() => {
    setRm(detectPrefersReducedMotion());
    setWebgl(isWebGLAvailable());
    setVariantId(isPhone() ? "mobile" : "desktop");
    // Qualidade adaptativa no site público, sem gravar a preferência do laboratório.
    useQualityStore.setState({ requestedMode: "auto", autoTier: "high", effectiveTier: "high" });
    const onResize = () => (keysRef.current = isNarrow() ? MOBILE_KEYS : DESKTOP_KEYS);
    onResize();
    const onVis = () => setHidden(document.visibilityState === "hidden");
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);
    const prevBg = document.body.style.background;
    document.body.style.background = "#ece3f8";
    // overflow-x hidden no body/html cria contêiner de rolagem e quebra position: sticky (ritual).
    const html = document.documentElement;
    const prevOv = [html.style.overflowX, document.body.style.overflowX];
    html.style.overflowX = "clip";
    document.body.style.overflowX = "clip";
    return () => {
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      document.body.style.background = prevBg;
      html.style.overflowX = prevOv[0];
      document.body.style.overflowX = prevOv[1];
    };
  }, []);

  const paint = usePagePaint(root, setStep, webgl, storyRef);

  const onReady = useCallback(() => setReady(true), []);
  const onLost = useCallback(() => setWebgl(false), []);
  const onLoaderDone = useCallback(() => setLoaderDone(true), []);

  return (
    <div ref={root} className="site-vitaminas relative font-body text-ink" style={ROOT_VARS}>
      <div aria-hidden className="site-bg fixed inset-0 z-0" />
      {webgl && variantId && (
        <div className="fixed inset-0 z-[2]" data-testid="site-canvas">
          <SiteStage
            look={LOOK}
            fogRef={fogRef}
            backdrop={backdrop}
            paused={hidden}
            phone={variantId === "mobile"}
            lights={<StoryLights stops={LIGHT_STOPS} storyRef={storyRef} />}
            fallback={<WebGLLost onLost={onLost} />}
          >
            <VitaminasSiteScene
              variantId={variantId}
              driver={driver}
              storyRef={storyRef}
              keysRef={keysRef}
              fogRef={fogRef}
              backdrop={backdrop}
              reducedMotion={rm}
              introStart={loaderDone}
              paint={paint}
              onReady={onReady}
            />
          </SiteStage>
        </div>
      )}

      <SiteHeader active={active} hidden={headerHidden} scrolled={scrolled} reducedMotion={rm} />
      <ProgressRail active={active} reducedMotion={rm} />

      <main className="relative z-[3]">
        {!webgl && (
          <p role="note" className="absolute inset-x-6 top-[110px] z-10 mx-auto max-w-[520px] text-center font-body text-[14px] text-ink-soft" data-testid="sem-webgl">
            {NO_WEBGL}
          </p>
        )}
        <HeroSection rm={rm} started={loaderDone} />
        <SaborSection rm={rm} />
        <RitualSection rm={rm} step={step} />
        <IngredientesSection rm={rm} />
        <ExperienciaSection rm={rm} />
        <GomasSection rm={rm} />
        <KitsSection rm={rm} />
        <DuvidasSection rm={rm} />
        <FinalSection rm={rm} />
      </main>
      <SiteFooter rm={rm} />

      <SiteLoader ready={ready} skip={!webgl} brand={<Wordmark size="lg" />} caption={LOADER_CAPTION} reducedMotion={rm} onDone={onLoaderDone} />
    </div>
  );
}
