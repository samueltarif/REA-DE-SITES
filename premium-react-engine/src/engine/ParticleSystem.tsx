"use client";

import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

export type ParticleFlowMode = "rise" | "swirl" | "suspend";

export interface ParticleSystemProps {
  count?: number;
  speed?: number;
  particleSize?: number;
  opacity?: number;
  color?: string;
  followBodyBackground?: boolean;
  repeat?: boolean;
  reducedMotion?: boolean;
  mode?: ParticleFlowMode;
}

const dummy = new THREE.Object3D();

function seededUnit(index: number, salt: number): number {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function ParticleSystem({
  count = 240,
  speed = 2,
  particleSize = 0.05,
  opacity = 0.5,
  color = "#ffffff",
  followBodyBackground = false,
  repeat = true,
  reducedMotion = false,
  mode = "rise",
}: ParticleSystemProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const speedsRef = useRef<Float32Array>(new Float32Array(count));
  const phasesRef = useRef<Float32Array>(new Float32Array(count));

  const geometry = useMemo(
    () => new THREE.SphereGeometry(particleSize, 14, 14),
    [particleSize],
  );

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        transparent: true,
        opacity,
        roughness: 0.2,
        metalness: 0.1,
      }),
    [color, opacity],
  );

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    speedsRef.current = new Float32Array(count);
    phasesRef.current = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      dummy.position.set(
        (seededUnit(i, 1) - 0.5) * 8,
        (seededUnit(i, 2) - 0.5) * 8,
        (seededUnit(i, 3) - 0.5) * 8,
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      speedsRef.current[i] = 0.06 + seededUnit(i, 4) * 0.24;
      phasesRef.current[i] = seededUnit(i, 5) * Math.PI * 2;
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    if (followBodyBackground && typeof document !== "undefined") {
      const bodyBg = document.body.style.backgroundColor;
      if (bodyBg) material.color.set(bodyBg);
    }

    if (reducedMotion || mode === "suspend") return;

    const clampedDelta = Math.min(delta, 0.05);
    const stepScale = clampedDelta * speed;
    const elapsed = state.clock.elapsedTime;

    for (let i = 0; i < count; i++) {
      mesh.getMatrixAt(i, dummy.matrix);
      dummy.position.setFromMatrixPosition(dummy.matrix);

      dummy.position.y += speedsRef.current[i] * stepScale * 2.5;
      if (mode === "swirl") {
        dummy.position.x +=
          Math.sin(elapsed * 1.4 + phasesRef.current[i]) * clampedDelta * 0.35;
      }

      if (dummy.position.y > 4 && repeat) {
        dummy.position.y = -2.5;
        dummy.position.x = (seededUnit(i, elapsed + 1) - 0.5) * 8;
        dummy.position.z = (seededUnit(i, elapsed + 2) - 0.5) * 6;
      }

      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      key={count}
      args={[geometry, material, count]}
      position={[0, 0, 0]}
    />
  );
}
