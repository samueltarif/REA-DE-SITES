"use client";

import { MutableRefObject, useCallback, useEffect, useRef } from "react";
import * as THREE from "three";
import { ProductStage } from "@/engine/product/ProductStage";
import { AdaptiveResolution } from "@/engine/vfx/AdaptiveResolution";
import { SafeInsets } from "@/engine/product/framing";
import { FramingRequest } from "@/engine/product/StageCamera";
import { ProgressDriver } from "@/engine/product/progressDriver";
import { TelemetrySnapshot } from "@/engine/SceneTelemetryBridge";
import { CryoManualControls } from "./cryoDemoTimeline";
import { CryoModel } from "./CryoModel";
import { CRYO_CAMERAS, CRYO_LIGHTING_PRESETS, CRYO_WARM_HDRIS, CryoLightingId, CryoVariantId } from "./cryoConfig";

interface CryoSceneProps {
  variant: CryoVariantId;
  lightingId: CryoLightingId;
  cameraId: string;
  commandNonce: number;
  insets: SafeInsets;
  driver: ProgressDriver;
  manual: CryoManualControls;
  spinEnabled: boolean;
  wireframe: boolean;
  reducedMotion: boolean;
  isPageHidden: boolean;
  onTelemetry: (snap: TelemetrySnapshot) => void;
  onPoseSample: (phaseLabel: string, tempCelsius: number, openFrac: number) => void;
}

const cryoBox = new THREE.Box3();

export function CryoScene(p: CryoSceneProps) {
  const valveRef: MutableRefObject<THREE.Group | null> = useRef<THREE.Group | null>(null);
  const fixedRes = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("resolucao") === "fixa";
  const lighting = CRYO_LIGHTING_PRESETS[p.lightingId];

  const getBox = useCallback(() => {
    const g = valveRef.current;
    if (!g) return null;
    const child = g.children[0];
    if (!child) return null;
    cryoBox.setFromObject(child);
    return cryoBox.isEmpty() ? null : cryoBox;
  }, []);

  const buildFraming = useCallback(
    (camId: string): FramingRequest => {
      const preset = CRYO_CAMERAS.find((c) => c.id === camId) ?? CRYO_CAMERAS[0];
      return { ...preset.req, getBox };
    },
    [getBox],
  );

  const framingRef = useRef<FramingRequest>(buildFraming(p.cameraId));
  useEffect(() => {
    framingRef.current = buildFraming(p.cameraId);
  }, [p.cameraId, p.commandNonce, buildFraming]);

  const moving = p.spinEnabled || p.manual.thermalAuto || p.manual.openFrac > 0.01;
  const fallback = (
    <div className="flex h-full min-h-[360px] flex-col items-center justify-center gap-2 bg-[#eff4fa] p-6 text-center text-slate-900">
      <p className="text-base font-bold">Visualização 3D WebGL indisponível</p>
      <p className="max-w-md text-xs text-slate-600">Contexto WebGL2 não inicializado para a válvula criogênica S. Tarif.</p>
    </div>
  );

  return (
    <ProductStage
      lighting={lighting}
      warmHdris={CRYO_WARM_HDRIS}
      framingRef={framingRef}
      insets={p.insets}
      commandNonce={p.commandNonce}
      reducedMotion={p.reducedMotion}
      moving={moving}
      showContactShadows={!p.manual.exploded}
      shadowKey={`${p.variant}-${p.manual.cutaway}-${p.manual.exploded}-${p.manual.componentFilter}`}
      isPageHidden={p.isPageHidden}
      onTelemetry={p.onTelemetry}
      fallback={fallback}
    >
      <CryoModel
        variant={p.variant}
        driver={p.driver}
        manual={p.manual}
        spinEnabled={p.spinEnabled}
        wireframe={p.wireframe}
        isDarkEnv={lighting.isDark}
        reducedMotion={p.reducedMotion}
        valveRef={valveRef}
        onPoseSample={p.onPoseSample}
      />
      {/* ?resolucao=fixa desliga a resolução dinâmica (medição justa de desempenho, M-F4.2). */}
      <AdaptiveResolution minDpr={p.variant === "mobile" ? 1 : 0.7} enabled={!fixedRes} />
    </ProductStage>
  );
}
