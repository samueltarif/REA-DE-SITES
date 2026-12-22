"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";

import { PBR_COMPARISON_PRESETS } from "@/engine/materialRegistry";
import { ParticleFlowMode, ParticleSystem } from "@/engine/ParticleSystem";
import { QUALITY_PROFILES } from "@/engine/qualityController";
import {
  SceneTelemetryBridge,
  TelemetrySnapshot,
} from "@/engine/SceneTelemetryBridge";
import {
  DefaultWebGLFallback,
  WebGLErrorBoundary,
} from "@/engine/WebGLErrorBoundary";
import { useQualityStore } from "@/hooks/useQualityStore";

export interface RenderingLabSceneProps {
  hdriFile: "/hdr/lobby.hdr" | "/hdr/field.hdr";
  envIntensity: number;
  shadowsEnabled: boolean;
  particleCount: number;
  particleSpeed: number;
  particleOpacity: number;
  particleMode: ParticleFlowMode;
  particleColor: string;
  forceReducedMotion: boolean;
  simulateNoWebGL: boolean;
  onTelemetry: (snapshot: TelemetrySnapshot) => void;
}

export function RenderingLabScene(props: RenderingLabSceneProps) {
  const effectiveTier = useQualityStore((s) => s.effectiveTier);
  const systemReduced = useQualityStore((s) => s.reducedMotion);
  const profile = QUALITY_PROFILES[effectiveTier];

  if (props.simulateNoWebGL) {
    return (
      <DefaultWebGLFallback reason="Simulação manual de contingência sem WebGL." />
    );
  }

  const effectiveParticles = Math.max(
    12,
    Math.round(props.particleCount * profile.particleMultiplier),
  );
  const reducedMotion = props.forceReducedMotion || systemReduced;
  const useShadows = props.shadowsEnabled && profile.shadows;

  return (
    <WebGLErrorBoundary>
      <Canvas
        shadows={useShadows}
        dpr={profile.dprRange}
        gl={{ antialias: true }}
        camera={{ position: [0, 1.35, 8.4], fov: 40 }}
      >
        <color attach="background" args={["#0b1220"]} />
        <Suspense fallback={null}>
          <Environment
            files={props.hdriFile}
            environmentIntensity={
              props.envIntensity * profile.envIntensityMultiplier
            }
          />
          <directionalLight
            castShadow={useShadows}
            position={[3.5, 5, 3]}
            intensity={2.1}
          />
          <ambientLight intensity={0.35} />

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.84, 0]} receiveShadow>
            <planeGeometry args={[12, 6]} />
            <meshStandardMaterial color="#172033" roughness={0.55} metalness={0.15} />
          </mesh>

          <group position={[0, -0.15, 0]}>
            {PBR_COMPARISON_PRESETS.map((preset, index) => {
              const x = (index - (PBR_COMPARISON_PRESETS.length - 1) / 2) * 1.18;
              return (
                <group key={preset.id} position={[x, 0, 0]}>
                  <mesh castShadow receiveShadow position={[0, 0.38, 0]}>
                    <sphereGeometry args={[0.36, 36, 36]} />
                    <meshPhysicalMaterial
                      color={preset.color}
                      metalness={preset.metalness}
                      roughness={preset.roughness}
                      transmission={preset.transmission ?? 0}
                      ior={preset.ior ?? 1.5}
                      envMapIntensity={preset.envMapIntensity ?? 1}
                    />
                  </mesh>
                  <mesh castShadow receiveShadow position={[0, -0.35, 0]}>
                    <cylinderGeometry args={[0.34, 0.38, 0.52, 36]} />
                    <meshPhysicalMaterial
                      color={preset.color}
                      metalness={preset.metalness}
                      roughness={preset.roughness}
                      transmission={preset.transmission ?? 0}
                      ior={preset.ior ?? 1.5}
                      envMapIntensity={preset.envMapIntensity ?? 1}
                    />
                  </mesh>
                </group>
              );
            })}
          </group>

          <ParticleSystem
            count={effectiveParticles}
            speed={props.particleSpeed}
            opacity={props.particleOpacity}
            color={props.particleColor}
            mode={props.particleMode}
            reducedMotion={reducedMotion}
          />

          {useShadows ? (
            <ContactShadows
              position={[0, -0.82, 0]}
              opacity={0.5}
              scale={10}
              blur={2}
              far={3}
            />
          ) : null}

          <OrbitControls
            makeDefault
            enableDamping
            minDistance={2.5}
            maxDistance={12}
          />
          <SceneTelemetryBridge onSample={props.onTelemetry} />
        </Suspense>
      </Canvas>
    </WebGLErrorBoundary>
  );
}
