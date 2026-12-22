/**
 * Pré-filtro de ambiente com amostragem por importância da GGX (metais) e do cosseno (difuso).
 *
 * O PMREMGenerator do three 0.167 aproxima a GGX por gaussianas; com luzes de estúdio pequenas e
 * intensas isso escurece metais foscos em 12 a 19 % e erra o difuso em até 8 % contra o Cycles
 * (medido na M-F2, docs/missao-f2-valvula-v3). Aqui o atlas CubeUV tem o MESMO formato, então os
 * materiais padrão o leem sem mudança; só o conteúdo de cada nível de rugosidade é integrado de fato.
 * Roda uma única vez por ambiente. Uso opcional: quem não importar este módulo não muda em nada.
 */
import * as THREE from "three";

const VERT = /* glsl */ `
attribute float faceIndex;
varying vec3 vDir;
vec3 faceDir(vec2 uv, float face) {
  uv = 2.0 * uv - 1.0;
  vec3 d = vec3(uv, 1.0);
  if (face == 0.0) d = d.zyx;
  else if (face == 1.0) { d = d.xzy; d.xz *= -1.0; }
  else if (face == 2.0) d.x *= -1.0;
  else if (face == 3.0) { d = d.zyx; d.xz *= -1.0; }
  else if (face == 4.0) { d = d.xzy; d.xy *= -1.0; }
  else d.z *= -1.0;
  return d;
}
void main() { vDir = faceDir(uv, faceIndex); gl_Position = vec4(position, 1.0); }`;

const FRAG = /* glsl */ `
precision highp float;
uniform samplerCube uCube;
uniform float uRough;
uniform float uRes;
varying vec3 vDir;
float radical(uint b) {
  b = (b << 16u) | (b >> 16u);
  b = ((b & 0x55555555u) << 1u) | ((b & 0xAAAAAAAAu) >> 1u);
  b = ((b & 0x33333333u) << 2u) | ((b & 0xCCCCCCCCu) >> 2u);
  b = ((b & 0x0F0F0F0Fu) << 4u) | ((b & 0xF0F0F0F0u) >> 4u);
  b = ((b & 0x00FF00FFu) << 8u) | ((b & 0xFF00FF00u) >> 8u);
  return float(b) * 2.3283064365386963e-10;
}
void main() {
  vec3 n = normalize(vDir);
  vec3 up = abs(n.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 tx = normalize(cross(up, n)), ty = cross(n, tx);
  float a = uRough * uRough, a2 = a * a, wsum = 0.0;
  float texel = 4.0 * 3.14159265 / (6.0 * uRes * uRes);
  vec3 sum = vec3(0.0);
  for (int i = 0; i < SAMPLES; i++) {
    vec2 xi = vec2((float(i) + 0.5) / float(SAMPLES), radical(uint(i)));
    float phi = 6.2831853 * xi.x, w, pdf;
    vec3 l;
    #ifdef COSINE
      float ct = sqrt(1.0 - xi.y), st = sqrt(xi.y);
      l = tx * (st * cos(phi)) + ty * (st * sin(phi)) + n * ct;
      w = 1.0; pdf = ct / 3.14159265;
    #else
      float ct = sqrt((1.0 - xi.y) / (1.0 + (a2 - 1.0) * xi.y)), st = sqrt(max(0.0, 1.0 - ct * ct));
      vec3 h = tx * (st * cos(phi)) + ty * (st * sin(phi)) + n * ct;
      l = 2.0 * dot(n, h) * h - n;
      w = dot(n, l);
      float d = ct * ct * (a2 - 1.0) + 1.0;
      pdf = a2 / (3.14159265 * d * d) * 0.25;
    #endif
    if (w <= 0.0) continue;
    float lod = max(0.0, 0.5 * log2(1.0 / (float(SAMPLES) * max(pdf, 1e-6)) / texel) + LOD_BIAS);
    sum += textureLod(uCube, l, lod).rgb * w;
    wsum += w;
  }
  gl_FragColor = vec4(sum / max(wsum, 1e-4), 1.0);
}`;

