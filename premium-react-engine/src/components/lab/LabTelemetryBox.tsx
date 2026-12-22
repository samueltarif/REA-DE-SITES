"use client";

import { TelemetrySnapshot } from "@/engine/SceneTelemetryBridge";

interface LabTelemetryBoxProps {
  title: string;
  testId: string;
  telemetry: TelemetrySnapshot | null;
  tags?: readonly string[];
}

export function LabTelemetryBox({
  title,
  testId,
  telemetry,
  tags,
}: LabTelemetryBoxProps) {
  return (
    <section className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-[11px] text-slate-300">
      <div className="font-semibold text-slate-100">{title}</div>
      {tags && tags.length > 0 ? (
        <div className="flex flex-wrap gap-1 pt-0.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}
      {telemetry ? (
        <div data-testid={testId} className="mt-1 grid grid-cols-2 gap-1">
          <span>FPS: {telemetry.fps}</span>
          <span>Quadro: {telemetry.frameTimeMs} ms</span>
          <span>Chamadas: {telemetry.drawCalls}</span>
          <span>Triângulos: {telemetry.triangles.toLocaleString("pt-BR")}</span>
          <span>Geometrias: {telemetry.geometries}</span>
          <span>DPR: {telemetry.pixelRatio}</span>
          <span className="col-span-2 truncate text-slate-400">
            {telemetry.isSoftwareRenderer ? "[Software] " : "[GPU Física] "}
            {telemetry.rendererName}
          </span>
        </div>
      ) : (
        <p className="mt-1 text-slate-400">Inicializando telemetria...</p>
      )}
    </section>
  );
}
