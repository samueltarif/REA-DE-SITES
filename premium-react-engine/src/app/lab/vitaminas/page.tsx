"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LabNavHeader } from "@/components/lab/LabNavHeader";
import { detectPrefersReducedMotion } from "@/engine/qualityController";
import { TelemetrySnapshot } from "@/engine/SceneTelemetryBridge";
import { DriverSnapshot, ProgressDriver } from "@/engine/product/progressDriver";
import { useSafeInsets } from "@/engine/product/useSafeInsets";
import { useQualityStore } from "@/hooks/useQualityStore";
import { CameraPresetId, ComponentFilterId, LIGHTING_PRESETS, LightingId, MODEL_VARIANTS, VariantId } from "@/components/lab-vitaminas/vitaminasConfig";
import { VitaminasControls } from "@/components/lab-vitaminas/VitaminasControls";
import { ManualFlags } from "@/components/lab-vitaminas/vitaminasDemoTimeline";
import { DEMO_DURATION_SEC } from "@/components/lab-vitaminas/vitaminasProductSpec";
import { VitaminasScene } from "@/components/lab-vitaminas/VitaminasScene";
import { VitaminasTexModal } from "@/components/lab-vitaminas/VitaminasTexModal";

const NO_FLAGS: ManualFlags = { spinning: false, lidOpen: false, exploded: false, dispersed: false };
const isCompactViewport = () => window.innerWidth < 1024 || window.innerHeight < 560;
const isPhone = () => window.innerWidth < 640 || window.innerHeight < 480;

