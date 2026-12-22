"use client";

import { useMemo, useRef } from "react";
import { SafeInsets } from "@/engine/product/framing";
import { ProductStage } from "@/engine/product/ProductStage";
import { ProgressDriver } from "@/engine/product/progressDriver";
import { FramingRequest } from "@/engine/product/StageCamera";
import { TelemetrySnapshot } from "@/engine/SceneTelemetryBridge";
import { VitaminasWebGLFallback } from "./VitaminasCameraRig";
import { ManualFlags } from "./vitaminasDemoTimeline";
import {
  CAMERA_PRESETS,
  CameraPresetId,
  ComponentFilterId,
  LIGHTING_PRESETS,
  LightingId,
  MODEL_VARIANTS,
  VariantId,
} from "./vitaminasConfig";
import { BoxProvider, VitaminasModel } from "./VitaminasModel";

interface VitaminasSceneProps {
  variantId: VariantId;
  lightingId: LightingId;
  presetId: CameraPresetId;
  commandNonce: number;
  wireframe: boolean;
  componentFilter: ComponentFilterId;
  flags: ManualFlags;
  reducedMotion: boolean;
  driver: ProgressDriver;
  demoActive: boolean;
  moving: boolean;
  insets: SafeInsets;
  allowWarmup: boolean;
  isPageHidden: boolean;
  onProgress: (pct: number) => void;
  onMovingChange: (moving: boolean) => void;
  onTelemetry: (snap: TelemetrySnapshot) => void;
}

const sub = (a: number[], b: number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]] as [number, number, number];

/** Monta o pedido de enquadramento: presets "fit" e a demonstração usam a caixa envolvente. */
function framingFor(presetId: CameraPresetId, demoActive: boolean, getBox: () => ReturnType<BoxProvider>): FramingRequest {
  const preset = CAMERA_PRESETS[presetId];
  const direction = sub(preset.position, preset.target);
  if (preset.kind === "macro" && !demoActive) {
    return { mode: "fixed", fovDeg: preset.fov, position: preset.position, target: preset.target };
  }
  return { mode: "fit", fovDeg: preset.fov, direction, getBox, margin: demoActive ? 0.045 : 0.06 };
}

export function VitaminasScene(p: VitaminasSceneProps) {
  const lighting = LIGHTING_PRESETS[p.lightingId];
  const variant = MODEL_VARIANTS[p.variantId];
  const boxRef = useRef<BoxProvider>(() => null);
  const framingRef = useRef<FramingRequest>(framingFor(p.presetId, p.demoActive, () => boxRef.current()));
  framingRef.current = framingFor(p.presetId, p.demoActive, () => boxRef.current());

  const stageLighting = useMemo(() => ({ ...lighting, accentHex: "#ff9fb0" }), [lighting]);
  const warm = useMemo(() => {
    if (!p.allowWarmup) return [];
    const files = new Set(Object.values(LIGHTING_PRESETS).map((l) => l.hdri));
    files.delete(lighting.hdri);
    return Array.from(files);
  }, [p.allowWarmup, lighting.hdri]);

  return (
    <ProductStage
      lighting={stageLighting}
      warmHdris={warm}
      framingRef={framingRef}
      insets={p.insets}
      commandNonce={p.commandNonce}
      reducedMotion={p.reducedMotion}
      moving={p.moving}
      showContactShadows={p.componentFilter !== "agua"}
      shadowKey={`${p.variantId}-${p.lightingId}-${p.componentFilter}`}
      isPageHidden={p.isPageHidden}
      onTelemetry={p.onTelemetry}
      fallback={<VitaminasWebGLFallback />}
    >
      <VitaminasModel
        modelUrl={variant.url}
        wireframe={p.wireframe}
        componentFilter={p.componentFilter}
        isDarkEnv={lighting.isDark}
        flags={p.flags}
        reducedMotion={p.reducedMotion}
        driver={p.driver}
        boxRef={boxRef}
        onProgress={p.onProgress}
        onMovingChange={p.onMovingChange}
      />
    </ProductStage>
  );
}
