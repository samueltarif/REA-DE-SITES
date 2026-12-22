"use client";

import { getDemoStageLabel } from "./vitaminasDemoTimeline";
import type { DemoUiState } from "./VitaminasControls";

interface VitaminasDemoCardProps {
  isDarkEnv: boolean;
  demo: DemoUiState;
  onDemoPlay: () => void;
  onDemoPause: () => void;
  onDemoRestart: () => void;
  onDemoReverse: () => void;
}

export function VitaminasDemoCard({ isDarkEnv, demo, onDemoPlay, onDemoPause, onDemoRestart, onDemoReverse }: VitaminasDemoCardProps) {
  const secTitle = isDarkEnv ? "text-[#e2d4fa]" : "text-[#472d78]";
  const btnIdle = isDarkEnv ? "bg-[#2a174c] text-[#f5f0ff] hover:bg-[#3a2266]" : "bg-[#f3ecfc] text-[#220a4f] hover:bg-purple-200/70";
  const pct = demo.pct;

  return (
    <section className="space-y-1.5 rounded-xl border border-purple-400/25 p-2">
      <div className="flex items-center justify-between gap-1">
        <span className={`text-[11px] font-semibold ${secTitle}`}>Demonstração (8 etapas)</span>
        <span className={`text-[10px] ${secTitle}`} data-testid="demo-stage-label">
          {pct}%
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-purple-950/20" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Progresso da demonstração">
        <div className="h-full bg-[#c80828]" style={{ width: `${pct}%` }} />
      </div>
      <p className={`text-[10px] ${secTitle}`} data-testid="demo-stage-name">
        {getDemoStageLabel(pct / 100)}
      </p>
      <div className="grid grid-cols-2 gap-1">
        <button type="button" onClick={onDemoPlay} className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold ${demo.playing ? "bg-[#c80828] text-white" : btnIdle}`}>
          Reproduzir demonstração
        </button>
        <button type="button" onClick={onDemoPause} className={`rounded-lg px-2 py-1.5 text-[11px] ${btnIdle}`}>
          Pausar
        </button>
        <button type="button" onClick={onDemoRestart} className={`rounded-lg px-2 py-1.5 text-[11px] ${btnIdle}`}>
          Reiniciar
        </button>
        <button type="button" onClick={onDemoReverse} aria-pressed={demo.reversed}
          className={`rounded-lg px-2 py-1.5 text-[11px] ${demo.reversed ? "bg-[#c80828] font-semibold text-white" : btnIdle}`}>
          Inverter movimento
        </button>
      </div>
    </section>
  );
}
