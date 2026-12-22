/**
 * Dois ambientes de estúdio (tenda branca e estúdio escuro) pré-filtrados uma vez e misturados em um
 * único atlas: a luz muda de forma contínua com a rolagem, sem trocar textura nem recompilar shaders.
 */
import * as THREE from "three";
import { createEnvCube, ggxPmremFromCube } from "@/engine/site/ggxPmrem";

interface Panel { p: [number, number, number]; s: [number, number]; i: number; c?: string }

const LIGHT: { base: string; hdri: number; panels: Panel[] } = {
  base: "#6d7884", hdri: 0.4,
  panels: [
    { p: [0, 5, 0], s: [5, 5], i: 1.5 },
    { p: [-5, 1.4, 1.5], s: [2.4, 6], i: 2.3 },
    { p: [5, 1.2, 0.5], s: [1.5, 6], i: 1.7, c: "#f2f7ff" },
    { p: [0.8, 1.5, 5], s: [0.8, 6], i: 1.6 },
    { p: [-2.4, 1, -4.6], s: [2.6, 5], i: 1.5, c: "#eaf3ff" },
    // Recortes escuros: desenham o contorno do metal contra o fundo claro.
    { p: [-3.4, 1.2, 4], s: [1.6, 6], i: 0.05, c: "#5a6876" },
    { p: [3.5, 1.2, 3.6], s: [2.0, 6], i: 0.08, c: "#5a6876" },
    { p: [3.6, 1.2, -3.4], s: [1.6, 6], i: 0.08, c: "#5a6876" },
  ],
};
const DARK: typeof LIGHT = {
  base: "#0a0f14", hdri: 0.16,
  panels: [
    { p: [-4.6, 2, -1.8], s: [0.9, 6.5], i: 9, c: "#cfe6ff" },
    { p: [4.8, 1.6, -1.2], s: [0.7, 6], i: 7, c: "#b9dcff" },
    { p: [0, 5.4, 0.4], s: [3.4, 1.4], i: 4.2, c: "#f1f7ff" },
    { p: [-3.6, 0.6, 4], s: [1.4, 3], i: 0.9, c: "#9fc3e2" },
    { p: [2.6, 2.6, 4.4], s: [0.5, 3.4], i: 2.4, c: "#ffffff" },
  ],
};

function render(gl: THREE.WebGLRenderer, hdr: THREE.Texture, spec: typeof LIGHT): THREE.WebGLRenderTarget {
  const scene = new THREE.Scene(), own: { dispose(): void }[] = [];
  const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ map: hdr, side: THREE.BackSide, toneMapped: false }));
  dome.material.color.setScalar(spec.hdri);
  dome.scale.x = -1;
  const tint = new THREE.Mesh(new THREE.SphereGeometry(19, 16, 8), new THREE.MeshBasicMaterial({ color: spec.base, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, toneMapped: false }));
  scene.add(dome, tint);
  own.push(dome.geometry, dome.material, tint.geometry, tint.material);
  for (const x of spec.panels) {
    const g = new THREE.PlaneGeometry(x.s[0], x.s[1]);
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(x.c ?? "#ffffff").multiplyScalar(x.i), side: THREE.DoubleSide, toneMapped: false });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(...x.p);
    mesh.lookAt(0, 0.6, 0);
    scene.add(mesh);
    own.push(g, m);
  }
  const cube = createEnvCube(256), cam = new THREE.CubeCamera(0.1, 50, cube);
  const tone = gl.toneMapping;
  gl.toneMapping = THREE.NoToneMapping;
  cam.position.set(0, 0.4, 0);
  cam.update(gl, scene);
  gl.toneMapping = tone;
  const out = ggxPmremFromCube(gl, cube, 512);
  cube.dispose();
  own.forEach((o) => o.dispose());
  return out;
}

export interface BlendedEnv { texture: THREE.Texture; blend: (dark: number) => void; dispose: () => void }

export function createBlendedEnv(gl: THREE.WebGLRenderer, hdr: THREE.Texture): BlendedEnv {
  const a = render(gl, hdr, LIGHT), b = render(gl, hdr, DARK);
  const rt = new THREE.WebGLRenderTarget(a.width, a.height, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false });
  rt.texture.mapping = THREE.CubeUVReflectionMapping;
  const mat = new THREE.ShaderMaterial({
    uniforms: { uA: { value: a.texture }, uB: { value: b.texture }, uK: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: "uniform sampler2D uA; uniform sampler2D uB; uniform float uK; varying vec2 vUv; void main(){ gl_FragColor = mix(texture2D(uA, vUv), texture2D(uB, vUv), uK); }",
    depthTest: false, depthWrite: false, blending: THREE.NoBlending,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat), cam = new THREE.OrthographicCamera();
  quad.frustumCulled = false;
  let last = -1;
  const blend = (dark: number) => {
    if (Math.abs(dark - last) < 0.004) return;
    last = dark;
    mat.uniforms.uK.value = dark;
    const old = gl.getRenderTarget();
    gl.setRenderTarget(rt);
    gl.render(quad, cam);
    gl.setRenderTarget(old);
  };
  blend(1);
  return { texture: rt.texture, blend, dispose: () => { [a, b, rt].forEach((t) => t.dispose()); mat.dispose(); quad.geometry.dispose(); } };
}
