"use client";

import { PBR_TEXTURE_MAPS } from "./vitaminasConfig";

interface VitaminasTexModalProps {
  open: boolean;
  onClose: () => void;
}

export function VitaminasTexModal({ open, onClose }: VitaminasTexModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#140a28]/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Inspeção de Texturas PBR do Rótulo"
    >
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/20 bg-white/95 p-5 text-[#220a4f] shadow-2xl">
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-purple-200 pb-3">
          <div>
            <h2 className="text-base font-bold">Texturas PBR do Rótulo S. Tarif (A+B)</h2>
            <p className="text-xs text-[#5d4685]">
              Exportadas em PNG/WebP com espaço de cor calibrado para Three.js (`sRGB` para albedo, linear `G+B` para ORM e NormalGL).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#20084e] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#321275]"
          >
            Fechar
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-1">
          {PBR_TEXTURE_MAPS.map((tex) => (
            <div
              key={tex.id}
              className="rounded-xl border border-purple-200/80 bg-[#f6f1fc] p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#2a125c]">{tex.title}</span>
                <span className="font-mono text-[11px] text-[#6d5796]">{tex.src}</span>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={tex.src}
                alt={tex.title}
                className="h-auto w-full rounded-lg border border-purple-200/60 object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
