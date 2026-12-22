"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

/**
 * Resolução dinâmica: quando a média de quadros cai abaixo do alvo (ex.: close da geada em GPU
 * integrada), reduz o DPR em passos pequenos até `minDpr`; recupera quando sobra folga.
 * Não desliga nenhum efeito: o acabamento artístico permanece, apenas a amostragem de pixels varia.
 */
export function AdaptiveResolution({ minDpr = 0.7, targetFps = 50, enabled = true }: { minDpr?: number; targetFps?: number; enabled?: boolean }) {
  const maxDpr = useRef(0);
  const acc = useRef({ t: 0, n: 0, cur: 0, cool: 0 });
  useFrame((state, dt) => {
    const a = acc.current;
    const info = state.gl.info;
    // Telemetria para medições (desenho, triângulos e memória de GPU por tipo de recurso).
    (window as unknown as { __cryoInfo?: object }).__cryoInfo = { calls: info.render.calls, tris: info.render.triangles, geometries: info.memory.geometries, textures: info.memory.textures, programs: info.programs?.length ?? 0, dpr: state.gl.getPixelRatio() };
    if (!enabled) return;
    if (!maxDpr.current) maxDpr.current = state.gl.getPixelRatio();
    if (!a.cur) a.cur = maxDpr.current;
    // O R3F reaplica o DPR do <Canvas> a cada renderização do React: reimpõe o valor adaptado.
    if (Math.abs(state.gl.getPixelRatio() - a.cur) > 1e-3) state.gl.setPixelRatio(a.cur);
    a.t += dt;
    a.n += 1;
    if (a.t < 0.5) return;
    const fps = a.n / a.t;
    (window as unknown as { __cryoDpr?: object }).__cryoDpr = { fps: Math.round(fps), dpr: a.cur, gl: state.gl.getPixelRatio() };
    a.t = 0;
    a.n = 0;
    if (a.cool > 0) { a.cool -= 1; return; }
    let next = a.cur;
    if (fps < targetFps - 12) next = Math.max(minDpr, a.cur * 0.8);
    else if (fps < targetFps - 4) next = Math.max(minDpr, a.cur - 0.08);
    else if (fps > 58 && a.cur < maxDpr.current) next = Math.min(maxDpr.current, a.cur + 0.06);
    if (Math.abs(next - a.cur) > 1e-3) {
      a.cool = next > a.cur ? 4 : 0;
      a.cur = next;
      state.gl.setPixelRatio(next);
    }
  });
  return null;
}
