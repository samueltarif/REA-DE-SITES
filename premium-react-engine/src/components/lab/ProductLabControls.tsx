"use client";

import clsx from "clsx";
import { CameraPreset } from "@/engine/CameraRig";
import { FIZZI_FLAVORS, FizziFlavorId } from "@/engine/materialRegistry";
import { TelemetrySnapshot } from "@/engine/SceneTelemetryBridge";
import { LabTelemetryBox } from "@/components/lab/LabTelemetryBox";
import { RangeSliderField } from "@/components/lab/RangeSliderField";
import { LightingPresetId } from "./ProductLabScene";

interface ProductLabControlsProps {
  flavor: FizziFlavorId;
  onFlavorChange: (flavor: FizziFlavorId) => void;
  lightingPreset: LightingPresetId;
  onLightingChange: (preset: LightingPresetId) => void;
  presets: readonly CameraPreset[];
  activePresetId: string;
  onSelectPreset: (id: string) => void;
  onResetCamera: () => void;
  metalRoughness: number;
  onMetalRoughnessChange: (val: number) => void;
  metalness: number;
  onMetalnessChange: (val: number) => void;
  labelRoughness: number;
  onLabelRoughnessChange: (val: number) => void;
  wireframe: boolean;
  onWireframeChange: (val: boolean) => void;
  showHotspots: boolean;
  onShowHotspotsChange: (val: boolean) => void;
  telemetry: TelemetrySnapshot | null;
}

export function ProductLabControls(props: ProductLabControlsProps) {
  const currentFlavor =
    FIZZI_FLAVORS.find((f) => f.id === props.flavor) ?? FIZZI_FLAVORS[0];

  return (
    <aside className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/95 p-4 text-slate-100">
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-300">
            1. Sabor / Rótulo (Variações)
          </h2>
          <span className="text-xs text-slate-400" data-testid="active-flavor-name">
            {currentFlavor.name}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
          {FIZZI_FLAVORS.map((item) => {
            const active = item.id === props.flavor;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`flavor-btn-${item.id}`}
                aria-pressed={active}
                onClick={() => props.onFlavorChange(item.id)}
                className={clsx(
                  "flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition",
                  active
                    ? "border-amber-300 bg-amber-300/15 text-amber-200"
                    : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600",
                )}
              >
                <span
                  className="size-3.5 shrink-0 rounded-full border border-white/40"
                  style={{ backgroundColor: item.accentHex }}
                />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-300">
            2. Câmera e Ângulos
          </h2>
          <button
            type="button"
            data-testid="reset-camera-btn"
            onClick={props.onResetCamera}
            className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            Resetar Câmera
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {props.presets.map((p) => (
            <button
              key={p.id}
              type="button"
              data-testid={`camera-preset-${p.id}`}
              onClick={() => props.onSelectPreset(p.id)}
              className={clsx(
                "rounded-lg px-2.5 py-1.5 text-xs font-semibold transition",
                props.activePresetId === p.id
                  ? "bg-orange-500 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700",
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-amber-300">
          3. Estúdio / Iluminação IBL
        </h2>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              ["lobby", "Estúdio (Lobby)"],
              ["field", "Externo (Campo)"],
              ["dramatic", "Contraste"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              data-testid={`lighting-btn-${id}`}
              onClick={() => props.onLightingChange(id)}
              className={clsx(
                "rounded-lg px-2 py-1.5 text-xs font-semibold transition",
                props.lightingPreset === id
                  ? "bg-sky-400 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-2 text-xs">
        <h2 className="text-xs font-bold uppercase tracking-wider text-amber-300">
          4. Inspeção de Material PBR
        </h2>
        <RangeSliderField
          label="Rugosidade do Metal"
          value={props.metalRoughness}
          displayValue={props.metalRoughness.toFixed(2)}
          min={0.05}
          max={0.95}
          step={0.05}
          onChange={props.onMetalRoughnessChange}
        />
        <RangeSliderField
          label="Metalicidade"
          value={props.metalness}
          displayValue={props.metalness.toFixed(2)}
          min={0}
          max={1}
          step={0.05}
          onChange={props.onMetalnessChange}
        />
        <RangeSliderField
          label="Rugosidade do Rótulo"
          value={props.labelRoughness}
          displayValue={props.labelRoughness.toFixed(2)}
          min={0.05}
          max={0.95}
          step={0.05}
          onChange={props.onLabelRoughnessChange}
        />
        <div className="flex flex-wrap gap-3 pt-1">
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={props.wireframe}
              onChange={(e) => props.onWireframeChange(e.target.checked)}
            />
            <span>Malha (Wireframe)</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={props.showHotspots}
              onChange={(e) => props.onShowHotspotsChange(e.target.checked)}
            />
            <span>Pontos de destaque</span>
          </label>
        </div>
      </section>

      <LabTelemetryBox
        title="Telemetria Real"
        testId="product-telemetry"
        telemetry={props.telemetry}
      />
    </aside>
  );
}
