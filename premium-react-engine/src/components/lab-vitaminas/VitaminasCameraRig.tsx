"use client";

/**
 * M-F3.4A: o antigo CameraRig deste laboratório (que encerrava a transição antes de o alvo
 * convergir — ERR-0066) foi substituído pela câmera genérica `engine/product/StageCamera`.
 * Este arquivo mantém apenas o aviso exibido quando o WebGL não inicializa.
 */
export function VitaminasWebGLFallback() {
  return (
    <div
      data-testid="webgl-fallback"
      className="flex h-full min-h-[360px] flex-col items-center justify-center gap-3 bg-[#e6dcf7] p-6 text-center text-[#20084e]"
    >
      <p className="text-base font-bold">Visualização 3D WebGL indisponível</p>
      <p className="max-w-md text-xs text-[#4c3575]">
        Este navegador não inicializou o contexto WebGL2 para exibir o frasco interativo S. Tarif — Vitaminas em Gomas.
      </p>
    </div>
  );
}
