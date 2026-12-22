"use client";

import { QualityModeSection } from "@/components/lab/QualityModeSection";
import { TelemetrySnapshot } from "@/engine/SceneTelemetryBridge";
import { CameraPresetId, ComponentFilterId, LIGHTING_PRESETS, LightingId, MODEL_VARIANTS, VariantId } from "./vitaminasConfig";
import { ManualFlags } from "./vitaminasDemoTimeline";
import { VitaminasMotionAndInspect, VitaminasTelemetryBox } from "./VitaminasInspectorControls";

export interface DemoUiState {
  active: boolean;
  playing: boolean;
  reversed: boolean;
  pct: number;
}

export interface VitaminasControlsProps {
  layout: "side" | "drawer";
  open: boolean;
  onToggleOpen: () => void;
  variantId: VariantId;
  onVariantChange: (v: VariantId) => void;
  lightingId: LightingId;
  onLightingChange: (l: LightingId) => void;
  presetId: CameraPresetId;
  onPresetChange: (p: CameraPresetId) => void;
  onResetCamera: () => void;
  wireframe: boolean;
  onToggleWireframe: () => void;
  componentFilter: ComponentFilterId;
  onComponentFilter: (f: ComponentFilterId) => void;
  flags: ManualFlags;
  onToggleFlag: (key: keyof ManualFlags) => void;
  demo: DemoUiState;
  onDemoPlay: () => void;
  onDemoPause: () => void;
  onDemoRestart: () => void;
  onDemoReverse: () => void;
  onResetAll: () => void;
  onOpenTextures: () => void;
  telemetry: TelemetrySnapshot | null;
}

export function panelTheme(isDark: boolean) {
  return {
    pill: isDark ? "border-white/25 bg-[#1b0e33]/95 text-[#f5efff] hover:bg-[#2a174c]" : "border-[#20084e]/20 bg-white/95 text-[#20084e] hover:bg-white",
    panel: isDark ? "border-white/20 bg-[#150a29]/95 text-[#f5f0ff]" : "border-[#20084e]/15 bg-white/95 text-[#220a4f]",
    hideBtn: isDark ? "bg-amber-300 text-[#180a2e] hover:bg-amber-200" : "bg-[#20084e] text-white hover:bg-[#321275]",
    secTitle: isDark ? "text-[#e2d4fa]" : "text-[#472d78]",
    subTxt: isDark ? "text-[#cbb8f0]" : "text-[#5d4685]",
    btnIdle: isDark ? "bg-[#2a174c] text-[#f5f0ff] hover:bg-[#3a2266]" : "bg-[#f3ecfc] text-[#220a4f] hover:bg-purple-200/70",
    btnActive: isDark ? "bg-amber-300 text-[#180a2e] font-semibold" : "bg-[#20084e] text-white font-semibold",
  };
}

function PanelBody(props: VitaminasControlsProps) {
  const isDark = LIGHTING_PRESETS[props.lightingId].isDark;
  const th = panelTheme(isDark);
  return (
    <>
      {props.telemetry && <VitaminasTelemetryBox telemetry={props.telemetry} isDarkEnv={isDark} />}
      <section className="space-y-1">
        <span className={`text-[11px] font-semibold ${th.secTitle}`}>Variante GLB</span>
        <div className="grid grid-cols-3 gap-1">
          {(Object.keys(MODEL_VARIANTS) as VariantId[]).map((id) => (
            <button key={id} type="button" aria-pressed={id === props.variantId} onClick={() => props.onVariantChange(id)}
              className={`rounded-lg px-2 py-1.5 text-left transition ${id === props.variantId ? th.btnActive : th.btnIdle}`}>
              <span className="block font-semibold">{MODEL_VARIANTS[id].label}</span>
              <span className="block text-[10px] opacity-85">{MODEL_VARIANTS[id].sizeLabel}</span>
            </button>
          ))}
        </div>
      </section>
      <div className="rounded-xl bg-[#20084e] p-2.5 text-white">
        <QualityModeSection />
      </div>
      <section className="space-y-1">
        <span className={`text-[11px] font-semibold ${th.secTitle}`}>Iluminação HDRI (CC0)</span>
        <div className="grid grid-cols-3 gap-1">
          {(Object.keys(LIGHTING_PRESETS) as LightingId[]).map((id) => (
            <button key={id} type="button" aria-pressed={id === props.lightingId} onClick={() => props.onLightingChange(id)}
              className={`rounded-lg px-2 py-1.5 font-medium transition ${id === props.lightingId ? th.btnActive : th.btnIdle}`}>
              {LIGHTING_PRESETS[id].label.split(" ")[0]}
            </button>
          ))}
        </div>
      </section>
      <VitaminasMotionAndInspect {...props} isDarkEnv={isDark} />
    </>
  );
}

/** Painel lateral no computador; gaveta inferior responsiva (≤ 45% da tela) no celular e tablet. */
export function VitaminasControls(props: VitaminasControlsProps) {
  const isDark = LIGHTING_PRESETS[props.lightingId].isDark;
  const th = panelTheme(isDark);
  const drawer = props.layout === "drawer";
  const big = drawer ? "min-h-11 min-w-11" : "";

  if (!props.open) {
    return (
      <div className={`pointer-events-auto flex flex-wrap items-center gap-2 ${drawer ? `justify-center border-t px-3 py-2 backdrop-blur-md ${th.panel}` : ""}`}>
        <button type="button" onClick={props.onToggleOpen} className={`rounded-full border px-4 py-1.5 text-xs font-semibold shadow-lg backdrop-blur-md ${big} ${th.pill}`}>
          Abrir Controles 3D
        </button>
        {drawer && (
          <button type="button" onClick={props.demo.playing ? props.onDemoPause : props.onDemoPlay}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold shadow-lg ${big} ${th.pill}`}>
            {props.demo.playing ? "Pausar" : "Reproduzir demonstração"}
          </button>
        )}
        <button type="button" onClick={props.onResetAll} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-lg backdrop-blur-md ${big} ${th.pill}`}>
          Redefinir tudo
        </button>
      </div>
    );
  }

  const shell = drawer
    ? "max-h-[45dvh] w-full rounded-t-2xl border-t px-3 pb-3 pt-2 overscroll-contain [touch-action:pan-y] [&_button]:min-h-11 [&_select]:min-h-11"
    : "max-h-[calc(100dvh-170px)] w-[312px] max-w-[calc(100vw-24px)] rounded-2xl border p-3.5 shadow-xl";

  return (
    <aside aria-label="Controles do Laboratório 3D" data-layout={props.layout}
      className={`pointer-events-auto flex flex-col gap-2.5 overflow-y-auto text-xs backdrop-blur-md ${shell} ${th.panel}`}>
      <div className={`flex items-center justify-between gap-2 border-b border-purple-400/25 pb-2 ${drawer ? "sticky -top-2 z-10 -mx-3 px-3 pt-1 " + th.panel : ""}`}>
        <div>
          <p className="font-bold tracking-tight">Inspetor S. Tarif 3D</p>
          <p className={`text-[11px] ${th.subTxt}`}>{MODEL_VARIANTS[props.variantId].notes}</p>
        </div>
        <button type="button" onClick={props.onToggleOpen} className={`shrink-0 rounded-lg px-3 py-1 text-[11px] font-bold shadow-sm ${th.hideBtn}`}>
          {drawer ? "Recolher" : "Ocultar"}
        </button>
      </div>
      <PanelBody {...props} />
    </aside>
  );
}
