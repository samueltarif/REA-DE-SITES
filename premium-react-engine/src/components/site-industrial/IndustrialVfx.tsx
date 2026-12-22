"use client";

import { MutableRefObject, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { createCryoFlow } from "@/engine/vfx/cryoFlow";
import { createCryoMist } from "@/engine/vfx/cryoMist";
import { getFrostNoiseTexture } from "@/engine/vfx/frostNoise";
import type { IndustrialWorld } from "./world";
import { createFloor, createIceDust } from "./atmosphere";

const LIGHT = [new THREE.Color("#f6f9fc"), new THREE.Color("#b9c6d2")];
const DARK = [new THREE.Color("#dfeaf4"), new THREE.Color("#6d7d8c")];

/** Névoa, fluxo, cristais em suspensão, sombra de apoio e a última gota. */
export function IndustrialVfx({ world, compact, reducedMotion }: { world: MutableRefObject<IndustrialWorld>; compact: boolean; reducedMotion: boolean }) {
  const mist = useMemo(() => createCryoMist(compact ? 40 : 84, getFrostNoiseTexture()), [compact]);
  const flow = useMemo(() => createCryoFlow(compact ? 11 : 18), [compact]);
  const dust = useMemo(() => createIceDust(compact ? 90 : 220), [compact]);
  const floor = useMemo(() => createFloor(), []);
  const drop = useRef<THREE.Mesh>(null);
  const time = useRef(0);
  useEffect(() => () => { mist.dispose(); flow.dispose(); dust.dispose(); floor.dispose(); }, [mist, flow, dust, floor]);

  useFrame((_, raw) => {
    const w = world.current, dt = Math.min(raw, 0.05);
    if (!reducedMotion) time.current += dt;
    const t = time.current, th = w.thermal;
    const m = mist.uniforms;
    m.uTime.value = t;
    m.uMist.value = th.mist * (1 - w.explode) * (1 - 0.75 * w.glow);
    m.uOpacity.value = 0.42 - 0.12 * w.dark;
    m.uColor.value.copy(LIGHT[0]).lerp(DARK[0], w.dark);
    m.uShade.value.copy(LIGHT[1]).lerp(DARK[1], w.dark);
    mist.mesh.visible = m.uMist.value > 0.02;
    flow.update(t, w.cut > 0.3 || w.glow > 0.05 ? w.open : 0, w.cut > 0.5, 0);
    dust.update(t, w.dark * (1 - w.explode * 0.5) * w.cold, w.dist);
    floor.update(1 - w.explode, w.dark);

    // Última gota: função da rolagem (reversível), cai do ponto mais baixo e abre um anel no piso.
    const d = drop.current;
    const k = (w.s - 9.52) / 0.22;
    if (d) {
      d.visible = k > -0.6 && k < 1;
      const fall = Math.max(0, k), grow = Math.min(1, Math.max(0, (k + 0.6) / 0.5));
      d.position.set(0.02, 0.004 - fall * fall * 0.2, 0.03);
      d.scale.set(grow, grow * (1.15 + fall * 0.5), grow);
    }
    floor.ripple(w.s > 9 && w.s < 10.4 ? (w.s - 9.74) / 0.3 : -1);
  });

  return (
    <>
      <primitive object={floor.group} />
      <primitive object={mist.mesh} />
      <primitive object={flow.group} />
      <primitive object={dust.points} />
      <mesh ref={drop} visible={false}>
        <sphereGeometry args={[0.0095, 20, 16]} />
        <meshStandardMaterial color="#dcebf6" roughness={0.02} metalness={0.1} envMapIntensity={1.7} />
      </mesh>
    </>
  );
}
