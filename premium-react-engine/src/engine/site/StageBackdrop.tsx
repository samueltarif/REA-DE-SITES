"use client";

import { MutableRefObject, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";

/** Cores e foco de luz do fundo, escritos pela cena a cada quadro (sem alocar). */
export interface BackdropState {
  bg: THREE.Color;
  glow: THREE.Color;
  /** Centro do brilho em coordenadas de tela 0..1 (origem embaixo à esquerda). */
  cx: number;
  cy: number;
}

export const createBackdropState = (): BackdropState => ({ bg: new THREE.Color("#ece3f8"), glow: new THREE.Color("#f3c6d6"), cx: 0.6, cy: 0.5 });

const QUAD_VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.99999, 1.0); }`;

const QUAD_FRAG = /* glsl */ `
uniform vec3 uBg; uniform vec3 uGlow; uniform vec2 uCenter; uniform float uAspect;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 d = (vUv - uCenter) * vec2(uAspect, 1.0);
  float g = smoothstep(0.82, 0.0, length(d));
  vec3 col = mix(uBg, uGlow, g * g * 0.9);
  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0; // dithering contra faixas no degradê
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

/**
 * Fundo do palco desenhado DENTRO da cena (quad de tela cheia, opaco): o vidro refrata o
 * próprio fundo da página e não há canvas transparente (que embranquece materiais translúcidos).
 */
export function BackdropQuad({ state }: { state: MutableRefObject<BackdropState> }) {
  const { size } = useThree();
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: QUAD_VERT,
        fragmentShader: QUAD_FRAG,
        uniforms: { uBg: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uCenter: { value: new THREE.Vector2(0.6, 0.5) }, uAspect: { value: 1 } },
        depthWrite: false,
        depthTest: false,
      }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame(() => {
    const s = state.current;
    const u = mat.uniforms;
    (u.uBg.value as THREE.Color).copy(s.bg);
    (u.uGlow.value as THREE.Color).copy(s.glow);
    (u.uCenter.value as THREE.Vector2).set(s.cx, s.cy);
    u.uAspect.value = size.width / Math.max(1, size.height);
  });
  return (
    <mesh renderOrder={-1000} frustumCulled={false} material={mat}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

const TYPE_FRAG = /* glsl */ `
uniform sampler2D uMap; uniform vec3 uBg; uniform float uFade;
varying vec2 vUv;
void main() {
  vec4 t = texture2D(uMap, vUv);
  if (t.a < 0.5) discard;
  gl_FragColor = vec4(mix(uBg, t.rgb, uFade), 1.0);
  #include <colorspace_fragment>
}`;
const TYPE_VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

interface TypePlaneProps {
  text: string;
  /** Elemento do DOM cuja fonte (já carregada pela página) será usada. */
  fontFrom: () => HTMLElement | null;
  colors: [string, string];
  position: [number, number, number];
  /** Altura das letras em unidades do mundo. */
  height: number;
  state: MutableRefObject<BackdropState>;
  /** Intensidade 0..1 a cada quadro (ex.: função da rolagem). */
  fadeAt: () => number;
}

/**
 * Palavra tipográfica gigante como objeto 3D OPACO (recorte por alpha): fica atrás do frasco e é
 * refratada pelo vidro. Some misturando-se ao fundo (sem trocar de shader nem recompilar).
 */
export function TypePlane({ text, fontFrom, colors, position, height, state, fadeAt }: TypePlaneProps) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: TYPE_VERT,
        fragmentShader: TYPE_FRAG,
        uniforms: { uMap: { value: null }, uBg: { value: new THREE.Color() }, uFade: { value: 0 } },
      }),
    [],
  );
  useEffect(() => {
    let tex: THREE.CanvasTexture | null = null;
    let alive = true;
    const draw = () => {
      const src = fontFrom();
      const family = src ? getComputedStyle(src).fontFamily : "Georgia, serif";
      const c = document.createElement("canvas");
      const ctx = c.getContext("2d");
      if (!ctx || !alive) return;
      const px = 300;
      ctx.font = `italic 300 ${px}px ${family}`;
      const w = Math.ceil(ctx.measureText(text).width + px * 0.4);
      c.width = w;
      c.height = Math.ceil(px * 1.35);
      ctx.font = `italic 300 ${px}px ${family}`;
      const grad = ctx.createLinearGradient(0, 0, 0, c.height);
      grad.addColorStop(0, colors[0]);
      grad.addColorStop(1, colors[1]);
      ctx.fillStyle = grad;
      ctx.textBaseline = "middle";
      ctx.fillText(text, px * 0.2, c.height * 0.52);
      tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      mat.uniforms.uMap.value = tex;
      mesh.current?.scale.set((height * c.width) / c.height, height, 1);
    };
    void document.fonts.ready.then(draw);
    return () => {
      alive = false;
      tex?.dispose();
    };
  }, [text, colors, height, mat, fontFrom]);
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame(() => {
    const f = fadeAt();
    mat.uniforms.uFade.value = f;
    (mat.uniforms.uBg.value as THREE.Color).copy(state.current.bg);
    if (mesh.current) mesh.current.visible = f > 0.002 && !!mat.uniforms.uMap.value;
  });
  return (
    <mesh ref={mesh} position={position} material={mat}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}
