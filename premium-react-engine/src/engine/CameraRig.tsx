"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { CameraControls } from "@react-three/drei";

export interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const SODA_CAN_CAMERA_PRESETS: readonly CameraPreset[] = [
  {
    id: "hero",
    label: "Hero",
    position: [1.85, 0.65, 2.95],
    target: [0, 0.02, 0],
  },
  {
    id: "front",
    label: "Frontal",
    position: [0, 0.08, 3.05],
    target: [0, 0.02, 0],
  },
  {
    id: "label",
    label: "Detalhe Rótulo",
    position: [0.42, -0.05, 1.48],
    target: [0, -0.04, 0],
  },
  {
    id: "tab",
    label: "Topo / Anel",
    position: [0.75, 1.65, 1.05],
    target: [0, 0.62, 0],
  },
  {
    id: "back",
    label: "Verso / Nutricional",
    position: [0, 0.15, -2.55],
    target: [0, 0.02, 0],
  },
] as const;

interface CameraRigProps {
  preset: CameraPreset;
  resetToken: number;
  floorMesh?: THREE.Mesh | null;
}

/**
 * Controlled camera rig derived from Suburbia's CameraControls workflow.
 * Supports smooth transitions between product presets and user orbit/zoom.
 */
export function CameraRig({ preset, resetToken, floorMesh }: CameraRigProps) {
  const controlsRef = useRef<CameraControls>(null);

  useEffect(() => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;

    ctrl.setTarget(...preset.target, true);
    ctrl.setPosition(...preset.position, true);
  }, [preset, resetToken]);

  function handleControlStart() {
    const ctrl = controlsRef.current;
    if (!ctrl || !floorMesh || ctrl.colliderMeshes.length > 0) return;
    ctrl.colliderMeshes = [floorMesh];
  }

  return (
    <CameraControls
      ref={controlsRef}
      minDistance={1.05}
      maxDistance={5.5}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI * 0.56}
      onStart={handleControlStart}
    />
  );
}
