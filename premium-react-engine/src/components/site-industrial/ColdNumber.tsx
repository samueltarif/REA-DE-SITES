"use client";

import { MutableRefObject, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { getFrostNoiseTexture } from "@/engine/vfx/frostNoise";
import { formatTemp } from "./temperature";
import type { IndustrialWorld } from "./world";

const W = 1536, H = 560;
const FRAG = /* glsl */ `
uniform sampler2D uMap; uniform sampler2D uNoise; uniform float uK; uniform float uCold; uniform vec3 uTint;
varying vec2 vUv;
void main() {
  float a = texture2D(uMap, vUv).r;
  if (a < 0.01) discard;
  float n = texture2D(uNoise, vUv * vec2(1.35, 0.5)).r * 0.62 + texture2D(uNoise, vUv * vec2(4.2, 1.6)).g * 0.38;
  // A geada toma o algarismo de baixo para cima, com borda cristalina.
  float g = n * 0.55 + (vUv.y - 0.15) * 0.8;
  float grow = smoothstep(g - 0.05, g + 0.05, uK * 1.5 - 0.12);
  float grain = texture2D(uNoise, vUv * vec2(9.0, 3.4)).g;
  vec3 col = uTint * (0.62 + 0.38 * vUv.y + 0.22 * (grain - 0.5) * uCold);
  float body = mix(0.12, 0.9, grow) * smoothstep(0.0, 0.16, uK);
  gl_FragColor = vec4(col, a * body * uK);
  #include <colorspace_fragment>
}`;
const VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";

/** Temperatura monumental ATRÁS da válvula: a mesma do contador, composta na tela e coberta pelo gelo. */
export function ColdNumber({ world, fontFrom }: { world: MutableRefObject<IndustrialWorld>; fontFrom: () => string }) {
  const mesh = useRef<THREE.Mesh>(null);
  const { camera, size } = useThree();
  const shown = useRef("");
  const { canvas, tex, mat } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const tex = new THREE.CanvasTexture(canvas);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false,
      uniforms: { uMap: { value: tex }, uNoise: { value: getFrostNoiseTexture() }, uK: { value: 0 }, uCold: { value: 1 }, uTint: { value: new THREE.Color("#cfe2f2") } },
    });
    return { canvas, tex, mat };
  }, []);
  useEffect(() => () => { tex.dispose(); mat.dispose(); }, [tex, mat]);

  useFrame(() => {
    const m = mesh.current, w = world.current;
    if (!m) return;
    m.visible = w.number > 0.004;
    if (!m.visible) return;
    const label = formatTemp(w.thermal.tempCelsius).replace(" °C", "°");
    if (label !== shown.current) {
      shown.current = label;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, W, H);
        ctx.font = `200 540px ${fontFrom()}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#fff";
        const fit = Math.min(1, (W - 40) / ctx.measureText(label).width);
        ctx.setTransform(fit, 0, 0, 1, W / 2, H - 82);
        ctx.fillText(label, 0, 0);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        tex.needsUpdate = true;
      }
    }
    const cam = camera as THREE.PerspectiveCamera, tall = size.width < size.height;
    const depth = w.dist + 0.75;
    const vh = 2 * depth * Math.tan((cam.fov * Math.PI) / 360), vw = vh * (size.width / size.height);
    const width = Math.min(vw * (tall ? 0.94 : 0.72), (vh * 0.95 * W) / H);
    m.quaternion.copy(cam.quaternion);
    m.position.set((tall ? 0 : -0.115) * vw - w.shiftX * vw, -w.shiftY * vh + vh * (tall ? -0.27 : 0.04), -depth).applyMatrix4(cam.matrixWorld);
    m.scale.set(width, (width * H) / W, 1);
    mat.uniforms.uK.value = w.number;
    mat.uniforms.uCold.value = w.cold;
  });
  return (
    <mesh ref={mesh} material={mat} renderOrder={-900} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}
