"use client";

import { RefObject, useEffect, useState } from "react";
import { SafeInsets, ZERO_INSETS } from "./framing";

/**
 * Mede a interface sobreposta ao canvas e devolve as áreas que o produto deve evitar.
 * - Título: reserva o topo somente quando invade a faixa central (celular/tablet).
 * - Painel lateral alto: reserva a direita. Gaveta inferior: reserva a base.
 * Recalcula em redimensionamento e quando a gaveta abre ou fecha (ResizeObserver).
 */
export function computeInsets(container: DOMRect, title: DOMRect | null, panel: DOMRect | null): SafeInsets {
  const out = { ...ZERO_INSETS };
  if (title && title.width > 0 && title.right > container.left + container.width * 0.36) {
    out.top = Math.max(0, title.bottom - container.top + 6);
  }
  if (panel && panel.width > 0 && panel.height > 0) {
    const isSide = panel.left > container.left + container.width * 0.45 && panel.height > container.height * 0.3;
    if (isSide) out.right = Math.max(0, container.right - panel.left + 8);
    else if (panel.top > container.top + container.height * 0.3) out.bottom = Math.max(0, container.bottom - panel.top + 6);
  }
  return out;
}

const same = (a: SafeInsets, b: SafeInsets) =>
  Math.abs(a.top - b.top) < 2 && Math.abs(a.right - b.right) < 2 && Math.abs(a.bottom - b.bottom) < 2 && Math.abs(a.left - b.left) < 2;

export function useSafeInsets(
  containerRef: RefObject<HTMLElement>,
  titleRef: RefObject<HTMLElement>,
  panelRef: RefObject<HTMLElement>,
): SafeInsets {
  const [insets, setInsets] = useState<SafeInsets>(ZERO_INSETS);

  useEffect(() => {
    const measure = () => {
      const c = containerRef.current;
      if (!c) return;
      const next = computeInsets(
        c.getBoundingClientRect(),
        titleRef.current?.getBoundingClientRect() ?? null,
        panelRef.current?.getBoundingClientRect() ?? null,
      );
      setInsets((prev) => (same(prev, next) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    [containerRef.current, titleRef.current, panelRef.current].forEach((el) => el && ro.observe(el));
    const mo = new MutationObserver(measure);
    if (panelRef.current) mo.observe(panelRef.current, { childList: true, subtree: true, attributes: true });
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [containerRef, titleRef, panelRef]);

  return insets;
}