/** Rugosidade de cada nível do atlas CubeUV (inverso de roughnessToMip do three). */
export function mipToRoughness(mip: number): number {
  if (mip <= -1) return 0.8 + 0.2 * (-1 - mip);
  if (mip <= 2) return 0.4 + ((2 - mip) / 3) * 0.4;
  if (mip <= 3) return 0.305 + (3 - mip) * 0.095;
  if (mip <= 4) return 0.21 + (4 - mip) * 0.095;
  return Math.pow(2, -mip / 2) / 1.16;
}

type Internals = {
  _renderer: THREE.WebGLRenderer; _lodMax: number; _cubeSize: number; _sizeLods: number[]; _lodPlanes: THREE.BufferGeometry[];
};

class GgxGenerator extends THREE.PMREMGenerator {
  cube: THREE.Texture | null = null;
  res = 256;
  samples = 1024;

  /** Substitui o desfoque gaussiano em cadeia (chamado internamente por fromCubemap). */
  _applyPMREM(target: THREE.WebGLRenderTarget): void {
    const self = this as unknown as Internals;
    const { _renderer: gl, _lodMax: lodMax, _cubeSize: cubeSize, _sizeLods: sizes, _lodPlanes: planes } = self;
    const make = (cosine: boolean) => new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
      defines: { SAMPLES: this.samples, LOD_BIAS: cosine ? "2.0" : "0.75", ...(cosine ? { COSINE: "" } : {}) },
      uniforms: { uCube: { value: this.cube }, uRough: { value: 0 }, uRes: { value: this.res } },
    });
    const ggx = make(false), cos = make(true), cam = new THREE.OrthographicCamera();
    const oldAuto = gl.autoClear;
    gl.autoClear = false;
    for (let i = 1; i < planes.length; i++) {
      const size = sizes[i], last = i === planes.length - 1;
      const x = 3 * size * (i > lodMax - 4 ? i - lodMax + 4 : 0), y = 4 * (cubeSize - size);
      target.viewport.set(x, y, 3 * size, 2 * size);
      target.scissor.set(x, y, 3 * size, 2 * size);
      // O último nível (rugosidade 1) também é a irradiância difusa dos materiais: cosseno exato.
      const mat = last ? cos : ggx;
      mat.uniforms.uRough.value = mipToRoughness(lodMax - i);
      const mesh = new THREE.Mesh(planes[i], mat);
      mesh.frustumCulled = false;
      gl.setRenderTarget(target);
      gl.render(mesh, cam);
    }
    gl.autoClear = oldAuto;
    ggx.dispose();
    cos.dispose();
  }
}

/** Gera o atlas a partir de um cubo com mipmaps (WebGLCubeRenderTarget com generateMipmaps). */
export function ggxPmremFromCube(gl: THREE.WebGLRenderer, cube: THREE.WebGLCubeRenderTarget, samples = 1024): THREE.WebGLRenderTarget {
  const gen = new GgxGenerator(gl);
  gen.cube = cube.texture;
  gen.res = cube.width;
  gen.samples = samples;
  const tone = gl.toneMapping;
  gl.toneMapping = THREE.NoToneMapping;
  const out = gen.fromCubemap(cube.texture as unknown as THREE.CubeTexture);
  gl.toneMapping = tone;
  gen.dispose();
  return out;
}

export function createEnvCube(size = 256): THREE.WebGLCubeRenderTarget {
  return new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
}

/** Cubo com mipmaps a partir de um HDRI equirretangular (o three copia as opções de mipmap da origem). */
export function envCubeFromEquirect(gl: THREE.WebGLRenderer, tex: THREE.Texture, size = 256): THREE.WebGLCubeRenderTarget {
  const old = { gen: tex.generateMipmaps, min: tex.minFilter };
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  const cube = createEnvCube(size);
  cube.fromEquirectangularTexture(gl, tex);
  tex.generateMipmaps = old.gen;
  tex.minFilter = old.min;
  return cube;
}