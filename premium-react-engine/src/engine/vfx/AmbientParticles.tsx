"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import type { LiquidUniforms } from "./liquidShaders";

/** Volume cilíndrico ao redor do centro do produto onde as partículas vivem. */
export interface ParticleVolume {
  rMin: number;
  rMax: number;
  yMin: number;
  yMax: number;
}

export interface AmbientParticlesProps {
  /** Capacidade alocada uma única vez; `count` só altera o intervalo desenhado. */
  capacity: number;
  count: number;
  volume: ParticleVolume;
  liquid: LiquidUniforms;
  color: string;
  /** Tamanho base em metros (aparente: diminui com a distância, efeito de profundidade). */
  size: number;
  opacity: number;
  /** Velocidade de subida (volumes por segundo). */
  rise: number;
  /** 0 = ponto de luz suave; 1 = microbolha (anel com reflexo). */
  ring: number;
  seed: number;
  visible: boolean;
}

const unit = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const VERT = /* glsl */ `
attribute vec4 aSeed;
uniform float uTime; uniform float uSwirl; uniform float uDisperse; uniform float uAmbient;
uniform vec3 uCenter; uniform float uRise; uniform float uSize; uniform float uScale; uniform float uOpacity;
uniform vec2 uY;
varying float vAlpha; varying float vSoft;
void main() {
  float f = fract(position.y + uTime * uRise * (0.6 + aSeed.x) * uAmbient);
  vec3 p = vec3(position.x, mix(uY.x, uY.y, f), position.z);
  float a = uSwirl * (0.4 + aSeed.w) + 0.12 * sin(uTime * 0.21 + aSeed.y * 6.2831) * uAmbient;
  float c = cos(a), s = sin(a);
  p.xz = mat2(c, -s, s, c) * p.xz * (1.0 + 0.18 * uDisperse * aSeed.w);
  p.x += 0.04 * sin(uTime * 0.5 + aSeed.y * 9.0) * uAmbient;
  vec4 mv = modelViewMatrix * vec4(p + uCenter, 1.0);
  gl_Position = projectionMatrix * mv;
  float depth = max(-mv.z, 0.2);
  float px = uSize * (0.55 + aSeed.z) * uScale / depth;
  gl_PointSize = clamp(px, 1.0, 64.0);
  vSoft = clamp(px / 28.0, 0.0, 1.0);
  float edge = smoothstep(0.0, 0.12, f) * (1.0 - smoothstep(0.82, 1.0, f));
  float twinkle = 0.75 + 0.25 * sin(uTime * (1.3 + aSeed.x * 2.0) + aSeed.y * 40.0);
  vAlpha = uOpacity * edge * twinkle * (1.0 - 0.55 * vSoft) * smoothstep(9.0, 3.0, depth);
}`;

const FRAG = /* glsl */ `
uniform vec3 uColor; uniform float uRing;
varying float vAlpha; varying float vSoft;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float disc = smoothstep(0.5, mix(0.12, 0.42, 1.0 - vSoft), d);
  float core = smoothstep(0.5, 0.0, d);
  float ring = smoothstep(0.5, 0.4, d) * smoothstep(0.24, 0.4, d) + 0.8 * smoothstep(0.12, 0.0, length(gl_PointCoord - vec2(0.36, 0.34)));
  float a = mix(mix(disc, core * core, 0.4), ring, uRing) * vAlpha;
  if (a < 0.003) discard;
  gl_FragColor = vec4(uColor, a);
  #include <colorspace_fragment>
}`;

/**
 * Partículas de luz/microbolhas: posições fixas alocadas uma vez, movimento 100% no vértice
 * (sem alocação por quadro). A profundidade dá tamanho, desfoque e paralaxe naturais.
 */
export function AmbientParticles(p: AmbientParticlesProps) {
  const { gl, size } = useThree();
  const geometry = useMemo(() => {
    const pos = new Float32Array(p.capacity * 3);
    const seed = new Float32Array(p.capacity * 4);
    const v = p.volume;
    for (let i = 0; i < p.capacity; i++) {
      const ang = unit(i, p.seed) * Math.PI * 2;
      const r = v.rMin + (v.rMax - v.rMin) * Math.sqrt(unit(i, p.seed + 1));
      pos.set([Math.cos(ang) * r, unit(i, p.seed + 2), Math.sin(ang) * r], i * 3);
      seed.set([unit(i, p.seed + 3), unit(i, p.seed + 4), unit(i, p.seed + 5), unit(i, p.seed + 6)], i * 4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
    return g;
  }, [p.capacity, p.volume, p.seed]);

  const material = useMemo(() => {
    const l = p.liquid;
    return new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: l.uTime, uSwirl: l.uSwirl, uDisperse: l.uDisperse, uAmbient: l.uAmbient, uCenter: l.uCenter,
        uRise: { value: 0 }, uSize: { value: 0 }, uScale: { value: 1 }, uOpacity: { value: 0 },
        uY: { value: new THREE.Vector2() }, uColor: { value: new THREE.Color() }, uRing: { value: 0 },
      },
    });
  }, [p.liquid]);

  useEffect(() => {
    const u = material.uniforms;
    u.uRise.value = p.rise;
    u.uSize.value = p.size;
    u.uOpacity.value = p.opacity;
    u.uRing.value = p.ring;
    (u.uY.value as THREE.Vector2).set(p.volume.yMin, p.volume.yMax);
    (u.uColor.value as THREE.Color).set(p.color);
  }, [material, p.rise, p.size, p.opacity, p.ring, p.volume, p.color]);

  useEffect(() => geometry.setDrawRange(0, Math.min(p.count, p.capacity)), [geometry, p.count, p.capacity]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ camera }) => {
    // Escala em pixels: altura da tela × projeção vertical (tamanho aparente correto em qualquer DPR).
    const proj = (camera as THREE.PerspectiveCamera).projectionMatrix.elements[5];
    material.uniforms.uScale.value = size.height * gl.getPixelRatio() * 0.5 * proj;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} visible={p.visible} renderOrder={2} />;
}
