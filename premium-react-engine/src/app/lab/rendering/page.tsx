"use client";

import { useEffect, useState } from "react";
import { ParticleFlowMode } from "@/engine/ParticleSystem";
import { detectPrefersReducedMotion } from "@/engine/qualityController";
import { TelemetrySnapshot } from "@/engine/SceneTelemetryBridge";
import { useQualityStore } from "@/hooks/useQualityStore";
import { LabNavHeader } from "@/components/lab/LabNavHeader";
import { RenderingLabControls } from "@/components/lab/RenderingLabControls";
import { RenderingLabScene } from "@/components/lab/RenderingLabScene";

export default function RenderingLabPage() {
  const [hdriFile, setHdriFile] = useState<"/hdr/lobby.hdr" | "/hdr/field.hdr">(
    "/hdr/lobby.hdr",
  );
  const [envIntensity, setEnvIntensity] = useState<number>(1.3);
  const [shadowsEnabled, setShadowsEnabled] = useState<boolean>(true);
  const [particleCount, setParticleCount] = useState<number>(220);
  const [particleSpeed, setParticleSpeed] = useState<number>(2.0);
  const [particleMode, setParticleMode] = useState<ParticleFlowMode>("rise");
  const [forceReducedMotion, setForceReducedMotion] = useState<boolean>(false);
  const [simulateNoWebGL, setSimulateNoWebGL] = useState<boolean>(false);
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot | null>(null);

  const hydrateFromStorage = useQualityStore((s) => s.hydrateFromStorage);
  const setReducedMotion = useQualityStore((s) => s.setReducedMotion);

  useEffect(() => {
    hydrateFromStorage();
    setReducedMotion(detectPrefersReducedMotion());
  }, [hydrateFromStorage, setReducedMotion]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <LabNavHeader title="Laboratório de Renderização, IBL, Partículas & Qualidade" />
      <div className="mx-auto grid max-w-7xl gap-5 p-4 lg:grid-cols-[1fr_360px]">
        <div
          data-testid="rendering-canvas-container"
          className="relative flex h-[58vh] min-h-[380px] items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 lg:h-[78vh]"
        >
          <RenderingLabScene
            hdriFile={hdriFile}
            envIntensity={envIntensity}
            shadowsEnabled={shadowsEnabled}
            particleCount={particleCount}
            particleSpeed={particleSpeed}
            particleOpacity={0.55}
            particleMode={particleMode}
            particleColor="#7dd3fc"
            forceReducedMotion={forceReducedMotion}
            simulateNoWebGL={simulateNoWebGL}
            onTelemetry={setTelemetry}
          />
        </div>
        <RenderingLabControls
          hdriFile={hdriFile}
          onHdriChange={setHdriFile}
          envIntensity={envIntensity}
          onEnvIntensityChange={setEnvIntensity}
          shadowsEnabled={shadowsEnabled}
          onShadowsChange={setShadowsEnabled}
          particleCount={particleCount}
          onParticleCountChange={setParticleCount}
          particleSpeed={particleSpeed}
          onParticleSpeedChange={setParticleSpeed}
          particleMode={particleMode}
          onParticleModeChange={setParticleMode}
          forceReducedMotion={forceReducedMotion}
          onForceReducedMotionChange={setForceReducedMotion}
          simulateNoWebGL={simulateNoWebGL}
          onSimulateNoWebGLChange={setSimulateNoWebGL}
          telemetry={telemetry}
        />
      </div>
    </div>
  );
}
