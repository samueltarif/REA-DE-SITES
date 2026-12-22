"use client";

import { MutableRefObject, ReactNode, Suspense, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { defaultRig, StageRig } from "./stageRig";
import { QUALITY_PROFILES } from "@/engine/qualityController";
import { SceneTelemetryBridge, TelemetrySnapshot } from "@/engine/SceneTelemetryBridge";
import { WebGLErrorBoundary } from "@/engine/WebGLErrorBoundary";
import { useQualityStore } from "@/hooks/useQualityStore";
import { SafeInsets } from "./framing";
import { EnvWarmup } from "./EnvWarmup";
import { FramingRequest, StageCamera } from "./StageCamera";

/** Ambiente de estúdio do palco: genérico, sem nada específico de um produto. */
export interface StageLighting {
  hdri: string;
  bgHex: string;
  fogHex: string;
  envIntensity: number;
  exposure: number;
  isDark: boolean;
  accentHex?: string;
  /** Rig opcional (Site 02+): sem ele valem exatamente as luzes e sombras originais do Site 01. */
  rig?: StageRig;
}

export type { StageRig };

interface ProductStageProps {
  lighting: StageLighting;
  /** HDRIs secundários pré-aquecidos após a carga (somente quando a rede/dispositivo permite). */
  warmHdris?: string[];
  framingRef: MutableRefObject<FramingRequest>;
  insets: SafeInsets;
  commandNonce: number;
  reducedMotion: boolean;
  /** Algo se move: a sombra de contato passa a ser atualizada a cada quadro. */
  moving: boolean;
  showContactShadows: boolean;
  shadowKey: string;
  isPageHidden: boolean;
  onTelemetry: (snap: TelemetrySnapshot) => void;
  fallback: ReactNode;
  children: ReactNode;
}

function StudioFallbackEnv() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer intensity={2.2} position={[0, 5, 2]} scale={[6, 3, 1]} color="#ffffff" />
      <Lightformer intensity={1.1} position={[-4, 2, -2]} scale={[3, 4, 1]} color="#dfd2ff" />
    </Environment>
  );
}

/** Marca o HDRI como pronto quando o Suspense o libera. */
function EnvReady({ url, onReady }: { url: string; onReady: (url: string) => void }) {
  useEffect(() => onReady(url), [url, onReady]);
  return null;
}

/**
 * Troca de HDRI sem recompilar shaders: enquanto o novo carrega, o anterior continua aplicado
 * (o ambiente provisório de Lightformers só aparece na primeira carga).
 */
export function StageEnvironment({ hdri, intensity }: { hdri: string; intensity: number }) {
  const [ready, setReady] = useState<string | null>(null);
  const keep = ready ? <Environment files={ready} environmentIntensity={intensity} /> : <StudioFallbackEnv />;
  return (
    <Suspense fallback={keep}>
      <Environment files={hdri} environmentIntensity={intensity} />
      <EnvReady url={hdri} onReady={setReady} />
    </Suspense>
  );
}

/** Névoa e exposição atualizadas sem recriar objetos; a névoa acompanha a distância da câmera. */
function StageAtmosphere({ lighting }: { lighting: StageLighting }) {
  const { scene, gl, camera, controls } = useThree();
  const fog = useMemo(() => new THREE.Fog(lighting.fogHex, 4.2, 10.5), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    scene.fog = fog;
    return () => {
      scene.fog = null;
    };
  }, [scene, fog]);
  useEffect(() => {
    fog.color.set(lighting.fogHex);
    gl.toneMappingExposure = lighting.exposure;
  }, [fog, gl, lighting.fogHex, lighting.exposure]);
  useFrame(() => {
    const target = (controls as unknown as { target?: THREE.Vector3 } | null)?.target;
    const d = target ? camera.position.distanceTo(target) : 3.5;
    fog.near = d + 0.9;
    fog.far = d + 7.5;
  });
  return null;
}

/**
 * Sombra de contato sem remontagem: remontar, ou mudar cor/resolução, recria render targets (vazamento e travadas).
 * Atualiza a cada quadro só enquanto algo se move e por um curto intervalo após mudanças de cena.
 */
function useShadowBurst(moving: boolean, shadowKey: string): boolean {
  const [burst, setBurst] = useState(true);
  useEffect(() => {
    if (moving) return;
    setBurst(true);
    const id = window.setTimeout(() => setBurst(false), 700);
    return () => window.clearTimeout(id);
  }, [moving, shadowKey]);
  return moving || burst;
}

export function ProductStage(p: ProductStageProps) {
  const effectiveTier = useQualityStore((s) => s.effectiveTier);
  const profile = QUALITY_PROFILES[effectiveTier];
  const { lighting } = p;
  const dark = lighting.isDark;
  const liveShadow = useShadowBurst(p.moving, p.shadowKey);
  const rig = lighting.rig ?? defaultRig(dark, lighting.accentHex);

  return (
    <WebGLErrorBoundary fallback={p.fallback}>
      <Canvas
        shadows={profile.shadows}
        dpr={profile.dprRange}
        frameloop={p.isPageHidden ? "never" : "always"}
        camera={{ position: [0, 0.9, 3.6], fov: 30, near: 0.08, far: 60 }}
        gl={{
          antialias: profile.tier !== "economic",
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: lighting.exposure,
        }}
        className="h-full w-full touch-none"
      >
        <color attach="background" args={[lighting.bgHex]} />
        <StageAtmosphere lighting={lighting} />
        <StageEnvironment hdri={lighting.hdri} intensity={lighting.envIntensity * profile.envIntensityMultiplier} />
        {p.warmHdris && p.warmHdris.length > 0 && <EnvWarmup urls={p.warmHdris} />}

        <directionalLight
          position={rig.key.pos}
          intensity={rig.key.intensity}
          color={rig.key.color}
          castShadow={profile.shadows}
          shadow-mapSize={profile.tier === "ultra" ? [2048, 2048] : [1024, 1024]}
          shadow-camera-left={-2.6}
          shadow-camera-right={2.6}
          shadow-camera-top={2.8}
          shadow-camera-bottom={-1.8}
          shadow-bias={-0.0004}
        />
        <directionalLight position={rig.fill.pos} intensity={rig.fill.intensity} color={rig.fill.color} />
        <spotLight position={rig.rim.pos} intensity={rig.rim.intensity} color={rig.rim.color} angle={rig.rim.angle} penumbra={0.9} />
        <ambientLight intensity={rig.ambient.intensity} color={rig.ambient.color} />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow>
          <circleGeometry args={[5.5, 48]} />
          <shadowMaterial transparent opacity={rig.shadowOpacity} color={rig.shadowColor} />
        </mesh>

        <Suspense fallback={null}>
          {p.children}
          {/* Sempre montada (desmontar vaza render targets do drei); oculta zera a opacidade. */}
          <ContactShadows
            frames={liveShadow ? Infinity : 1}
            position={[0, -0.003, 0]}
            opacity={p.showContactShadows ? rig.contactOpacity : 0}
            scale={4.6}
            blur={1.35}
            far={1.85}
            resolution={512}
            color={rig.contactColor}
          />
        </Suspense>

        <StageCamera framingRef={p.framingRef} insets={p.insets} commandNonce={p.commandNonce} reducedMotion={p.reducedMotion} />
        <SceneTelemetryBridge onSample={p.onTelemetry} />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
