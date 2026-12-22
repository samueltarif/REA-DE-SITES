"use client";

import { MutableRefObject, RefObject, useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { impulse, stepImpulse } from "./productImpulse";
import { damp, emptyPose, sampleStory, StoryKey, StoryPose } from "./scrollStory";
import type { StoryScrollState } from "./useStoryScroll";

interface ScrollStoryRigProps {
  keysRef: MutableRefObject<StoryKey[]>;
  storyRef: MutableRefObject<StoryScrollState>;
  productRef: RefObject<THREE.Object3D>;
  reducedMotion: boolean;
  /** Intensidade da paralaxe do ponteiro (graus de órbita). */
  parallaxDeg?: number;
  /** Duração da abertura cinematográfica (s). 0 desliga. */
  introSec?: number;
  /** A abertura só começa a contar quando true (ex.: depois da cortina de carregamento). */
  introStart?: boolean;
  /** Chamado a cada quadro com a pose suavizada (ex.: dirigir o ProgressDriver e a paleta). */
  onSample?: (pose: StoryPose, s: number) => void;
}

/** Telemetria para testes automatizados: um único objeto, atualizado sem alocar. */
export interface StoryProbe {
  s: number;
  target: number;
  t: number;
  dist: number;
  shiftX: number;
  frames: number;
  intro: number;
  /** Microinteração em curso (giro/salto do produto). */
  kick: number;
}

const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
const offset = new THREE.Vector3();
const look = new THREE.Vector3();
const DEG = Math.PI / 180;

/**
 * Câmera cinematográfica dirigida pela rolagem: órbita, enquadramento assimétrico (setViewOffset),
 * inclinação, paralaxe do ponteiro e giro do produto. Sem OrbitControls: a página rola livremente.
 */
export function ScrollStoryRig(p: ScrollStoryRigProps) {
  const { camera, size } = useThree();
  const cur = useRef(-1);
  const pose = useRef<StoryPose>(emptyPose());
  const introPose = useRef<StoryPose>(emptyPose());
  const clock = useRef(0);
  const introClock = useRef(0);
  const probe = useRef<StoryProbe>({ s: 0, target: 0, t: 0, dist: 0, shiftX: 0, frames: 0, intro: 0, kick: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    (window as unknown as { __storyProbe?: StoryProbe }).__storyProbe = probe.current;
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, rawDelta) => {
    const cam = camera as THREE.PerspectiveCamera;
    if (!cam.isPerspectiveCamera) return;
    const dt = Math.min(rawDelta, 0.05);
    clock.current += dt;
    if (p.introStart ?? true) introClock.current += dt;
    const rm = p.reducedMotion;
    const target = p.storyRef.current.s;
    cur.current = cur.current < 0 || rm ? target : damp(cur.current, target, 5.2, dt);
    const s = cur.current;
    const ps = sampleStory(p.keysRef.current, s, pose.current);

    // Abertura: parte de uma pose afastada e girada e converge para a primeira chave.
    const introSec = rm ? 0 : p.introSec ?? 0;
    const k = introSec > 0 ? Math.min(1, introClock.current / introSec) : 1;
    if (k < 1) {
      const e = 1 - Math.pow(1 - k, 3);
      const ip = Object.assign(introPose.current, ps);
      ip.dist = ps.dist * (1.55 - 0.55 * e);
      ip.el = ps.el + 16 * (1 - e);
      ip.az = ps.az - 38 * (1 - e);
      ip.spin = ps.spin - 1.6 * (1 - e);
      ip.ty = ps.ty + 0.25 * (1 - e);
      Object.assign(ps, ip);
    }

    // Paralaxe suave do ponteiro (desligada no movimento reduzido).
    const par = rm ? 0 : p.parallaxDeg ?? 2.4;
    pointer.sx = damp(pointer.sx, pointer.x, 3, dt);
    pointer.sy = damp(pointer.sy, pointer.y, 3, dt);
    const az = (ps.az + pointer.sx * par) * DEG;
    const el = (ps.el - pointer.sy * par * 0.6) * DEG;
    offset.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(ps.dist);
    look.set(ps.tx, ps.ty, ps.tz);
    cam.position.copy(look).add(offset);
    cam.up.set(0, 1, 0);
    cam.lookAt(look);
    if (ps.roll) cam.rotateZ(ps.roll);
    if (Math.abs(cam.fov - ps.fov) > 1e-3) cam.fov = ps.fov;
    cam.setViewOffset(size.width, size.height, -ps.shiftX * size.width, ps.shiftY * size.height, size.width, size.height);
    cam.updateProjectionMatrix();

    // Produto: giro da história + balanço ocioso + giro de impulso (kits, toque). O salto e o balanço
    // das partes ficam com a camada de movimento do produto (impulse.hop / impulse.wobble).
    const kicking = stepImpulse(dt, rm);
    const prod = p.productRef.current;
    if (prod) {
      const sway = rm ? 0 : ps.sway * Math.sin(clock.current * 0.55);
      prod.rotation.y = ps.spin + sway + impulse.spin;
    }
    p.onSample?.(ps, s);

    const pr = probe.current;
    pr.s = s;
    pr.target = target;
    pr.t = ps.t;
    pr.dist = ps.dist;
    pr.shiftX = ps.shiftX;
    pr.frames++;
    pr.intro = k;
    pr.kick = kicking ? 1 : 0;
  }, -1);

  return null;
}
