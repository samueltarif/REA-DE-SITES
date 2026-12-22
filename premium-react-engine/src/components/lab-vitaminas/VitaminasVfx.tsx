"use client";

import { MutableRefObject, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { ProgressDriver } from "@/engine/product/progressDriver";
import { AmbientParticles } from "@/engine/vfx/AmbientParticles";
import { Droplets } from "@/engine/vfx/Droplets";
import { createLiquidUniforms, injectDropDrift, injectSplashFlow, injectWaterSurface } from "@/engine/vfx/liquidShaders";
import { computeRipples } from "@/engine/vfx/rippleField";
import { resolveVfxProfile, VFX_MAX } from "@/engine/vfx/vfxQuality";
import { buildPolarWaterGeometry, dampEnergy } from "@/engine/vfx/waterSurface";
import { useQualityStore } from "@/hooks/useQualityStore";
import { ComponentFilterId } from "./vitaminasConfig";
import { ManualWeights } from "./vitaminasDemoTimeline";
import { DEMO_DURATION_SEC, PRODUCT_NODES } from "./vitaminasProductSpec";
import {
  BUBBLE_VOLUME,
  createVfxState,
  DROPLET_FIELD,
  DUST_VOLUME,
  RIPPLE_EVENTS,
  RIPPLE_LIFE_T,
  vfxStateAt,
} from "./vitaminasVfxSpec";

interface VitaminasVfxProps {
  root: THREE.Object3D;
  jar: THREE.Object3D | null;
  driver: ProgressDriver;
  weights: MutableRefObject<ManualWeights>;
  reducedMotion: boolean;
  isDarkEnv: boolean;
  wireframe: boolean;
  componentFilter: ComponentFilterId;
  /** Opcional (sites): multiplicadores de relevo e brilho da água para fundos claros. */
  tuning?: { normalGain?: number; caustics?: number };
}

const SPLASH_NODES = ["Arco_Respingo_Direito", "Arco_Respingo_Esquerdo"];
const DROPS_NODE = "Agua_Gotas_Suspensas";

interface Swap {
  mesh: THREE.Mesh;
  geometry: THREE.BufferGeometry;
  material: THREE.Material | THREE.Material[];
}

/** Telemetria dos efeitos (testes automatizados e auditoria): objeto único, atualizado sem alocar. */
export interface VfxProbe {
  tier: string;
  droplets: number;
  dust: number;
  bubbles: number;
  t: number;
  open: number;
  disperse: number;
  surge: number;
  swirl: number;
  stir: number;
  rippleEnergy: number;
  floorVertices: number;
}

/**
 * Efeitos de água e partículas do laboratório: troca SÓ geometria/material da água do GLB por versões
 * com shader (mesmos nós, mesmos filtros) e adiciona gotas e partículas instanciadas.
 * Um único conjunto de uniformes é atualizado por quadro a partir do ProgressDriver.
 */
export function VitaminasVfx(p: VitaminasVfxProps) {
  const u = useMemo(() => createLiquidUniforms(), []);
  const state = useMemo(() => createVfxState(), []);
  const prev = useRef({ lid: 0, disperse: 0, explode: 0, spin: 0, stir: 0 });
  const clones = useRef<THREE.Material[]>([]);
  const probe = useRef<VfxProbe | null>(null);
  const floorVerts = useRef(0);
  const tier = useQualityStore((s) => s.effectiveTier);
  const compact = useThree((s) => s.size.width < 700);
  const profile = resolveVfxProfile(tier, compact);

  useLayoutEffect(() => {
    const swaps: Swap[] = [];
    const made: THREE.Material[] = [];
    const swap = (name: string, setup: (m: THREE.Mesh) => THREE.Material, geo?: (m: THREE.Mesh) => THREE.BufferGeometry) => {
      const mesh = p.root.getObjectByName(name) as THREE.Mesh | undefined;
      if (!mesh?.isMesh) return;
      swaps.push({ mesh, geometry: mesh.geometry, material: mesh.material });
      if (geo) mesh.geometry = geo(mesh);
      mesh.material = setup(mesh);
    };
    const cloneOf = (m: THREE.Mesh) => {
      const c = (Array.isArray(m.material) ? m.material[0] : m.material).clone();
      made.push(c);
      return c;
    };
    let polar: THREE.BufferGeometry | null = null;
    swap(
      PRODUCT_NODES.waterFloor,
      (m) => { const c = cloneOf(m); injectWaterSurface(c, u); return c; },
      (m) => {
        const dense = m.geometry.getAttribute("position").count > 2000;
        polar = buildPolarWaterGeometry(6.2, dense ? 84 : 60, dense ? 168 : 112);
        floorVerts.current = polar.getAttribute("position").count;
        return polar;
      },
    );
    let splash: THREE.Material | null = null;
    const splashMat = (m: THREE.Mesh) => {
      if (!splash) { splash = cloneOf(m); injectSplashFlow(splash, u); }
      return splash;
    };
    SPLASH_NODES.forEach((n) => swap(n, splashMat));
    swap(DROPS_NODE, (m) => { const c = cloneOf(m); injectDropDrift(c, u); return c; });
    clones.current = made;
    if (p.jar) {
      p.jar.getWorldPosition(u.uCenter.value);
      u.uCenter.value.y = 0;
    }
    return () => {
      swaps.forEach((s) => { s.mesh.geometry = s.geometry; s.mesh.material = s.material; });
      made.forEach((m) => m.dispose());
      (polar as THREE.BufferGeometry | null)?.dispose();
      clones.current = [];
    };
  }, [p.root, p.jar, u]);

  useEffect(() => {
    for (const m of clones.current) {
      const std = m as THREE.MeshPhysicalMaterial;
      std.wireframe = p.wireframe;
      const env = p.isDarkEnv ? m.userData.envDark : m.userData.envLight;
      if (typeof env === "number") std.envMapIntensity = env;
    }
  }, [p.wireframe, p.isDarkEnv, p.root]);

  useEffect(() => {
    u.uNormalGain.value = profile.normalGain * (p.tuning?.normalGain ?? 1);
    u.uCaustics.value = profile.caustics * (p.tuning?.caustics ?? 1);
  }, [u, profile.normalGain, profile.caustics, p.tuning?.normalGain, p.tuning?.caustics]);

  useEffect(() => {
    const w = window as unknown as { __sTarifVfx?: VfxProbe };
    probe.current = w.__sTarifVfx = {
      tier: "", droplets: 0, dust: 0, bubbles: 0, t: 0, open: 0, disperse: 0, surge: 0, swirl: 0, stir: 0, rippleEnergy: 0, floorVertices: 0,
    };
    return () => { delete w.__sTarifVfx; probe.current = null; };
  }, []);

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    const w = p.weights.current;
    const t = p.driver.t;
    vfxStateAt(t, w, state);
    const pv = prev.current;
    const velocity = (Math.abs(w.lid - pv.lid) + Math.abs(w.disperse - pv.disperse) + Math.abs(w.explode - pv.explode) + Math.abs(w.spin - pv.spin)) / Math.max(dt, 1e-3);
    pv.lid = w.lid; pv.disperse = w.disperse; pv.explode = w.explode; pv.spin = w.spin;
    pv.stir = dampEnergy(pv.stir, Math.min(1, velocity * 0.8), dt);
    const still = p.reducedMotion;
    u.uAmbient.value = still ? 0 : 1;
    if (!still) u.uTime.value += dt;
    u.uStir.value = still ? 0 : Math.max(state.stir, pv.stir);
    u.uOpen.value = state.open;
    u.uDisperse.value = state.disperse;
    u.uSurge.value = state.surge;
    u.uSwirl.value = state.swirl;
    const energy = computeRipples(t, RIPPLE_EVENTS, DEMO_DURATION_SEC, RIPPLE_LIFE_T, u.uAges.value, u.uAmps.value);
    const pr = probe.current;
    if (pr) {
      pr.tier = profile.tier; pr.droplets = profile.droplets; pr.dust = profile.dust; pr.bubbles = profile.bubbles;
      pr.t = t; pr.open = state.open; pr.disperse = state.disperse; pr.surge = state.surge; pr.swirl = state.swirl;
      pr.stir = u.uStir.value; pr.rippleEnergy = energy; pr.floorVertices = floorVerts.current;
    }
  });

  const showFx = p.componentFilter === "todos" || p.componentFilter === "agua";
  return (
    <>
      <Droplets capacity={VFX_MAX.droplets} count={profile.droplets} field={DROPLET_FIELD} liquid={u} isDarkEnv={p.isDarkEnv} visible={showFx} />
      <AmbientParticles
        capacity={VFX_MAX.dust} count={profile.dust} volume={DUST_VOLUME} liquid={u} seed={11} visible={showFx}
        color={p.isDarkEnv ? "#f1e6ff" : "#ffffff"} size={0.02} opacity={p.isDarkEnv ? 0.55 : 0.8} rise={0.01} ring={0}
      />
      <AmbientParticles
        capacity={VFX_MAX.bubbles} count={profile.bubbles} volume={BUBBLE_VOLUME} liquid={u} seed={29} visible={showFx}
        color="#ffffff" size={0.013} opacity={0.75} rise={0.16} ring={1}
      />
    </>
  );
}
