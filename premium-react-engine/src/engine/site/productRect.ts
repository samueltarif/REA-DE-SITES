"use client";

import { useEffect } from "react";
import * as THREE from "three";
import { kickProduct } from "./productImpulse";

/**
 * Retângulo do produto na tela (px CSS), medido a cada quadro a partir das caixas de alguns objetos
 * (ex.: frasco, tampa e frutas). Serve à interação por toque e à auditoria automática de
 * sobreposição texto × produto (window.__productRect). Genérico: qualquer produto.
 */
export interface ScreenRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  visible: boolean;
}

export const productRect: ScreenRect = { x0: 0, y0: 0, x1: 0, y1: 0, visible: false };

const box = new THREE.Box3();
const part = new THREE.Box3();
const corner = new THREE.Vector3();

/** Mede a caixa conjunta dos objetos e projeta os 8 cantos com a câmera (inclui setViewOffset). */
export function measureScreenRect(objects: (THREE.Object3D | null)[], camera: THREE.Camera, w: number, h: number, out = productRect): ScreenRect {
  box.makeEmpty();
  for (const o of objects) {
    if (!o || !o.visible) continue;
    part.setFromObject(o);
    if (!part.isEmpty()) box.union(part);
  }
  if (box.isEmpty()) {
    out.visible = false;
    return out;
  }
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < 8; i++) {
    corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
    const x = ((corner.x + 1) / 2) * w;
    const y = ((1 - corner.y) / 2) * h;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  out.x0 = x0;
  out.y0 = y0;
  out.x1 = x1;
  out.y1 = y1;
  out.visible = x1 > 0 && x0 < w && y1 > 0 && y0 < h;
  return out;
}

const INTERACTIVE = "a,button,input,label,select,textarea,summary,[role=button]";

/**
 * Toque/clique no produto (fora de controles da interface): o produto reage com um giro para o lado
 * tocado, um pequeno salto e o balanço das gomas. Sem efeito no movimento reduzido.
 */
export function useProductTouch(enabled: boolean): void {
  useEffect(() => {
    (window as unknown as { __productRect?: ScreenRect }).__productRect = productRect;
    if (!enabled) return;
    const onDown = (e: PointerEvent) => {
      const r = productRect;
      if (!r.visible || (e.target as Element | null)?.closest?.(INTERACTIVE)) return;
      const pad = 12;
      if (e.clientX < r.x0 - pad || e.clientX > r.x1 + pad || e.clientY < r.y0 - pad || e.clientY > r.y1 + pad) return;
      const side = e.clientX < (r.x0 + r.x1) / 2 ? -1 : 1;
      kickProduct({ spin: side * 7.5, hop: 1.2, wobble: 1 });
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onDown);
  }, [enabled]);
}
