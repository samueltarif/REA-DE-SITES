"use client";

import clsx from "clsx";
import { PBR_COMPARISON_PRESETS } from "@/engine/materialRegistry";
import { ParticleFlowMode } from "@/engine/ParticleSystem";
import { TelemetrySnapshot } from "@/engine/SceneTelemetryBridge";
import { LabTelemetryBox } from "@/components/lab/LabTelemetryBox";
import { QualityModeSection } from "@/components/lab/QualityModeSection";
import { RangeSliderField } from "@/components/lab/RangeSliderField";

interface RenderingLabControlsProps {
  hdriFile: "/hdr/lobby.hdr" | "/hdr/field.hdr";
  onHdriChange: (file: "/hdr/lobby.hdr" | "/hdr/field.hdr") => void;
  envIntensity: number;
  onEnvIntensityChange: (val: number) => void;
  shadowsEnabled: boolean;
  onShadowsChange: (val: boolean) => void;
  particleCount: number;
  onParticleCountChange: (val: number) => void;
  particleSpeed: number;
  onParticleSpeedChange: (val: number) => void;
  particleMode: ParticleFlowMode;
  onParticleModeChange: (val: ParticleFlowMode) => void;
  forceReducedMotion: boolean;
  onForceReducedMotionChange: (val: boolean) => void;
  simulateNoWebGL: boolean;
  onSimulateNoWebGLChange: (val: boolean) => void;
  telemetry: TelemetrySnapshot | null;
}

export function RenderingLabControls(props: RenderingLabControlsProps) {
  return (
    <aside className="flex flex-col gap-3.5 rounded-2xl border border-slate-800 bg-slate-900/95 p-4 text-xs text-slate-100">
      <QualityModeSection />

      <section className="space-y-2">
        <h2 className="font-bold uppercase tracking-wider text-amber-300">
          2. Iluminação HDRI & Sombras
        </h2>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              ["/hdr/lobby.hdr", "Estúdio (Lobby)", "hdri-lobby-btn"],
              ["/hdr/field.hdr", "Externo (Campo)", "hdri-field-btn"],
            ] as const
          ).map(([file, label, testId]) => (
            <button
              key={file}
              type="button"
              data-testid={testId}
              onClick={() => props.onHdriChange(file)}
              className={clsx(
                "rounded-lg px-2.5 py-1.5 font-semibold",
                props.hdriFile === file
                  ? "bg-sky-400 text-slate-950"
                  : "bg-slate-800 text-slate-300",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <RangeSliderField
          label="Intensidade IBL"
          value={props.envIntensity}
          displayValue={props.envIntensity.toFixed(2)}
          min={0.3}
          max={2.5}
          step={0.1}
          onChange={props.onEnvIntensityChange}
        />
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={props.shadowsEnabled}
            onChange={(e) => props.onShadowsChange(e.target.checked)}
          />
          <span>Sombras direcionais e de contato</span>
        </label>
      </section>

      <section className="space-y-2">
        <h2 className="font-bold uppercase tracking-wider text-amber-300">
          3. Partículas GPU (Bolhas)
        </h2>
        <RangeSliderField
          label="Quantidade base"
          value={props.particleCount}
          displayValue={String(props.particleCount)}
          min={40}
          max={480}
          step={20}
          testId="particle-count-value"
          onChange={props.onParticleCountChange}
        />
        <RangeSliderField
          label="Velocidade"
          value={props.particleSpeed}
          displayValue={`${props.particleSpeed.toFixed(1)}x`}
          min={0.5}
          max={5}
          step={0.5}
          onChange={props.onParticleSpeedChange}
        />
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              ["rise", "Subir"],
              ["swirl", "Redemoinho"],
              ["suspend", "Suspenso"],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => props.onParticleModeChange(mode)}
              className={clsx(
                "rounded-lg px-2 py-1 font-semibold",
                props.particleMode === mode
                  ? "bg-orange-500 text-slate-950"
                  : "bg-slate-800 text-slate-300",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-1.5">
        <h2 className="font-bold uppercase tracking-wider text-amber-300">
          4. Acessibilidade & Contingência
        </h2>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            data-testid="reduced-motion-toggle"
            type="checkbox"
            checked={props.forceReducedMotion}
            onChange={(e) => props.onForceReducedMotionChange(e.target.checked)}
          />
          <span>Simular movimento reduzido</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            data-testid="webgl-fallback-toggle"
            type="checkbox"
            checked={props.simulateNoWebGL}
            onChange={(e) => props.onSimulateNoWebGLChange(e.target.checked)}
          />
          <span>Testar fallback sem WebGL</span>
        </label>
      </section>

      <LabTelemetryBox
        title={`Comparação PBR (${PBR_COMPARISON_PRESETS.length} materiais)`}
        testId="rendering-telemetry"
        telemetry={props.telemetry}
        tags={PBR_COMPARISON_PRESETS.map((p) => p.label)}
      />
    </aside>
  );
}
