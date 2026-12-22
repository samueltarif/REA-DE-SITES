"use client";

import { MutableRefObject, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { envelopeWindow, measureBox, progressPercent, restorePoseBase, sampleEnvelope } from "@/engine/product/productPose";
import { ProgressDriver } from "@/engine/product/progressDriver";
import { ComponentFilterId } from "./vitaminasConfig";
import {
  applyDemoPose,
  applyManualPose,
  isRestWeights,
  ManualFlags,
  ManualWeights,
  stepManualWeights,
  ZERO_WEIGHTS,
} from "./vitaminasDemoTimeline";
import { applyComponentFilter, applyMaterialUpgrades, disposeMaterialsOnly, updateMaterialLook } from "./vitaminasMaterials";
import { captureProductRefs, ProductRefs } from "./vitaminasPosePaths";
import { PRODUCT_NODES } from "./vitaminasProductSpec";
import { VitaminasVfx } from "./VitaminasVfx";

export type BoxProvider = () => THREE.Box3 | null;

interface VitaminasModelProps {
  modelUrl: string;
  wireframe: boolean;
  componentFilter: ComponentFilterId;
  isDarkEnv: boolean;
  flags: ManualFlags;
  reducedMotion: boolean;
  driver: ProgressDriver;
  boxRef: MutableRefObject<BoxProvider>;
  onProgress: (pct: number) => void;
  onMovingChange: (moving: boolean) => void;
  /** Opcional (sites): ajusta os materiais criados ANTES da primeira compilação. */
  onMaterials?: (materials: THREE.Material[]) => void;
  /** Opcional (sites): camada de movimento aplicada depois da pose da demonstração, a cada quadro. */
  motion?: (refs: ProductRefs, t: number, dt: number) => void;
  /** Opcional (sites): multiplicadores dos efeitos de água (relevo e brilho das ondas). */
  vfxTuning?: { normalGain?: number; caustics?: number };
}

const include = (o: THREE.Object3D) => o.visible && o.name !== PRODUCT_NODES.waterFloor;

const targetWeights = (f: ManualFlags): ManualWeights => ({
  lid: f.lidOpen || f.dispersed ? 1 : 0,
  disperse: f.dispersed ? 1 : 0,
  explode: f.exploded ? 1 : 0,
  spin: 0,
});

/**
 * Modelo do produto com UMA única fonte de transformações por quadro (ERR-0070):
 * restaura a pose original e aplica a demonstração (t > 0) OU os controles manuais, nunca os dois.
 */
export function VitaminasModel(p: VitaminasModelProps) {
  const { scene: loaded } = useGLTF(p.modelUrl);
  const { gl, camera, scene } = useThree();
  const cloned = useMemo(() => loaded.clone(true), [loaded]);
  const refs = useMemo(() => captureProductRefs(cloned), [cloned]);
  const weights = useRef<ManualWeights>({ ...ZERO_WEIGHTS });
  const envelope = useRef<THREE.Box3[]>([]);
  const targetBox = useRef(new THREE.Box3());
  const liveBox = useRef(new THREE.Box3());
  const outBox = useRef(new THREE.Box3());
  const lastPct = useRef(-1);
  const lastMoving = useRef(false);

  const materials = useMemo(() => {
    const made = applyMaterialUpgrades(cloned);
    p.onMaterials?.(made);
    return made;
  }, [cloned]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    void gl.compileAsync?.(cloned, camera, scene).catch(() => {});
    return () => disposeMaterialsOnly(materials);
  }, [cloned, materials, gl, camera, scene]);

  useEffect(() => updateMaterialLook(materials, p.wireframe, p.isDarkEnv), [materials, p.wireframe, p.isDarkEnv]);

  // Envelope da demonstração (caixas ao longo de t) e caixa-alvo dos controles manuais.
  useEffect(() => {
    applyComponentFilter(cloned, p.componentFilter);
    envelope.current = sampleEnvelope(refs.base, cloned, (t) => applyDemoPose(refs, t), include, 24);
    restorePoseBase(refs.base);
    applyManualPose(refs, targetWeights(p.flags));
    measureBox(cloned, include, targetBox.current);
    restorePoseBase(refs.base);
  }, [cloned, refs, p.componentFilter, p.flags]);

  useEffect(() => {
    const out = outBox.current;
    p.boxRef.current = () => {
      const env = envelope.current;
      if (!env.length) return null;
      out.copy(env[0]);
      const d = p.driver;
      if (d.t > 0 || d.active) out.union(envelopeWindow(env, d.t, 0.03, 0.16));
      if (!isRestWeights(weights.current) || !isRestWeights(targetWeights(p.flags))) {
        out.union(targetBox.current).union(liveBox.current);
      }
      return out;
    };
  }, [p.boxRef, p.driver, p.flags]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const d = p.driver;
    const hold = d.t > 0 || d.active;
    weights.current = stepManualWeights(weights.current, p.flags, dt, p.reducedMotion, hold);
    const manualRest = isRestWeights(weights.current);
    d.step(dt, manualRest);

    restorePoseBase(refs.base);
    if (d.t > 0) applyDemoPose(refs, d.t);
    else if (!manualRest) applyManualPose(refs, weights.current);
    p.motion?.(refs, d.t, dt);
    if (!manualRest || d.t > 0) measureBox(cloned, include, liveBox.current);

    const pct = progressPercent(d.t);
    if (pct !== lastPct.current) {
      lastPct.current = pct;
      p.onProgress(pct);
    }
    const wanted = targetWeights(p.flags);
    const settling = Object.keys(wanted).some((k) => {
      const key = k as keyof ManualWeights;
      return key !== "spin" && wanted[key] !== weights.current[key];
    });
    const moving = d.mode === "play" || d.mode === "rewind" || settling || p.flags.spinning || weights.current.spin !== 0;
    if (moving !== lastMoving.current) {
      lastMoving.current = moving;
      p.onMovingChange(moving);
    }
  });

  return (
    <>
      <primitive object={cloned} />
      <VitaminasVfx
        root={cloned}
        jar={refs.jar}
        driver={p.driver}
        weights={weights}
        reducedMotion={p.reducedMotion}
        isDarkEnv={p.isDarkEnv}
        wireframe={p.wireframe}
        componentFilter={p.componentFilter}
        tuning={p.vfxTuning}
      />
    </>
  );
}
