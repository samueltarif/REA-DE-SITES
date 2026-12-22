"use client";

import clsx from "clsx";
import { DriverSnapshot } from "@/engine/product/progressDriver";
import { TelemetrySnapshot } from "@/engine/SceneTelemetryBridge";
import {
  CRYO_CAMERAS,
  CRYO_COMPONENT_FILTERS,
  CRYO_LIGHTING_PRESETS,
  CRYO_VARIANTS,
  CryoLightingId,
  CryoVariantId,
} from "./cryoConfig";
import { CryoManualControls } from "./cryoDemoTimeline";
import { THERMAL_PRESETS } from "./cryoValveSpec";
import { CryoTelemetryCard } from "./CryoTelemetryCard";

interface CryoControlsProps {
  variant: CryoVariantId;
  onVariant: (v: CryoVariantId) => void;
  lightingId: CryoLightingId;
  onLighting: (l: CryoLightingId) => void;
  cameraId: string;
  onCamera: (id: string) => void;
  manual: CryoManualControls;
  onManual: (patch: Partial<CryoManualControls>) => void;
  spinEnabled: boolean;
  onSpin: () => void;
  wireframe: boolean;
  onWireframe: () => void;
  onResetAll: () => void;
  driverSnap: DriverSnapshot;
  onDemoPlay: () => void;
  onDemoPause: () => void;
  onDemoRestart: () => void;
  onDemoReverse: () => void;
  telemetry: TelemetrySnapshot | null;
  poseSample: { phaseLabel: string; tempCelsius: number; openFrac: number };
}

export function CryoControls(p: CryoControlsProps) {
  const dark = CRYO_LIGHTING_PRESETS[p.lightingId].isDark;
  const pill = (active: boolean) =>
    clsx(
      "rounded-md px-2 py-1 text-[11px] font-semibold transition",
      active ? "bg-sky-700 text-white" : dark ? "bg-slate-800 text-slate-200 hover:bg-slate-700" : "bg-slate-100 text-slate-800 hover:bg-slate-200",
    );
  const card = dark ? "border-slate-700/80 bg-slate-900/80 text-slate-100" : "border-slate-300/80 bg-white/85 text-slate-900";

  return (
    <div className="space-y-3 text-xs">
      <div className={clsx("rounded-xl border p-2.5 backdrop-blur-md space-y-2.5", card)}>
        <div className="flex items-center justify-between">
          <span className="font-bold uppercase tracking-wide text-[10px]">Demonstração Automática ({Math.round(p.driverSnap.t * 100)}%)</span>
          <button type="button" onClick={p.onResetAll} className="text-[11px] font-semibold text-sky-600 underline">
            Redefinir
          </button>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button type="button" onClick={p.onDemoPlay} className={pill(p.driverSnap.mode === "play")}>Reproduzir</button>
          <button type="button" onClick={p.onDemoPause} className={pill(p.driverSnap.mode === "pause")}>Pausar</button>
          <button type="button" onClick={p.onDemoRestart} className={pill(false)}>Reiniciar</button>
          <button type="button" onClick={p.onDemoReverse} className={pill(p.driverSnap.dir === -1)}>Inverter</button>
        </div>
      </div>

      <div className={clsx("rounded-xl border p-2.5 backdrop-blur-md space-y-2.5", card)}>
        <label className="block">
          <div className="mb-1 flex justify-between font-semibold">
            <span>Abertura do volante</span>
            <span className="font-mono">{Math.round(p.manual.openFrac * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={p.manual.openFrac}
            onChange={(e) => p.onManual({ openFrac: parseFloat(e.target.value) })}
            className="w-full accent-sky-700"
          />
        </label>

        <label className="block">
          <div className="mb-1 flex justify-between font-semibold">
            <span>Congelamento criogênico</span>
            <span className="font-mono">{Math.round(p.manual.freezeLevel * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={p.manual.freezeLevel}
            onChange={(e) => p.onManual({ freezeLevel: parseFloat(e.target.value), thawLevel: 0, thermalAuto: false })}
            className="w-full accent-sky-700"
          />
        </label>

        <label className="block">
          <div className="mb-1 flex justify-between font-semibold">
            <span>Degelo e escoamento</span>
            <span className="font-mono">{Math.round(p.manual.thawLevel * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={p.manual.thawLevel}
            onChange={(e) => p.onManual({ thawLevel: parseFloat(e.target.value), freezeLevel: 1, thermalAuto: false })}
            className="w-full accent-sky-700"
          />
        </label>

        <div className="flex flex-wrap gap-1">
          {THERMAL_PRESETS.map((t) => (
            <button key={t.id} type="button" onClick={() => p.onManual({ freezeLevel: t.id, thawLevel: 0, thermalAuto: false })} className={pill(Math.abs(p.manual.freezeLevel - t.id) < 0.04 && !p.manual.thermalAuto)}>
              {t.label}
            </button>
          ))}
          <button type="button" onClick={() => p.onManual({ thermalAuto: !p.manual.thermalAuto })} className={pill(p.manual.thermalAuto)}>
            Ciclo completo
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <button type="button" onClick={() => p.onManual({ cutaway: !p.manual.cutaway })} className={pill(p.manual.cutaway)}>
            Corte longitudinal
          </button>
          <button type="button" onClick={() => p.onManual({ exploded: !p.manual.exploded })} className={pill(p.manual.exploded)}>
            Vista explodida
          </button>
          <button type="button" onClick={p.onSpin} className={pill(p.spinEnabled)}>Giro suave</button>
          <button type="button" onClick={p.onWireframe} className={pill(p.wireframe)}>Wireframe</button>
        </div>
      </div>

      <div className={clsx("rounded-xl border p-2.5 backdrop-blur-md space-y-2", card)}>
        <p className="font-bold uppercase tracking-wide text-[10px]">Câmeras & Ambiente</p>
        <div className="flex flex-wrap gap-1">
          {CRYO_CAMERAS.map((c) => (
            <button key={c.id} type="button" onClick={() => p.onCamera(c.id)} className={pill(p.cameraId === c.id)}>{c.label}</button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          {(Object.keys(CRYO_LIGHTING_PRESETS) as CryoLightingId[]).map((id) => (
            <button key={id} type="button" onClick={() => p.onLighting(id)} className={pill(p.lightingId === id)}>
              {CRYO_LIGHTING_PRESETS[id].label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          {(Object.keys(CRYO_VARIANTS) as CryoVariantId[]).map((id) => (
            <button key={id} type="button" onClick={() => p.onVariant(id)} className={pill(p.variant === id)}>
              {CRYO_VARIANTS[id].label}
            </button>
          ))}
        </div>
        <select
          aria-label="Inspecionar componente"
          value={p.manual.componentFilter}
          onChange={(e) => p.onManual({ componentFilter: e.target.value as CryoManualControls["componentFilter"] })}
          className={clsx("w-full rounded-md border px-2 py-1 text-[11px] font-semibold", dark ? "border-slate-700 bg-slate-800 text-slate-100" : "border-slate-300 bg-white text-slate-900")}
        >
          {CRYO_COMPONENT_FILTERS.map((f) => (
            <option key={f.id} value={f.id}>{f.label}</option>
          ))}
        </select>
      </div>

      <CryoTelemetryCard
        telemetry={p.telemetry}
        phaseLabel={p.poseSample.phaseLabel}
        tempCelsius={p.poseSample.tempCelsius}
        openFrac={p.poseSample.openFrac}
        isDarkEnv={dark}
      />
    </div>
  );
}
