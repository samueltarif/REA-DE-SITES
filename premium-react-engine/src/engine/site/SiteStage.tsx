"use client";

import { MutableRefObject, ReactNode, Suspense, useEffect, useMemo } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { QUALITY_PROFILES } from "@/engine/qualityController";
import { SceneTelemetryBridge } from "@/engine/SceneTelemetryBridge";
import { WebGLErrorBoundary } from "@/engine/WebGLErrorBoundary";
import { BackdropQuad, BackdropState } from "./StageBackdrop";
import { dprBudget, FrameGovernor } from "./FrameGovernor";
import { LightPanel, SiteEnvironment } from "./SiteEnvironment";
import { useQualityStore } from "@/hooks/useQualityStore";

export interface SiteStageLook {
  hdri: string;
  envIntensity: number;
  exposure: number;
  /** Cor inicial da névoa (depois sincronizada com o fundo da página pela cena). */
  fogHex: string;
  /** Placas de luz refletidas (metal e vidro). */
  panels: LightPanel[];
  /** Sombra de contato: opacidade, desfoque e alcance. */
  shadow: { opacity: number; blur: number; far: number; color: string };
}

interface SiteStageProps {
  look: SiteStageLook;
  /** A névoa criada aqui é exposta para a cena sincronizar a cor com o fundo da página. */
  fogRef: MutableRefObject<THREE.Fog | null>;
  /** Fundo desenhado na própria cena (cores escritas pela cena a cada quadro). */
  backdrop: MutableRefObject<BackdropState>;
  paused: boolean;
  /** Celular (telas densas): define o orçamento de DPR do governador de quadros. */
  phone: boolean;
  /** Luzes da narrativa (ex.: StoryLights). */
  lights: ReactNode;
  fallback: ReactNode;
  children: ReactNode;
}

function Atmosphere({ look, fogRef }: { look: SiteStageLook; fogRef: MutableRefObject<THREE.Fog | null> }) {
  const { scene, gl } = useThree();
  const fog = useMemo(() => new THREE.Fog(look.fogHex, 5, 14), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    scene.fog = fog;
    fogRef.current = fog;
    gl.toneMappingExposure = look.exposure;
    return () => {
      scene.fog = null;
      fogRef.current = null;
    };
  }, [scene, gl, fog, fogRef, look.exposure]);
  return null;
}

/**
 * Palco persistente de um site: UM Canvas fixo atrás de todo o conteúdo, que vive a página inteira
 * (sem remontar entre seções). O fundo é desenhado na cena com as mesmas cores da página, de ponta
 * a ponta (sem retângulo nem moldura), e o vidro refrata esse fundo.
 * Sombras direcionais ficam desligadas de propósito: mudar `shadows` em tempo real recompila
 * shaders; o aterramento vem da sombra de contato. Quadros sob demanda (FrameGovernor): cadência
 * plena em atividade, cadência de repouso quando parado e DPR adaptativo dentro do orçamento do aparelho.
 */
export function SiteStage({ look, fogRef, backdrop, paused, phone, lights, fallback, children }: SiteStageProps) {
  const tier = useQualityStore((s) => s.effectiveTier);
  const profile = QUALITY_PROFILES[tier];
  const budget = useMemo(() => dprBudget(phone, tier), [phone, tier]);
  return (
    <WebGLErrorBoundary fallback={fallback}>
      <Canvas
        dpr={budget.start}
        frameloop={paused ? "never" : "demand"}
        camera={{ position: [0, 1, 4], fov: 30, near: 0.05, far: 60 }}
        gl={{
          alpha: false,
          antialias: tier !== "economic",
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: look.exposure,
        }}
        className="!pointer-events-none h-full w-full"
        aria-hidden
      >
        <Atmosphere look={look} fogRef={fogRef} />
        <BackdropQuad state={backdrop} />
        <FrameGovernor paused={paused} dprMin={budget.min} dprMax={budget.max} dprStart={budget.start} />
        {lights}
        <Suspense fallback={null}>
          <SiteEnvironment hdri={look.hdri} intensity={look.envIntensity * profile.envIntensityMultiplier} panels={look.panels} />
          {children}
          <ContactShadows
            frames={Infinity}
            position={[0, -0.003, 0]}
            opacity={look.shadow.opacity}
            scale={4.6}
            blur={look.shadow.blur}
            far={look.shadow.far}
            resolution={phone ? 192 : 256}
            color={look.shadow.color}
          />
        </Suspense>
        <SceneTelemetryBridge />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
