"use client";

import clsx from "clsx";
import { TelemetrySnapshot } from "@/engine/SceneTelemetryBridge";
import { QUALITY_PROFILES, QualityMode } from "@/engine/qualityController";
import { useQualityStore } from "@/hooks/useQualityStore";
import { CRYO_VALVE_SPECS } from "./cryoValveSpec";

interface CryoTelemetryCardProps {
  telemetry: TelemetrySnapshot | null;
  phaseLabel: string;
  tempCelsius: number;
  openFrac: number;
  isDarkEnv: boolean;
}

const PREF_OPTIONS: { id: QualityMode; label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "economic", label: "Econ." },
  { id: "high", label: "Alto" },
  { id: "ultra", label: "Ultra" },
];

export function CryoTelemetryCard({ telemetry, phaseLabel, tempCelsius, openFrac, isDarkEnv }: CryoTelemetryCardProps) {
  const requestedMode = useQualityStore((s) => s.requestedMode);
  const effectiveTier = useQualityStore((s) => s.effectiveTier);
  const setRequestedMode = useQualityStore((s) => s.setRequestedMode);
  const box = isDarkEnv ? "border-slate-700/80 bg-slate-900/75 text-slate-100" : "border-slate-300/80 bg-white/85 text-slate-900";
  const sub = isDarkEnv ? "text-slate-300" : "text-slate-600";

  return (
    <div className="space-y-3 text-xs">
      <div className={clsx("rounded-xl border p-2.5 backdrop-blur-md", box)}>
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold uppercase tracking-wide text-[10px]">Estado Criogênico</span>
          <span className={clsx("rounded-full px-2 py-0.5 font-mono text-[11px] font-bold", tempCelsius < -20 ? "bg-sky-600 text-white" : "bg-slate-200 text-slate-800")}>
            {tempCelsius > 0 ? `+${tempCelsius}` : tempCelsius} °C
          </span>
        </div>
        <p className={clsx("mt-1 text-[11px] font-medium", sub)} data-testid="cryo-phase-label">{phaseLabel}</p>
        <p className={clsx("mt-0.5 text-[10px]", sub)}>Abertura do obturador: {Math.round(openFrac * 100)}%</p>
      </div>

      <div className={clsx("rounded-xl border p-2.5 backdrop-blur-md", box)}>
        <div className="mb-1.5 flex items-center justify-between">
          <span className="font-bold uppercase tracking-wide text-[10px]">Qualidade ({QUALITY_PROFILES[effectiveTier].label})</span>
          <span className="font-mono font-bold" data-testid="cryo-fps">{telemetry ? `${telemetry.fps} FPS` : "—"}</span>
        </div>
        <div className="grid grid-cols-4 gap-1">
          {PREF_OPTIONS.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setRequestedMode(o.id)}
              className={clsx(
                "rounded-md px-1.5 py-1 text-[10px] font-semibold transition",
                requestedMode === o.id ? "bg-slate-900 text-white" : isDarkEnv ? "bg-slate-800 text-slate-200" : "bg-slate-100 text-slate-700",
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
        {telemetry && (
          <div className={clsx("mt-2 grid grid-cols-3 gap-1 border-t pt-1.5 text-[10px]", isDarkEnv ? "border-slate-800 text-slate-300" : "border-slate-200 text-slate-600")}>
            <span>Chamadas: {telemetry.drawCalls}</span>
            <span>Triâng.: {Math.round(telemetry.triangles / 1000)}k</span>
            <span>Quadro: {telemetry.frameTimeMs} ms</span>
          </div>
        )}
      </div>

      <div className={clsx("rounded-xl border p-2.5 backdrop-blur-md", box)}>
        <p className="mb-1.5 font-bold uppercase tracking-wide text-[10px]">Ficha Técnica (Ref. HEROSE 01321)</p>
        <dl className="space-y-1 text-[11px]">
          {CRYO_VALVE_SPECS.slice(0, 6).map((s) => (
            <div key={s.label} className="flex justify-between gap-2">
              <dt className={sub}>{s.label}</dt>
              <dd className="text-right font-semibold">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
