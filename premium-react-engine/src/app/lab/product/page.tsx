"use client";

import { useCallback, useEffect, useState } from "react";
import { SODA_CAN_CAMERA_PRESETS } from "@/engine/CameraRig";
import { FizziFlavorId } from "@/engine/materialRegistry";
import { TelemetrySnapshot } from "@/engine/SceneTelemetryBridge";
import { useQualityStore } from "@/hooks/useQualityStore";
import { LabNavHeader } from "@/components/lab/LabNavHeader";
import { ProductLabControls } from "@/components/lab/ProductLabControls";
import {
  LightingPresetId,
  ProductLabScene,
} from "@/components/lab/ProductLabScene";

export default function ProductLabPage() {
  const [flavor, setFlavor] = useState<FizziFlavorId>("blackCherry");
  const [lightingPreset, setLightingPreset] =
    useState<LightingPresetId>("lobby");
  const [presetId, setPresetId] = useState<string>("hero");
  const [resetToken, setResetToken] = useState<number>(0);
  const [metalRoughness, setMetalRoughness] = useState<number>(0.3);
  const [metalness, setMetalness] = useState<number>(1.0);
  const [labelRoughness, setLabelRoughness] = useState<number>(0.15);
  const [wireframe, setWireframe] = useState<boolean>(false);
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot | null>(null);

  const hydrateFromStorage = useQualityStore((s) => s.hydrateFromStorage);

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  const activePreset =
    SODA_CAN_CAMERA_PRESETS.find((p) => p.id === presetId) ??
    SODA_CAN_CAMERA_PRESETS[0];

  const handleResetCamera = useCallback(() => {
    setPresetId("hero");
    setResetToken((n) => n + 1);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <LabNavHeader title="Laboratório de Configurador de Produto R3F" />
      <div className="mx-auto grid max-w-7xl gap-5 p-4 lg:grid-cols-[1fr_360px]">
        <div
          data-testid="product-canvas-container"
          className="relative h-[58vh] min-h-[380px] overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 lg:h-[78vh]"
        >
          <ProductLabScene
            flavor={flavor}
            lightingPreset={lightingPreset}
            preset={activePreset}
            resetToken={resetToken}
            metalRoughness={metalRoughness}
            metalness={metalness}
            labelRoughness={labelRoughness}
            wireframe={wireframe}
            showHotspots={showHotspots}
            onSelectPresetId={setPresetId}
            onTelemetry={setTelemetry}
          />
        </div>
        <ProductLabControls
          flavor={flavor}
          onFlavorChange={setFlavor}
          lightingPreset={lightingPreset}
          onLightingChange={setLightingPreset}
          presets={SODA_CAN_CAMERA_PRESETS}
          activePresetId={presetId}
          onSelectPreset={(id) => {
            setPresetId(id);
            setResetToken((n) => n + 1);
          }}
          onResetCamera={handleResetCamera}
          metalRoughness={metalRoughness}
          onMetalRoughnessChange={setMetalRoughness}
          metalness={metalness}
          onMetalnessChange={setMetalness}
          labelRoughness={labelRoughness}
          onLabelRoughnessChange={setLabelRoughness}
          wireframe={wireframe}
          onWireframeChange={setWireframe}
          showHotspots={showHotspots}
          onShowHotspotsChange={setShowHotspots}
          telemetry={telemetry}
        />
      </div>
    </div>
  );
}
