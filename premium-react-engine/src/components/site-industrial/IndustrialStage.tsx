"use client";

import { MutableRefObject, ReactNode, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { SceneTelemetryBridge } from "@/engine/SceneTelemetryBridge";
import { WebGLErrorBoundary } from "@/engine/WebGLErrorBoundary";
import { BackdropQuad, BackdropState } from "@/engine/site/StageBackdrop";
import { dprBudget, FrameGovernor } from "@/engine/site/FrameGovernor";
import type { StoryScrollState } from "@/engine/site/useStoryScroll";
import type { CryoVariantId } from "@/components/lab-criogenico/cryoConfig";
import { ColdNumber } from "./ColdNumber";
import { HeatTrail } from "./heatTrail";
import { createBlendedEnv } from "./industrialEnv";
import { IndustrialRig } from "./IndustrialRig";
import { IndustrialValve } from "./IndustrialValve";
import { IndustrialVfx } from "./IndustrialVfx";
import type { IndustrialWorld } from "./world";

const HDRI = "/hdr/studio_small_09_512.hdr";

/** Ambiente misturado e luzes diretas que acompanham a temperatura. */
function DynamicLight({ world }: { world: MutableRefObject<IndustrialWorld> }) {
  const { gl, scene } = useThree();
  const hdr = useLoader(RGBELoader, HDRI);
  const env = useMemo(() => createBlendedEnv(gl, hdr), [gl, hdr]);
  const key = useRef<THREE.DirectionalLight>(null);
  const back = useRef<THREE.DirectionalLight>(null);
  useEffect(() => {
    scene.environment = env.texture;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [scene, env]);
  useFrame(() => {
    const w = world.current;
    env.blend(w.dark);
    scene.environmentRotation.y = w.env;
    if (key.current) {
      key.current.intensity = 0.8 * (1 - w.dark) + 0.12;
      key.current.position.set(Math.sin(w.env * 0.5) * 3, 5, 3.4);
    }
    if (back.current) back.current.intensity = 0.4 + 3.4 * w.back;
  });
  return (
    <>
      <directionalLight ref={key} color="#fffdf9" />
      <directionalLight ref={back} position={[-1.6, 2.6, -3.4]} color="#b9dcff" />
    </>
  );
}

function FirstFrames({ onReady }: { onReady: () => void }) {
  const n = useRef(0);
  const { gl, scene, camera } = useThree();
  useFrame(() => {
    n.current += 1;
    // Compila também o que começa oculto (corte, geada, fluxo) antes de abrir a cortina.
    if (n.current === 1) {
      const hidden: THREE.Object3D[] = [];
      scene.traverse((o) => {
        if (!o.visible) {
          hidden.push(o);
          o.visible = true;
        }
      });
      gl.compile(scene, camera);
      hidden.forEach((o) => (o.visible = false));
    }
    if (n.current === 4) onReady();
  });
  return null;
}

interface StageProps {
  world: MutableRefObject<IndustrialWorld>;
  storyRef: MutableRefObject<StoryScrollState>;
  backdrop: MutableRefObject<BackdropState>;
  heat: HeatTrail;
  variant: CryoVariantId;
  paused: boolean;
  introStart: boolean;
  reducedMotion: boolean;
  onFrame: (w: IndustrialWorld) => void;
  onReady: () => void;
  fallback: ReactNode;
}

const fontFrom = () => getComputedStyle(document.querySelector(".site-industrial") ?? document.body).fontFamily || "sans-serif";

/** Um único Canvas para a página inteira: fundo, número, válvula, luz e efeitos. */
export function IndustrialStage(p: StageProps) {
  const phone = p.variant === "mobile";
  const budget = useMemo(() => dprBudget(phone, "high"), [phone]);
  return (
    <WebGLErrorBoundary fallback={p.fallback}>
      <Canvas
        dpr={budget.start}
        frameloop={p.paused ? "never" : "demand"}
        camera={{ position: [0, 1, 4], fov: 30, near: 0.02, far: 40 }}
        gl={{ alpha: false, antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.98 }}
        className="!pointer-events-none h-full w-full"
        aria-hidden
      >
        <BackdropQuad state={p.backdrop} />
        <FrameGovernor paused={p.paused} dprMin={budget.min} dprMax={budget.max} dprStart={budget.start} />
        <Suspense fallback={null}>
          <IndustrialRig world={p.world} storyRef={p.storyRef} heat={p.heat} introStart={p.introStart} reducedMotion={p.reducedMotion} onFrame={p.onFrame} />
          <DynamicLight world={p.world} />
          <ColdNumber world={p.world} fontFrom={fontFrom} />
          <IndustrialValve variant={p.variant} world={p.world} heat={p.heat} reducedMotion={p.reducedMotion} />
          <IndustrialVfx world={p.world} compact={phone} reducedMotion={p.reducedMotion} />
          <FirstFrames onReady={p.onReady} />
        </Suspense>
        <SceneTelemetryBridge />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
