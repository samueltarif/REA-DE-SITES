"use client";

import { MutableRefObject, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { ProgressDriver } from "@/engine/product/progressDriver";
import { applyThermalToUniforms, bindFrostNoise, createCryoUniforms, evaluateThermalState } from "@/engine/vfx/cryogenicFrost";
import { CryoVfx } from "@/engine/vfx/CryoVfx";
import { getFrostNoiseTexture } from "@/engine/vfx/frostNoise";
import { CRYO_VARIANTS, CryoVariantId } from "./cryoConfig";
import { applyCryoPoseToMeshes, CryoManualControls, CryoPoseSnapshot, evaluateCryoPose } from "./cryoDemoTimeline";
import { buildCryoDecor, CryoDecor } from "./cryoMaterials";

interface CryoModelProps {
  variant: CryoVariantId;
  driver: ProgressDriver;
  manual: CryoManualControls;
  spinEnabled: boolean;
  wireframe: boolean;
  isDarkEnv: boolean;
  reducedMotion: boolean;
  valveRef: MutableRefObject<THREE.Group | null>;
  onPoseSample: (phaseLabel: string, tempCelsius: number, openFrac: number) => void;
}

export function CryoModel(p: CryoModelProps) {
  const { variant, driver, spinEnabled, wireframe, isDarkEnv, reducedMotion, valveRef, onPoseSample } = p;
  const gltf = useGLTF(CRYO_VARIANTS[variant].url);
  const rootScene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const uniforms = useMemo(() => createCryoUniforms(), []);
  const compact = variant === "mobile";

  const manualRef = useRef(p.manual);
  manualRef.current = p.manual;
  const partsRef = useRef<Map<string, THREE.Object3D>>(new Map());
  const restPosRef = useRef<Map<string, THREE.Vector3>>(new Map());
  const decorRef = useRef<CryoDecor | null>(null);
  const thermalRef = useRef(evaluateThermalState(0));
  const openRef = useRef(0);
  const cutawayRef = useRef(false);
  const smoothRef = useRef({ open: 0, explode: 0 });
  const lastEmitRef = useRef({ key: "", time: 0 });
  const elapsedRef = useRef(0);

  const { gl, camera } = useThree((s) => ({ gl: s.gl, camera: s.camera }));
  const isDarkRef = useRef(isDarkEnv);
  isDarkRef.current = isDarkEnv;

  // Troca de ambiente só ajusta uniformes e intensidades (sem recriar materiais nem recompilar).
  useEffect(() => {
    bindFrostNoise(uniforms, getFrostNoiseTexture());
    uniforms.uDark.value = isDarkEnv ? 1 : 0;
    decorRef.current?.setDark(isDarkEnv);
  }, [uniforms, isDarkEnv]);

  useEffect(() => {
    const parts = new Map<string, THREE.Object3D>();
    const restPos = new Map<string, THREE.Vector3>();
    rootScene.traverse((obj) => {
      if (obj.name && !obj.userData.frostShell) {
        parts.set(obj.name, obj);
        restPos.set(obj.name, obj.position.clone());
      }
    });
    partsRef.current = parts;
    restPosRef.current = restPos;
    const decor = buildCryoDecor(rootScene, uniforms, {
      wireframe,
      isDarkEnv: isDarkRef.current,
      fringe: !compact,
    });
    decorRef.current = decor;
    // Pré-compila gelo e cascas (invisíveis até congelar) para não travar ao surgirem.
    const hidden = [...decor.shells];
    hidden.forEach((o) => (o.visible = true));
    void gl.compileAsync(rootScene, camera).catch(() => undefined).finally(() => hidden.forEach((o) => (o.visible = false)));
    document.body.dataset.cryoReady = "1";
    return () => {
      delete document.body.dataset.cryoReady;
      decor.dispose();
      decorRef.current = null;
    };
  }, [rootScene, uniforms, wireframe, compact, gl, camera]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    if (!reducedMotion) elapsedRef.current += dt;
    driver.step(dt);
    const target: CryoPoseSnapshot = evaluateCryoPose(driver.t, driver.active, manualRef.current);
    // Comandos manuais ganham inércia (aceleração/desaceleração naturais); a demonstração já vem suavizada.
    const sm = smoothRef.current;
    const k = driver.active || reducedMotion ? 1 : 1 - Math.exp(-5.5 * dt);
    sm.open += (target.open - sm.open) * k;
    sm.explode += (target.explode - sm.explode) * (driver.active || reducedMotion ? 1 : 1 - Math.exp(-3.2 * dt));
    const pose: CryoPoseSnapshot = { ...target, open: sm.open, explode: sm.explode };

    applyCryoPoseToMeshes(partsRef.current, restPosRef.current, pose, manualRef.current.componentFilter);
    applyThermalToUniforms(uniforms, pose.thermal, elapsedRef.current);

    const decor = decorRef.current;
    if (decor) {
      const showShell = pose.thermal.freeze > 0.03 && pose.thermal.thick > 0.01;
      for (const s of decor.shells) s.visible = showShell;
    }

    thermalRef.current = pose.thermal;
    openRef.current = pose.open;
    cutawayRef.current = pose.cutaway;

    if (spinEnabled && !reducedMotion && valveRef.current && !driver.active) valveRef.current.rotation.y += dt * 0.28;

    const now = performance.now();
    const key = `${pose.thermal.phaseLabel}|${pose.thermal.tempCelsius}|${Math.round(pose.open * 100)}`;
    if (key !== lastEmitRef.current.key && now - lastEmitRef.current.time > 90) {
      lastEmitRef.current = { key, time: now };
      onPoseSample(pose.thermal.phaseLabel, pose.thermal.tempCelsius, pose.open);
    }
  });

  return (
    <group ref={valveRef}>
      <primitive object={rootScene} />
      <CryoVfx stateRef={thermalRef} openRef={openRef} cutawayRef={cutawayRef} reducedMotion={reducedMotion} isDarkEnv={isDarkEnv} compact={compact} />
    </group>
  );
}
