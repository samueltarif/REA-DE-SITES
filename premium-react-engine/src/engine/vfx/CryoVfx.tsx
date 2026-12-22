"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ThermalPhaseState } from "./cryogenicFrost";
import { createCryoFlow } from "./cryoFlow";
import { createCryoMist } from "./cryoMist";
import { getFrostNoiseTexture } from "./frostNoise";

interface CryoVfxProps {
  /** Estado térmico atualizado por quadro (sem re-render React). */
  stateRef: { current: ThermalPhaseState };
  /** Abertura atual [0..1]: o fluxo interno só existe com o obturador fora da sede (ERR-0029). */
  openRef: { current: number };
  /** Corte longitudinal ativo (fluxo plenamente visível dentro da passagem). */
  cutawayRef: { current: boolean };
  reducedMotion: boolean;
  isDarkEnv: boolean;
  /** Celular/qualidade econômica: menos sopros de névoa e gotas. */
  compact?: boolean;
}

const DROP_COUNT = 28;
const absHash = (i: number) => {
  const h = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return h - Math.floor(h);
};

/**
 * Efeitos criogênicos reutilizáveis (F4.1): névoa volumétrica em GPU, fluxo interno em linhas de
 * corrente e gotas de degelo escorrendo pelo bojo. Gelo/geada ficam no material (cryogenicShader,
 * frostShell e frostCrystals), aplicados peça a peça pelo componente do produto.
 */
export function CryoVfx({ stateRef, openRef, cutawayRef, reducedMotion, isDarkEnv, compact = false }: CryoVfxProps) {
  const dropRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const timeRef = useRef(0);
  const mist = useMemo(() => createCryoMist(compact ? 46 : 96, getFrostNoiseTexture()), [compact]);
  const flow = useMemo(() => createCryoFlow(), []);
  const dropGeo = useMemo(() => new THREE.SphereGeometry(0.0062, 12, 10), []);

  useEffect(() => {
    mist.uniforms.uColor.value.set(isDarkEnv ? "#e4ebf2" : "#f4f7fa");
    mist.uniforms.uShade.value.set(isDarkEnv ? "#7d8894" : "#b4bfca");
    mist.uniforms.uOpacity.value = isDarkEnv ? 0.26 : 0.34;
  }, [mist, isDarkEnv]);

  useEffect(() => () => { mist.dispose(); flow.dispose(); dropGeo.dispose(); }, [mist, flow, dropGeo]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    if (!reducedMotion) timeRef.current += dt;
    const t = timeRef.current;
    const st = stateRef.current;

    mist.uniforms.uTime.value = t;
    mist.uniforms.uMist.value = st.mist;
    mist.mesh.visible = st.mist > 0.02;

    flow.update(t, openRef.current, cutawayRef.current, 0);

    const drops = dropRef.current;
    if (drops) {
      drops.visible = st.meltDrops > 0.02;
      if (drops.visible) {
        const n = compact ? 16 : DROP_COUNT;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + absHash(i) * 0.5;
          const phase = (t * (0.32 + absHash(i + 3) * 0.3) + absHash(i * 5)) % 1;
          const fall = phase * phase; // aceleração gravitacional após o desprendimento
          const y = 0.31 * (1 - fall) + 0.012;
          const r = 0.15 * Math.sin(Math.min(1, y / 0.33) * Math.PI * 0.92) + 0.006;
          dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
          const sc = st.meltDrops * Math.min(1, phase * 6) * (1 - Math.max(0, phase - 0.92) * 12);
          dummy.scale.set(sc, sc * (1.2 + fall * 0.8), sc);
          dummy.updateMatrix();
          drops.setMatrixAt(i, dummy.matrix);
        }
        drops.count = n;
        drops.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group>
      <primitive object={mist.mesh} />
      <primitive object={flow.group} />
      <instancedMesh ref={dropRef} args={[dropGeo, undefined, DROP_COUNT]} frustumCulled={false}>
        <meshStandardMaterial color="#e6f4ff" roughness={0.03} metalness={0} transparent opacity={0.62} envMapIntensity={1.6} />
      </instancedMesh>
    </group>
  );
}
