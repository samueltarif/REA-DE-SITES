"use client";

import { MutableRefObject, useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { damp, emptyPose, POSE_FIELDS, StoryPose } from "@/engine/site/scrollStory";
import { sampleSpline } from "@/engine/site/storySpline";
import type { StoryScrollState } from "@/engine/site/useStoryScroll";
import { HeatTrail } from "./heatTrail";
import { DESKTOP_SPLINE, INTRO_POSE, PORTRAIT_EXIT, PORTRAIT_SPLINE } from "./industrialStory";
import { IndustrialWorld, sampleWorld } from "./world";

interface RigProps {
  world: MutableRefObject<IndustrialWorld>;
  storyRef: MutableRefObject<StoryScrollState>;
  heat: HeatTrail;
  introStart: boolean;
  reducedMotion: boolean;
  onFrame: (w: IndustrialWorld) => void;
}

const INTRO_SEC = 4;
const DEG = Math.PI / 180;
const offset = new THREE.Vector3(), look = new THREE.Vector3();
const pointer = { x: 0, y: 0, sx: 0, sy: 0, moved: false };

/** Posições de cena usadas no movimento reduzido: uma pose estática por cena. */
const STILLS = [0.1, 1.45, 2.5, 3.6, 4.6, 5.45, 6.8, 7.85, 8.6, 9.7, 10.5, 11.6];
const STILL_ANATOMY = (s: number) => 8.32 + Math.floor(Math.min(0.999, Math.max(0, (s - 8.3) / 0.64)) * 8) * 0.08 + 0.04;

/** Câmera contínua por spline, abertura cinematográfica e leitura única da rolagem por quadro. */
export function IndustrialRig({ world, storyRef, heat, introStart, reducedMotion: rm, onFrame }: RigProps) {
  const { camera, size } = useThree();
  const cur = useRef(-1);
  const intro = useRef(0);
  const clock = useRef(0);
  const pose = useRef<StoryPose>(emptyPose());

  useEffect(() => {
    const on = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      pointer.moved = true;
    };
    window.addEventListener("pointermove", on, { passive: true });
    window.addEventListener("pointerdown", on, { passive: true });
    return () => {
      window.removeEventListener("pointermove", on);
      window.removeEventListener("pointerdown", on);
    };
  }, []);

  useFrame((_, raw) => {
    const cam = camera as THREE.PerspectiveCamera;
    const dt = Math.min(raw, 0.05);
    clock.current += dt;
    let target = storyRef.current.s;
    if (rm) target = target >= 8.3 && target < 8.94 ? STILL_ANATOMY(target) : STILLS[Math.min(STILLS.length - 1, Math.floor(target))];
    const first = cur.current < 0;
    cur.current = first || rm ? target : damp(cur.current, target, 4.6, dt);
    const s = cur.current;

    // A abertura cede à rolagem: quem desce antes do fim acelera o degelo.
    if (rm || (first && target > 0.4)) intro.current = 1;
    else if (introStart && intro.current < 1) intro.current = Math.min(1, intro.current + (dt / INTRO_SEC) * (target > 0.03 ? 3.2 : 1));
    const w = sampleWorld(world.current, s, intro.current);

    const portrait = size.width / size.height < 1;
    const ps = sampleSpline(portrait ? PORTRAIT_SPLINE : DESKTOP_SPLINE, s, pose.current);
    if (portrait && s > PORTRAIT_EXIT[0]) {
      // Em telas em pé a válvula rola com a página: sai por cima e volta antes do rodapé.
      const end = document.getElementById("contato")?.getBoundingClientRect().bottom ?? 0;
      const rem = end / Math.max(1, window.innerHeight) - 1;
      if (s > 10.4) Object.assign(ps, { dist: 7.6, shiftY: -0.02 - rem });
      else ps.shiftY += (Math.min(s, 10.4) - PORTRAIT_EXIT[0]) / (PORTRAIT_EXIT[1] - PORTRAIT_EXIT[0]);
    }
    if (intro.current < 1) {
      const k = intro.current, e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      for (const f of POSE_FIELDS) {
        const from = !portrait ? INTRO_POSE[f] : f === "dist" ? 1.5 : f === "shiftX" ? 0 : f === "shiftY" ? 0.14 : INTRO_POSE[f];
        ps[f] = from + (ps[f] - from) * e;
      }
    }

    const par = rm ? 0 : 2.2;
    pointer.sx = damp(pointer.sx, pointer.x, 2.6, dt);
    pointer.sy = damp(pointer.sy, pointer.y, 2.6, dt);
    const near = Math.min(1, ps.dist / 0.8);
    const az = (ps.az + pointer.sx * par * near + (rm ? 0 : Math.sin(clock.current * 0.23) * 0.7 * near)) * DEG;
    const el = (ps.el - pointer.sy * par * 0.5 * near + (rm ? 0 : Math.sin(clock.current * 0.17 + 1) * 0.35 * near)) * DEG;
    offset.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(ps.dist);
    look.set(ps.tx, ps.ty, ps.tz);
    cam.position.copy(look).add(offset);
    cam.up.set(0, 1, 0);
    cam.lookAt(look);
    if (ps.roll) cam.rotateZ(ps.roll);
    cam.near = Math.max(0.006, Math.min(0.05, ps.dist * 0.05));
    cam.fov = ps.fov;
    cam.setViewOffset(size.width, size.height, -ps.shiftX * size.width, ps.shiftY * size.height, size.width, size.height);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    w.shiftX = ps.shiftX;
    w.shiftY = ps.shiftY;
    w.dist = ps.dist;

    if (pointer.moved && w.thermal.freeze > 0.1 && w.explode < 0.02) heat.touch(pointer.x, -pointer.y, cam);
    pointer.moved = false;
    (window as unknown as { __industrial?: object }).__industrial = { s, target, intro: intro.current, temp: w.thermal.tempCelsius, heat: heat.touchedAt };
    onFrame(w);
  }, -1);
  return null;
}
