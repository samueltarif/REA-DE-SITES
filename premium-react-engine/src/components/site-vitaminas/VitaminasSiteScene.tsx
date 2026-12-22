"use client";

import { MutableRefObject, useCallback, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { ProgressDriver } from "@/engine/product/progressDriver";
import { sampleColor, StoryKey, StoryPose } from "@/engine/site/scrollStory";
import { measureScreenRect, useProductTouch } from "@/engine/site/productRect";
import { ScrollStoryRig } from "@/engine/site/ScrollStoryRig";
import { BackdropState, TypePlane } from "@/engine/site/StageBackdrop";
import type { StoryScrollState } from "@/engine/site/useStoryScroll";
import { MODEL_VARIANTS, VariantId } from "@/components/lab-vitaminas/vitaminasConfig";
import { ManualFlags } from "@/components/lab-vitaminas/vitaminasDemoTimeline";
import { BoxProvider, VitaminasModel } from "@/components/lab-vitaminas/VitaminasModel";
import { PRODUCT_NODES } from "@/components/lab-vitaminas/vitaminasProductSpec";
import { tuneSiteMaterials, VFX_TUNING } from "./siteLook";
import { createSiteMotion } from "./siteMotion";
import { BG_STOPS, GLOW_STOPS } from "./siteStory";

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const fontFrom = () => document.querySelector<HTMLElement>(".font-display");
const TYPE_HERO: [string, string] = ["#dccbf3", "#e9d6ef"];
const TYPE_FINAL: [string, string] = ["#c3a6ec", "#b4234f"];
const NO_FLAGS: ManualFlags = { spinning: false, lidOpen: false, exploded: false, dispersed: false };
const noop = () => {};

interface VitaminasSiteSceneProps {
  variantId: VariantId;
  driver: ProgressDriver;
  storyRef: MutableRefObject<StoryScrollState>;
  keysRef: MutableRefObject<StoryKey[]>;
  fogRef: MutableRefObject<THREE.Fog | null>;
  backdrop: MutableRefObject<BackdropState>;
  reducedMotion: boolean;
  introStart: boolean;
  /** Recebe as cores da página (fundo e brilho) já interpoladas para a posição atual. */
  paint: (bg: THREE.Color, glow: THREE.Color, s: number, pose: StoryPose) => void;
  onReady: () => void;
}

/** Avisa a página depois que alguns quadros completos foram desenhados (cortina pode sair). */
function FirstFrames({ onReady }: { onReady: () => void }) {
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 2) onReady();
  });
  return null;
}

/** Mede o retângulo do produto na tela depois da pose do quadro (frasco, tampa e frutas). */
function ProductRectProbe({ productRef }: { productRef: MutableRefObject<THREE.Group | null> }) {
  const { camera, size } = useThree();
  const parts = useRef<(THREE.Object3D | null)[]>([]);
  useFrame(() => {
    const root = productRef.current;
    if (!root) return;
    if (!parts.current.length) {
      const get = (n: string) => root.getObjectByName(n) ?? null;
      const found = [get(PRODUCT_NODES.jarMesh), get(PRODUCT_NODES.lidPivot), get(PRODUCT_NODES.labelPivot), get(PRODUCT_NODES.fruitsGroup)];
      if (found[0]) parts.current = found;
      else return;
    }
    measureScreenRect(parts.current, camera, size.width, size.height);
  });
  return null;
}

/**
 * Cena do site: o MESMO modelo e os mesmos VFX do laboratório (VitaminasModel + VitaminasVfx),
 * dirigidos pelo ProgressDriver, que por sua vez é dirigido pela rolagem (GSAP ScrollTrigger).
 */
export function VitaminasSiteScene(p: VitaminasSiteSceneProps) {
  const productRef = useRef<THREE.Group>(null);
  const boxRef = useRef<BoxProvider>(() => null);
  const bg = useRef(new THREE.Color());
  const glow = useRef(new THREE.Color());
  const tmp = useRef(new THREE.Color());
  const sNow = useRef(0);
  const { driver, fogRef, paint, backdrop } = p;
  const rmRef = useRef(p.reducedMotion);
  rmRef.current = p.reducedMotion;
  const motion = useMemo(() => createSiteMotion(() => sNow.current, rmRef), []);
  useProductTouch(!p.reducedMotion);

  const onSample = useCallback(
    (pose: StoryPose, s: number) => {
      if (driver.mode !== "pause" || Math.abs(driver.t - pose.t) > 1e-5) driver.setProgress(pose.t);
      sampleColor(BG_STOPS, s, bg.current, tmp.current);
      sampleColor(GLOW_STOPS, s, glow.current, tmp.current);
      const fog = fogRef.current;
      if (fog) {
        fog.color.copy(bg.current);
        fog.near = pose.dist + 1.4;
        fog.far = pose.dist + 9;
      }
      const b = backdrop.current;
      b.bg.copy(bg.current);
      b.glow.copy(glow.current);
      b.cx = 0.5 + pose.shiftX;
      b.cy = 0.5 + pose.shiftY + 0.04;
      sNow.current = s;
      paint(bg.current, glow.current, s, pose);
    },
    [driver, fogRef, paint, backdrop],
  );

  return (
    <>
      <ScrollStoryRig
        keysRef={p.keysRef}
        storyRef={p.storyRef}
        productRef={productRef}
        reducedMotion={p.reducedMotion}
        introSec={2.6}
        introStart={p.introStart}
        onSample={onSample}
      />
      <group ref={productRef}>
        <VitaminasModel
          modelUrl={MODEL_VARIANTS[p.variantId].url}
          wireframe={false}
          componentFilter="todos"
          isDarkEnv={false}
          flags={NO_FLAGS}
          reducedMotion={p.reducedMotion}
          driver={p.driver}
          boxRef={boxRef}
          onProgress={noop}
          onMovingChange={noop}
          onMaterials={tuneSiteMaterials}
          motion={motion}
          vfxTuning={VFX_TUNING}
        />
      </group>
      <ProductRectProbe productRef={productRef} />
      {/* Marca gigante atrás do frasco: abertura e encerramento (refratada pelo vidro). */}
      <TypePlane text="S. Tarif" fontFrom={fontFrom} colors={TYPE_HERO} position={[0.3, 1.02, -1.7]} height={1.3} state={backdrop} fadeAt={() => clamp01(1 - sNow.current * 1.7)} />
      <TypePlane text="S. Tarif" fontFrom={fontFrom} colors={TYPE_FINAL} position={[0, 1.08, -1.9]} height={1.55} state={backdrop} fadeAt={() => clamp01((sNow.current - 7.3) * 1.5)} />
      <FirstFrames onReady={p.onReady} />
    </>
  );
}
