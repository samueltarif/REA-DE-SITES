"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { LabNavHeader } from "@/components/lab/LabNavHeader";
import { ZERO_INSETS } from "@/engine/product/framing";
import { ProgressDriver } from "@/engine/product/progressDriver";
import { useSafeInsets } from "@/engine/product/useSafeInsets";
import { detectPrefersReducedMotion } from "@/engine/qualityController";
import { TelemetrySnapshot } from "@/engine/SceneTelemetryBridge";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { CryoControls } from "@/components/lab-criogenico/CryoControls";
import { CryoScene } from "@/components/lab-criogenico/CryoScene";
import { CRYO_LIGHTING_PRESETS, CryoLightingId, CryoVariantId } from "@/components/lab-criogenico/cryoConfig";
import { CryoManualControls } from "@/components/lab-criogenico/cryoDemoTimeline";
import { DEMO_DURATION_SEC } from "@/components/lab-criogenico/cryoValveSpec";

const INITIAL_MANUAL: CryoManualControls = {
  openFrac: 0,
  freezeLevel: 0,
  thawLevel: 0,
  thermalAuto: false,
  cutaway: false,
  exploded: false,
  componentFilter: "todos",
};

export default function LabCriogenicoPage() {
  const [variant, setVariant] = useState<CryoVariantId>("desktop");
  const [lightingId, setLightingId] = useState<CryoLightingId>("gelo");
  const [cameraId, setCameraId] = useState<string>("geral");
  const [commandNonce, setCommandNonce] = useState(0);
  const [manual, setManual] = useState<CryoManualControls>(INITIAL_MANUAL);
  const [spinEnabled, setSpinEnabled] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isPageHidden, setIsPageHidden] = useState(false);
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot | null>(null);
  const [poseSample, setPoseSample] = useState({ phaseLabel: "Temperatura ambiente (+20 °C)", tempCelsius: 20, openFrac: 0 });

  const driver = useMemo(() => new ProgressDriver(DEMO_DURATION_SEC), []);
  const [driverSnap, setDriverSnap] = useState(() => driver.snapshot());
  useEffect(() => driver.subscribe(setDriverSnap), [driver]);
  useEffect(() => {
    setReducedMotion(detectPrefersReducedMotion());
    const onVis = () => setIsPageHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const stageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isDesktop = useMediaQuery("(min-width: 768px)", true);
  const rawInsets = useSafeInsets(stageRef, titleRef, panelRef);
  const insets = isDesktop ? rawInsets : ZERO_INSETS;
  const dark = CRYO_LIGHTING_PRESETS[lightingId].isDark;

  const patchManual = (patch: Partial<CryoManualControls>) => {
    setManual((prev) => ({ ...prev, ...patch }));
    // Vista explodida reativa o enquadramento automático (a montagem inteira cabe na tela).
    if (patch.exploded !== undefined) setCommandNonce((n) => n + 1);
  };
  const handleResetAll = () => {
    driver.setProgress(0);
    driver.stop();
    setManual(INITIAL_MANUAL);
    setSpinEnabled(false);
    setWireframe(false);
    setCameraId("geral");
    setCommandNonce((n) => n + 1);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#eff4fa] text-slate-900">
      <LabNavHeader title="S. Tarif Industrial · Laboratório Criogênico 3D (Site 02)" />
      <main className="relative flex flex-1 flex-col md:flex-row">
        <div
          ref={titleRef}
          className={clsx(
            "z-10 border-b px-3 py-2 md:pointer-events-none md:absolute md:left-4 md:top-4 md:max-w-[300px] md:rounded-xl md:border md:px-3.5 md:py-2.5 md:backdrop-blur-md",
            dark ? "border-slate-700/80 bg-slate-900/90 text-slate-100" : "border-slate-200 bg-white/90 text-slate-900",
          )}
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sky-600">S. Tarif · Engenharia Criogênica</p>
          <h2 className="mt-0.5 text-xs font-bold leading-snug md:text-base">Válvula Globo Criogênica DN25 PN50</h2>
          <p className={clsx("mt-0.5 text-[10px] md:text-[11px]", dark ? "text-slate-300" : "text-slate-600")}>H370 mm · Ref. dimensional HEROSE 01321.2533.002</p>
        </div>

        <div ref={stageRef} className="relative h-[530px] w-full overflow-hidden md:h-[calc(100vh-116px)] md:flex-1">
          <CryoScene
            variant={variant}
            lightingId={lightingId}
            cameraId={cameraId}
            commandNonce={commandNonce}
            insets={insets}
            driver={driver}
            manual={manual}
            spinEnabled={spinEnabled}
            wireframe={wireframe}
            reducedMotion={reducedMotion}
            isPageHidden={isPageHidden}
            onTelemetry={setTelemetry}
            onPoseSample={(phaseLabel, tempCelsius, openFrac) => setPoseSample({ phaseLabel, tempCelsius, openFrac })}
          />

          <button
            type="button"
            onClick={() => { setDrawerOpen((v) => !v); setCommandNonce((n) => n + 1); }}
            className="fixed bottom-10 left-3 z-30 rounded-full border border-slate-300 bg-white/95 px-3.5 py-1.5 text-xs font-bold text-slate-900 shadow-md md:hidden"
          >
            {drawerOpen ? "Ocultar controles" : "Controles 3D"}
          </button>

          <aside
            ref={panelRef}
            className={clsx(
              "z-20 overflow-y-auto p-3 transition-all md:absolute md:bottom-3 md:right-3 md:top-3 md:w-[310px]",
              drawerOpen ? "fixed inset-x-2 bottom-20 max-h-[52vh] rounded-2xl bg-white/95 shadow-xl" : "hidden md:block",
            )}
          >
            <CryoControls
              variant={variant}
              onVariant={(v) => { setVariant(v); setCommandNonce((n) => n + 1); }}
              lightingId={lightingId}
              onLighting={setLightingId}
              cameraId={cameraId}
              onCamera={(id) => { setCameraId(id); setCommandNonce((n) => n + 1); }}
              manual={manual}
              onManual={patchManual}
              spinEnabled={spinEnabled}
              onSpin={() => setSpinEnabled((v) => !v)}
              wireframe={wireframe}
              onWireframe={() => setWireframe((v) => !v)}
              onResetAll={handleResetAll}
              driverSnap={driverSnap}
              onDemoPlay={() => driver.play()}
              onDemoPause={() => driver.pause()}
              onDemoRestart={() => driver.restart()}
              onDemoReverse={() => driver.reverse()}
              telemetry={telemetry}
              poseSample={poseSample}
            />
          </aside>
        </div>
      </main>
      <footer className="border-t border-slate-200 bg-[#f6f9fd] px-4 py-2 text-center text-xs font-medium text-slate-600">
        Design e desenvolvimento por S. Tarif
      </footer>
    </div>
  );
}
