"use client";

import { MutableRefObject, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { applyThermalToUniforms, bindFrostNoise, createCryoUniforms } from "@/engine/vfx/cryogenicFrost";
import { getFrostNoiseTexture } from "@/engine/vfx/frostNoise";
import { applyCryoPoseToMeshes, CryoPoseSnapshot } from "@/components/lab-criogenico/cryoDemoTimeline";
import { buildCryoDecor, CryoDecor } from "@/components/lab-criogenico/cryoMaterials";
import type { CryoVariantId } from "@/components/lab-criogenico/cryoConfig";
import { damp } from "@/engine/site/scrollStory";
import { PARTS } from "./industrialContent";
import { createShadingUniforms, enhanceMaterial, ShadingUniforms } from "./valveShading";
import { HeatTrail } from "./heatTrail";
import type { IndustrialWorld } from "./world";

/** Revisao da valvula exclusiva deste site (M-F5.1): o laboratorio continua com os GLBs originais. */
const MODEL_URL: Record<CryoVariantId, string> = {
  desktop: "/models/s-tarif-industrial/s-tarif-industrial-desktop.glb",
  mobile: "/models/s-tarif-industrial/s-tarif-industrial-mobile.glb",
};
const CAP = "Corpo_Tampa_Corte";
const INNER_PARTS = new Set(["Sede_Inox", "Obturador_Bronze", "Vedacao_Obturador_PTFE", "Haste_Inox", "Junta_Castelo_PTFE", "Castelo_Bronze"]);

interface ValveProps {
  variant: CryoVariantId;
  world: MutableRefObject<IndustrialWorld>;
  heat: HeatTrail;
  reducedMotion: boolean;
}

interface Dimmer { uniform: THREE.IUniform<number>; mesh: string }

/**
 * A válvula do Site 02 (v3 revisada na M-F5.1): mesma geada e acabamentos do laboratório, posada pelo estado do
 * mundo (função da rolagem) em vez dos controles do laboratório.
 */
export function IndustrialValve({ variant, world, heat, reducedMotion }: ValveProps) {
  const gltf = useGLTF(MODEL_URL[variant]);
  const root = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const cryo = useMemo(() => createCryoUniforms(), []);
  const shading = useMemo<ShadingUniforms>(() => createShadingUniforms(), []);
  const parts = useRef(new Map<string, THREE.Object3D>());
  const rest = useRef(new Map<string, THREE.Vector3>());
  const decor = useRef<CryoDecor | null>(null);
  const dims = useRef<Dimmer[]>([]);
  const time = useRef(0);
  const pose = useRef<CryoPoseSnapshot>({ open: 0, cutaway: false, explode: 0, thermal: world.current.thermal });

  useEffect(() => {
    bindFrostNoise(cryo, getFrostNoiseTexture());
    root.traverse((o) => {
      if (!o.name || o.userData.frostShell) return;
      parts.current.set(o.name, o);
      rest.current.set(o.name, o.position.clone());
    });
    const d = buildCryoDecor(root, cryo, { wireframe: false, isDarkEnv: false, fringe: variant === "desktop" });
    const list: Dimmer[] = [];
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || o.userData.frostShell) return;
      const uniform = { value: 1 };
      list.push({ uniform, mesh: o.name });
      const cap = o.name === CAP, body = cap || o.name === "Corpo_Fundido_Nucleo";
      const inner = o.name === "Corpo_Fundido_Nucleo" ? "core" : INNER_PARTS.has(o.name) ? "part" : undefined;
      enhanceMaterial(m.material as THREE.MeshStandardMaterial, shading, { cap, body, inner, dim: uniform });
      for (const c of m.children as THREE.Mesh[]) {
        if (c.userData.frostShell) enhanceMaterial(c.material as THREE.MeshStandardMaterial, shading, { cap, body, shell: true, spigot: o.name === "Castelo_Bronze", dim: uniform });
      }
    });
    dims.current = list;
    decor.current = d;
    return () => {
      d.dispose();
      decor.current = null;
    };
  }, [root, cryo, shading, variant]);

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), w = world.current, p = pose.current;
    if (!reducedMotion) time.current += dt;
    p.open = w.open;
    p.explode = w.explode;
    p.thermal = w.thermal;
    applyCryoPoseToMeshes(parts.current, rest.current, p, "todos");
    applyThermalToUniforms(cryo, w.thermal, time.current);
    cryo.uDark.value = w.dark;
    shading.uCut.value = w.cut;
    shading.uInside.value = 1 - w.explode;
    shading.uGlow.value = w.glow * w.open;
    heat.write(shading.uHeat.value, dt);
    const cap = parts.current.get(CAP);
    if (cap) cap.visible = w.cut < 0.995;
    const d = decor.current;
    if (d) {
      const show = w.thermal.freeze > 0.03 && w.thermal.thick > 0.01;
      for (const s of d.shells) s.visible = show;
    }
    const active = w.part >= 0 ? PARTS[w.part].mesh : null;
    for (const x of dims.current) {
      const target = !active ? 1 : active.includes(x.mesh) ? 1.4 : 0.45;
      x.uniform.value = reducedMotion ? target : damp(x.uniform.value, target, 7, dt);
    }
  });

  return <primitive object={root} />;
}