export default function LabVitaminasPage() {
  const hydrateFromStorage = useQualityStore((s) => s.hydrateFromStorage);
  const setReducedMotion = useQualityStore((s) => s.setReducedMotion);
  const driver = useMemo(() => new ProgressDriver(DEMO_DURATION_SEC), []);

  // A variante só é escolhida no cliente: o celular nunca baixa o GLB Desktop (ERR-0073).
  const [variantId, setVariantId] = useState<VariantId | null>(null);
  const [compact, setCompact] = useState(false);
  const [lightingId, setLightingId] = useState<LightingId>("lavanda");
  const [presetId, setPresetId] = useState<CameraPresetId>("completa");
  const [commandNonce, setCommandNonce] = useState(0);
  const [wireframe, setWireframe] = useState(false);
  const [componentFilter, setComponentFilter] = useState<ComponentFilterId>("todos");
  const [panelOpen, setPanelOpen] = useState(false);
  const [texModalOpen, setTexModalOpen] = useState(false);
  const [isPageHidden, setIsPageHidden] = useState(false);
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot | null>(null);
  const [pct, setPct] = useState(0);
  const [snap, setSnap] = useState<DriverSnapshot>(driver.snapshot());
  const [flags, setFlags] = useState<ManualFlags>(NO_FLAGS);
  const [moving, setMoving] = useState(false);
  const [reducedMotion, setRm] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const insets = useSafeInsets(containerRef, titleRef, panelRef);

  useEffect(() => driver.subscribe(setSnap), [driver]);

  useEffect(() => {
    hydrateFromStorage();
    const rm = detectPrefersReducedMotion();
    setReducedMotion(rm);
    setRm(rm);
    const c = isCompactViewport();
    setCompact(c);
    setPanelOpen(!c && window.innerWidth >= 1080);
    setVariantId(isPhone() ? "mobile" : "desktop");
    setPresetId(isPhone() ? "mobile" : "completa");
    const onResize = () => setCompact(isCompactViewport());
    const onVis = () => setIsPageHidden(document.visibilityState === "hidden");
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [hydrateFromStorage, setReducedMotion]);

  const bump = useCallback(() => setCommandNonce((n) => n + 1), []);

  // Controle manual: a demonstração volta suavemente a t = 0 antes de o controle agir.
  const handleToggleFlag = useCallback((key: keyof ManualFlags) => {
    driver.stop();
    setFlags((prev) => ({ ...prev, [key]: !prev[key] }));
    bump();
  }, [driver, bump]);

  const demoCommand = useCallback((fn: () => void) => {
    setFlags(NO_FLAGS);
    fn();
    bump();
  }, [bump]);

  const handleResetAll = useCallback(() => {
    setPresetId(isPhone() ? "mobile" : "completa");
    setWireframe(false);
    setComponentFilter("todos");
    setFlags(NO_FLAGS);
    driver.stop();
    bump();
  }, [driver, bump]);

  const lighting = LIGHTING_PRESETS[lightingId];
  const headingColor = lighting.isDark ? "text-[#f7f2ff]" : "text-[#20084e]";
  const subColor = lighting.isDark ? "text-[#dacaf7]" : "text-[#4c3575]";
  const demoActive = snap.active || snap.mode === "rewind" || pct > 0;

  return (
    <div className="relative flex h-dvh min-h-[480px] w-full flex-col overflow-hidden" style={{ backgroundColor: lighting.bgHex }}>
      <div className="relative z-20 shrink-0">
        <LabNavHeader title="Laboratório 3D — S. Tarif Vitaminas em Gomas" />
      </div>

      <div ref={containerRef} className="relative min-h-0 w-full flex-1">
        <div className="absolute inset-0">
          {variantId && (
            <VitaminasScene
              variantId={variantId}
              lightingId={lightingId}
              presetId={presetId}
              commandNonce={commandNonce}
              wireframe={wireframe}
              componentFilter={componentFilter}
              flags={flags}
              reducedMotion={reducedMotion}
              driver={driver}
              demoActive={demoActive}
              moving={moving}
              insets={insets}
              allowWarmup={!compact}
              isPageHidden={isPageHidden}
              onProgress={setPct}
              onMovingChange={setMoving}
              onTelemetry={setTelemetry}
            />
          )}
        </div>

        <p className="sr-only" data-testid="demo-progress" aria-live="off">
          {pct}%
        </p>
        <div ref={titleRef} className="pointer-events-none absolute left-3 top-2 z-10 max-w-[78%] sm:left-5 sm:top-5 sm:max-w-sm">
          <p className={`text-[10px] font-semibold uppercase tracking-[0.18em] sm:text-[11px] ${subColor}`}>S. Tarif · WebGL Interativo</p>
          <h1 className={`font-serif text-lg font-bold leading-tight sm:text-2xl ${headingColor}`}>Vitaminas em Gomas</h1>
          <p className={`mt-1 hidden text-xs sm:block ${subColor}`}>Arraste para girar, aproxime e reproduza a demonstração em 8 etapas.</p>
        </div>

        <div ref={panelRef} className={compact ? "absolute inset-x-0 bottom-0 z-10" : "absolute right-5 top-5 z-10"}>
          {variantId && (
            <VitaminasControls
              layout={compact ? "drawer" : "side"}
              open={panelOpen}
              onToggleOpen={() => setPanelOpen((o) => !o)}
              variantId={variantId}
              onVariantChange={setVariantId}
              lightingId={lightingId}
              onLightingChange={setLightingId}
              presetId={presetId}
              onPresetChange={(id) => { setPresetId(id); bump(); }}
              onResetCamera={bump}
              wireframe={wireframe}
              onToggleWireframe={() => setWireframe((w) => !w)}
              componentFilter={componentFilter}
              onComponentFilter={setComponentFilter}
              flags={flags}
              onToggleFlag={handleToggleFlag}
              demo={{ active: demoActive, playing: snap.mode === "play", reversed: snap.dir < 0, pct }}
              onDemoPlay={() => demoCommand(() => driver.play())}
              onDemoPause={() => driver.pause()}
              onDemoRestart={() => demoCommand(() => driver.restart())}
              onDemoReverse={() => demoCommand(() => driver.reverse())}
              onResetAll={handleResetAll}
              onOpenTextures={() => setTexModalOpen(true)}
              telemetry={telemetry}
            />
          )}
        </div>
      </div>

      <footer
        className={`relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t px-3 py-1.5 text-[11px] sm:px-4 sm:py-2 sm:text-xs ${
          lighting.isDark ? "border-white/15 bg-[#150a29]/90 text-[#efe8fc]" : "border-[#20084e]/10 bg-white/85 text-[#2c1558]"
        } backdrop-blur-md`}
      >
        <span>
          <span className="hidden sm:inline">Modelo demonstrativo fictício · </span>
          {variantId ? `${MODEL_VARIANTS[variantId].label} (${MODEL_VARIANTS[variantId].sizeLabel})` : "Carregando modelo…"}
        </span>
        <span className="font-medium">Design e desenvolvimento por S. Tarif</span>
      </footer>

      <VitaminasTexModal open={texModalOpen} onClose={() => setTexModalOpen(false)} />
    </div>
  );
}
