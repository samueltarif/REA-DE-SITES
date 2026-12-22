"use client";

import clsx from "clsx";
import { QUALITY_PROFILES, QualityMode } from "@/engine/qualityController";
import { useQualityStore } from "@/hooks/useQualityStore";

const QUALITY_MODES: { id: QualityMode; label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "economic", label: "Econômico" },
  { id: "high", label: "Alto" },
  { id: "ultra", label: "Ultra" },
];

export function QualityModeSection() {
  const requestedMode = useQualityStore((s) => s.requestedMode);
  const effectiveTier = useQualityStore((s) => s.effectiveTier);
  const setRequestedMode = useQualityStore((s) => s.setRequestedMode);
  const profile = QUALITY_PROFILES[effectiveTier];

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="font-bold uppercase tracking-wider text-amber-300">
          1. Qualidade Gráfica
        </h2>
        <span
          data-testid="effective-quality-badge"
          className="rounded bg-slate-800 px-2 py-0.5 text-[11px]"
        >
          Aplicado: {profile.label}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {QUALITY_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            data-testid={`quality-btn-${m.id}`}
            aria-pressed={requestedMode === m.id}
            onClick={() => setRequestedMode(m.id)}
            className={clsx(
              "rounded-lg px-2.5 py-2 font-semibold transition",
              requestedMode === m.id
                ? "bg-amber-300 text-slate-950"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700",
            )}
          >
            {m.label}
          </button>
        ))}
      </div>
      <p className="text-[11px] text-slate-400">
        Modo: <strong data-testid="requested-quality-mode">{requestedMode}</strong> | DPR{" "}
        {profile.dprRange.join("..")} | Sombras: {profile.shadows ? "Ativas" : "Desligadas"}
      </p>
    </section>
  );
}
