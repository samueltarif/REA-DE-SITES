"use client";

import { MutableRefObject, useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { applyViewOffset, fitBoxToView, SafeInsets, ViewOffset, viewOffsetFor } from "./framing";

/**
 * Pedido de enquadramento lido a cada quadro.
 * - "fit": a câmera se afasta/aproxima ao longo de `direction` até a caixa caber na área útil.
 * - "fixed": posição e alvo explícitos (presets macro intencionais).
 */
export interface FramingRequest {
  mode: "fit" | "fixed";
  fovDeg: number;
  direction?: [number, number, number];
  position?: [number, number, number];
  target?: [number, number, number];
  getBox?: () => THREE.Box3 | null;
  margin?: number;
}

interface StageCameraProps {
  framingRef: MutableRefObject<FramingRequest>;
  insets: SafeInsets;
  /** Muda a cada comando (preset, redefinir, demonstração): reativa o enquadramento automático. */
  commandNonce: number;
  reducedMotion: boolean;
  minDistance?: number;
  maxDistance?: number;
  maxPolarAngle?: number;
}

const goalPos = new THREE.Vector3();
const goalTarget = new THREE.Vector3();
const dirV = new THREE.Vector3();
const lerpView = (a: ViewOffset, b: ViewOffset, k: number): ViewOffset => ({
  fullWidth: a.fullWidth + (b.fullWidth - a.fullWidth) * k,
  fullHeight: a.fullHeight + (b.fullHeight - a.fullHeight) * k,
  offsetX: a.offsetX + (b.offsetX - a.offsetX) * k,
  offsetY: a.offsetY + (b.offsetY - a.offsetY) * k,
  fovDeg: a.fovDeg + (b.fovDeg - a.fovDeg) * k,
});

/**
 * Câmera de palco reutilizável: OrbitControls livre para o usuário + enquadramento automático
 * que só se considera alinhado quando POSIÇÃO e ALVO convergem (corrige ERR-0066).
 */
export function StageCamera({
  framingRef,
  insets,
  commandNonce,
  reducedMotion,
  minDistance = 0.6,
  maxDistance = 16,
  maxPolarAngle = Math.PI * 0.56,
}: StageCameraProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const auto = useRef(true);
  const placed = useRef(false);
  const view = useRef<ViewOffset | null>(null);
  const { camera, size } = useThree();

  useEffect(() => {
    auto.current = true;
  }, [commandNonce]);

  useFrame((_, rawDelta) => {
    const controls = controlsRef.current;
    const cam = camera as THREE.PerspectiveCamera;
    if (!controls || !cam.isPerspectiveCamera) return;
    const req = framingRef.current;
    const dt = Math.min(rawDelta, 0.05);
    // Primeiro enquadramento: posiciona direto (a página já abre enquadrada, sem varredura com cortes).
    const k = reducedMotion || !placed.current ? 1 : 1 - Math.exp(-4.2 * dt);
    // O deslocamento óptico vale sempre (inclusive com órbita manual): a interface nunca cobre o centro.
    const goalView = viewOffsetFor(size.width, size.height, insets, req.fovDeg);
    view.current = view.current ? lerpView(view.current, goalView, k) : goalView;
    applyViewOffset(cam, size.width, size.height, view.current);
    if (!auto.current) return;
    if (req.mode === "fixed" && req.position && req.target) {
      goalPos.set(...req.position);
      goalTarget.set(...req.target);
    } else {
      const box = req.getBox?.();
      if (!box || box.isEmpty()) return;
      dirV.set(...(req.direction ?? [0, 0.1, 1]));
      const fit = fitBoxToView({
        box,
        direction: dirV,
        fovDeg: req.fovDeg,
        width: size.width,
        height: size.height,
        insets,
        margin: req.margin ?? 0.06,
        minDistance,
        maxDistance,
      });
      goalPos.copy(fit.position);
      goalTarget.copy(fit.target);
    }
    placed.current = true;
    camera.position.lerp(goalPos, k);
    controls.target.lerp(goalTarget, k);
    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={minDistance}
      maxDistance={maxDistance}
      maxPolarAngle={maxPolarAngle}
      onStart={() => {
        auto.current = false;
      }}
    />
  );
}
