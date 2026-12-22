"use client";

import { TelemetrySnapshot } from "@/engine/SceneTelemetryBridge";
import { CAMERA_PRESETS, CameraPresetId, COMPONENT_OPTIONS, ComponentFilterId } from "./vitaminasConfig";
import type { VitaminasControlsProps } from "./VitaminasControls";
import { VitaminasDemoCard } from "./VitaminasDemoCard";
import { ManualFlags } from "./vitaminasDemoTimeline";

export function VitaminasTelemetryBox({
  telemetry,
  isDarkEnv,
}: {
  telemetry: TelemetrySnapshot;
  isDarkEnv: boolean;
}) {
  const boxCls = isDarkEnv
    ? "bg-[#261447] text-[#f4eeff] border border-white/10"
    : "bg-[#f3ecfc] text-[#20084e]";
  const lblCls = isDarkEnv ? "text-[#cbb8f0]" : "text-[#6d5796]";

  return (
    <div className={`grid grid-cols-3 gap-1.5 rounded-xl p-2 text-[11px] ${boxCls}`}>
      <div>
        <span className={`block text-[10px] ${lblCls}`}>Quadros</span>
        <strong className="font-bold" data-testid="telemetry-fps">
          {telemetry.fps} FPS
        </strong>
      </div>
      <div>
        <span className={`block text-[10px] ${lblCls}`}>Draw Calls</span>
        <strong className="font-bold" data-testid="telemetry-draws">
          {telemetry.drawCalls}
        </strong>
      </div>
      <div>
        <span className={`block text-[10px] ${lblCls}`}>Triângulos</span>
        <strong className="font-bold" data-testid="telemetry-tris">
          {telemetry.triangles.toLocaleString("pt-BR")}
        </strong>
      </div>
      <div className={`col-span-3 truncate text-[10px] ${lblCls}`}>
        {telemetry.isSoftwareRenderer ? "Software WebGL: " : "GPU: "}
        {telemetry.rendererName} · {telemetry.frameTimeMs.toFixed(1)} ms · DPR{" "}
        {telemetry.pixelRatio.toFixed(2)}
      </div>
    </div>
  );
}

const MANUAL_BUTTONS: { key: keyof ManualFlags; on: string; off: string }[] = [
  { key: "spinning", on: "Pausar Giro", off: "Girar Frasco" },
  { key: "lidOpen", on: "Fechar Tampa", off: "Abrir Tampa" },
  { key: "exploded", on: "Agrupar Peças", off: "Separar Peças" },
  { key: "dispersed", on: "Recolher Gomas", off: "Dispersar Gomas" },
];

export function VitaminasMotionAndInspect(p: VitaminasControlsProps & { isDarkEnv: boolean }) {
  const secTitle = p.isDarkEnv ? "text-[#e2d4fa]" : "text-[#472d78]";
  const btnIdle = p.isDarkEnv
    ? "bg-[#2a174c] text-[#f5f0ff] hover:bg-[#3a2266]"
    : "bg-[#f3ecfc] text-[#220a4f] hover:bg-purple-200/70";
  const btnActive = p.isDarkEnv
    ? "bg-amber-300 text-[#180a2e] font-semibold"
    : "bg-[#20084e] text-white font-semibold";

  return (
    <>
      <VitaminasDemoCard
        isDarkEnv={p.isDarkEnv}
        demo={p.demo}
        onDemoPlay={p.onDemoPlay}
        onDemoPause={p.onDemoPause}
        onDemoRestart={p.onDemoRestart}
        onDemoReverse={p.onDemoReverse}
      />

      <section className="space-y-1">
        <div className="flex items-center justify-between">
          <span className={`text-[11px] font-semibold ${secTitle}`}>Câmeras & Comparação</span>
          <button type="button" onClick={p.onResetCamera} className={`px-1 text-[11px] font-semibold underline ${secTitle}`}>
            Redefinir câmera
          </button>
        </div>
        <div className="grid grid-cols-2 gap-1">
          {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={p.presetId === id}
              onClick={() => p.onPresetChange(id)}
              className={`rounded-lg px-2 py-1 text-left transition ${p.presetId === id ? btnActive : btnIdle}`}
            >
              {CAMERA_PRESETS[id].label}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-1">
        <span className={`text-[11px] font-semibold ${secTitle}`}>Diagnóstico de Pivôs</span>
        <div className="grid grid-cols-2 gap-1">
          {MANUAL_BUTTONS.map((b) => (
            <button key={b.key} type="button" aria-pressed={p.flags[b.key]} onClick={() => p.onToggleFlag(b.key)}
              className={`rounded-lg px-2 py-1.5 font-medium ${p.flags[b.key] ? "bg-[#c80828] text-white" : btnIdle}`}>
              {p.flags[b.key] ? b.on : b.off}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-1">
        <label className={`block text-[11px] font-semibold ${secTitle}`} htmlFor="comp-filter">
          Inspecionar Componente
        </label>
        <select
          id="comp-filter"
          value={p.componentFilter}
          onChange={(e) => p.onComponentFilter(e.target.value as ComponentFilterId)}
          className={`w-full rounded-lg border px-2 py-1.5 text-xs ${
            p.isDarkEnv ? "border-white/20 bg-[#261447] text-[#f5f0ff]" : "border-purple-200 bg-[#f7f3fd] text-[#220a4f]"
          }`}
        >
          {COMPONENT_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>{opt.label}</option>
          ))}
        </select>
        <div className="grid grid-cols-3 gap-1 pt-1">
          <button type="button" aria-pressed={p.wireframe} onClick={p.onToggleWireframe} className={`rounded-lg px-2 py-1.5 font-medium ${p.wireframe ? btnActive : btnIdle}`}>
            Wireframe
          </button>
          <button type="button" onClick={p.onOpenTextures} className={`rounded-lg px-2 py-1.5 font-medium ${btnIdle}`}>
            Texturas
          </button>
          <button type="button" onClick={p.onResetAll} className={`rounded-lg border px-2 py-1.5 font-semibold ${p.isDarkEnv ? "border-white/30 bg-[#1e0f38] text-white" : "border-[#20084e]/25 bg-white text-[#20084e]"}`}>
            Redefinir tudo
          </button>
        </div>
      </section>
    </>
  );
}
