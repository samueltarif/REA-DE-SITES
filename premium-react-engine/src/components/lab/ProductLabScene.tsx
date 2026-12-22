"use client";

import { Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment } from "@react-three/drei";

import { SodaCan } from "@/components/SodaCan";
import { CameraPreset, CameraRig } from "@/engine/CameraRig";
import { Hotspot } from "@/engine/Hotspot";
import { FizziFlavorId } from "@/engine/materialRegistry";
import { QUALITY_PROFILES } from "@/engine/qualityController";
import {
  SceneTelemetryBridge,
  TelemetrySnapshot,
} from "@/engine/SceneTelemetryBridge";
import { WebGLErrorBoundary } from "@/engine/WebGLErrorBoundary";
import { useQualityStore } from "@/hooks/useQualityStore";

export type LightingPresetId = "lobby" | "field" | "dramatic";

export interface ProductLabSceneProps {
  flavor: FizziFlavorId;
  lightingPreset: LightingPresetId;
  preset: CameraPreset;
  resetToken: number;
  metalRoughness: number;
  metalness: number;
  labelRoughness: number;
  wireframe: boolean;
  showHotspots: boolean;
  onSelectPresetId: (presetId: string) => void;
  onTelemetry: (snapshot: TelemetrySnapshot) => void;
}

export function ProductLabScene({
  flavor,
  lightingPreset,
  preset,
  resetToken,
  metalRoughness,
  metalness,
  labelRoughness,
  wireframe,
  showHotspots,
  onSelectPresetId,
  onTelemetry,
}: ProductLabSceneProps) {
  const [floorMesh, setFloorMesh] = useState<THREE.Mesh | null>(null);
  const floorRef = useRef<THREE.Mesh | null>(null);
  const effectiveTier = useQualityStore((s) => s.effectiveTier);
  const profile = QUALITY_PROFILES[effectiveTier];

  const envFile =
    lightingPreset === "field" ? "/hdr/field.hdr" : "/hdr/lobby.hdr";
  const envIntensity =
    lightingPreset === "dramatic"
      ? 0.9 * profile.envIntensityMultiplier
      : 1.35 * profile.envIntensityMultiplier;

  return (
    <WebGLErrorBoundary>
      <Canvas
        shadows={profile.shadows}
        dpr={profile.dprRange}
        gl={{ antialias: true }}
        camera={{ position: preset.position, fov: 36 }}
      >
        <color
          attach="background"
          args={[lightingPreset === "dramatic" ? "#0b1120" : "#111827"]}
        />
        <Suspense fallback={null}>
          <Environment
            files={envFile}
            environmentIntensity={envIntensity}
            environmentRotation={[0, 1.4, 0]}
          />
          <directionalLight
            castShadow={profile.shadows}
            position={[3, 4, 3]}
            intensity={lightingPreset === "dramatic" ? 2.6 : 1.7}
          />
          <ambientLight
            intensity={lightingPreset === "dramatic" ? 0.25 : 0.45}
          />
          <SodaCan
            flavor={flavor}
            scale={2.0}
            metalRoughness={metalRoughness}
            metalness={metalness}
            labelRoughness={labelRoughness}
            wireframe={wireframe}
          />
          {showHotspots ? (
            <group>
              <Hotspot
                position={[0.25, 0.72, 0.12]}
                label="Anel / Abertura"
                active={preset.id === "tab"}
                onSelect={() => onSelectPresetId("tab")}
              />
              <Hotspot
                position={[0.42, 0.02, 0.18]}
                label="Rótulo PBR"
                active={preset.id === "label"}
                onSelect={() => onSelectPresetId("label")}
              />
              <Hotspot
                position={[-0.36, -0.52, 0.22]}
                label="Base Alumínio"
                active={preset.id === "hero"}
                onSelect={() => onSelectPresetId("hero")}
              />
            </group>
          ) : null}
          {profile.shadows ? (
            <ContactShadows
              position={[0, -0.76, 0]}
              opacity={0.45}
              scale={6}
              blur={2.2}
              far={2}
            />
          ) : null}
          <mesh
            ref={(node) => {
              floorRef.current = node;
              if (node && floorMesh !== node) setFloorMesh(node);
            }}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.77, 0]}
            visible={false}
          >
            <planeGeometry args={[20, 20]} />
            <meshBasicMaterial />
          </mesh>
          <CameraRig
            preset={preset}
            resetToken={resetToken}
            floorMesh={floorRef.current}
          />
          <SceneTelemetryBridge onSample={onTelemetry} />
        </Suspense>
      </Canvas>
    </WebGLErrorBoundary>
  );
}
