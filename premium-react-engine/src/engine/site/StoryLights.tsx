"use client";

import { MutableRefObject, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { damp } from "./scrollStory";

/** Iluminação de uma seção: chave, preenchimento, contorno lateral e contraluz (intensidades e cores). */
export interface LightStop {
  at: number;
  key: number;
  fill: number;
  rim: number;
  back: number;
  keyHex: string;
  rimHex: string;
  backHex: string;
}

interface StoryLightsProps {
  stops: LightStop[];
  /** Posição de história atual (a mesma que dirige a câmera). */
  storyRef: MutableRefObject<{ s: number }>;
  ambient?: number;
}

const cb = new THREE.Color();

interface LightState {
  key: number;
  fill: number;
  rim: number;
  back: number;
  keyC: THREE.Color;
  rimC: THREE.Color;
  backC: THREE.Color;
}

/** Interpola a iluminação em s (sem alocar: escreve em `out`). */
function sampleLights(stops: LightStop[], s: number, out: LightState): LightState {
  let i = 0;
  while (i < stops.length - 2 && s > stops[i + 1].at) i++;
  const a = stops[i];
  const b = stops[Math.min(i + 1, stops.length - 1)];
  const u = b.at === a.at ? 0 : Math.min(1, Math.max(0, (s - a.at) / (b.at - a.at)));
  const e = u * u * (3 - 2 * u);
  out.key = a.key + (b.key - a.key) * e;
  out.fill = a.fill + (b.fill - a.fill) * e;
  out.rim = a.rim + (b.rim - a.rim) * e;
  out.back = a.back + (b.back - a.back) * e;
  out.keyC.set(a.keyHex).lerp(cb.set(b.keyHex), e);
  out.rimC.set(a.rimHex).lerp(cb.set(b.rimHex), e);
  out.backC.set(a.backHex).lerp(cb.set(b.backHex), e);
  return out;
}

/**
 * Luzes que acompanham a narrativa: transições sutis de intensidade e temperatura entre seções e um
 * contorno lateral que desenha a silhueta do produto contra fundos claros. Sem sombras dinâmicas
 * (mudá-las recompila shaders); o aterramento vem da sombra de contato.
 */
export function StoryLights({ stops, storyRef, ambient = 0.3 }: StoryLightsProps) {
  const key = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const back = useRef<THREE.SpotLight>(null);
  const cur = useMemo<LightState>(() => ({ key: 0, fill: 0, rim: 0, back: 0, keyC: new THREE.Color(), rimC: new THREE.Color(), backC: new THREE.Color() }), []);
  const smooth = useRef(-1);

  useFrame((_, dt) => {
    const s = storyRef.current.s;
    smooth.current = smooth.current < 0 ? s : damp(smooth.current, s, 4, Math.min(dt, 0.05));
    sampleLights(stops, smooth.current, cur);
    if (key.current) {
      key.current.intensity = cur.key;
      key.current.color.copy(cur.keyC);
    }
    if (fill.current) fill.current.intensity = cur.fill;
    if (rim.current) {
      rim.current.intensity = cur.rim;
      rim.current.color.copy(cur.rimC);
    }
    if (back.current) {
      back.current.intensity = cur.back;
      back.current.color.copy(cur.backC);
    }
  });

  return (
    <>
      <directionalLight ref={key} position={[3.4, 5.2, 3.8]} intensity={stops[0].key} color={stops[0].keyHex} />
      <directionalLight ref={fill} position={[-3.2, 2.5, 2.0]} intensity={stops[0].fill} color="#dfd4ff" />
      <directionalLight ref={rim} position={[-4.2, 1.6, -1.8]} intensity={stops[0].rim} color={stops[0].rimHex} />
      <spotLight ref={back} position={[0.1, 1.9, -2.9]} intensity={stops[0].back} color={stops[0].backHex} angle={0.62} penumbra={0.9} />
      <ambientLight intensity={ambient} color="#f5f0ff" />
    </>
  );
}
