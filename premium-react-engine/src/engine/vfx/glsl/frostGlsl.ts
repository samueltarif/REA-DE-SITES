/**
 * GLSL compartilhado da geada criogênica (superfície + casca volumétrica). M-F4.2.
 * Espaço "da válvula": posição de repouso da peça (não muda com giro, abertura ou vista explodida).
 * Referência visual: foto de Samuel (referencias/m-f4-2-geada) — camada contínua, compacta e fosca.
 */
export const FROST_UNIFORMS_GLSL = /* glsl */ `
uniform float uTime;
uniform float uFreeze;
uniform float uReach;
uniform float uThick;
uniform float uCondense;
uniform float uDroplets;
uniform float uThaw;
uniform float uColdBottom;
uniform float uColdTop;
uniform float uAxisY;
uniform float uDark;
uniform sampler2D uFrostNoise;
`;

export const FROST_FUNCS_GLSL = /* glsl */ `
// Busca com interpolação quíntica (C2): o relevo derivado do ruído não fica "quadriculado" nos closes.
vec4 frostTex(vec2 uv) {
  vec2 x = uv * 256.0 + 0.5, i = floor(x), f = fract(x);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return texture2D(uFrostNoise, (i + f - 0.5) / 256.0);
}
vec4 frostTri(vec3 p, vec3 n, float s) {
  vec3 w = pow(abs(n), vec3(6.0));
  w /= (w.x + w.y + w.z + 1e-4);
  // Projeções com peso desprezível são puladas (na maior parte da tela resta uma única busca).
  vec4 r = vec4(0.0);
  if (w.x > 0.02) r += frostTex(p.zy * s) * w.x;
  if (w.y > 0.02) r += frostTex(p.xz * s + 0.37) * w.y;
  if (w.z > 0.02) r += frostTex(p.xy * s + 0.61) * w.z;
  return r / max(1e-4, step(0.02, w.x) * w.x + step(0.02, w.y) * w.y + step(0.02, w.z) * w.z);
}
// 1 = região fria (corpo, castelo) · 0 = região quente (porca da gaxeta, volante).
float frostCold(float y) { return 1.0 - smoothstep(uColdBottom, uColdTop, y); }

// Superfícies externas expostas à umidade do ar (cavidade interna e faces de corte ficam sem geada).
float frostExterior(vec3 p, vec3 n) {
  vec3 dA = vec3(0.0, p.y - uAxisY, p.z);
  vec3 dB = vec3(p.x, 0.0, p.z);
  float e = max(dot(n, normalize(dA + 1e-5)), dot(n, normalize(dB + 1e-5)));
  float far = step(0.105, length(dB)) * step(0.08, length(dA));
  float cutFace = step(0.9, abs(n.z)) * step(abs(p.z), 0.004); // face plana do corte longitudinal
  return max(smoothstep(0.02, 0.3, e), far) * (1.0 - cutFace);
}

// Cobertura de geada [0..1]. Nasce em manchas orgânicas (fbm com domain warping, sem pontos),
// cresce com o frio, sobe pela extensão em frente irregular e acumula mais em faces voltadas para
// cima. No congelamento máximo a região fria fica contínua (como na foto); o degelo erode pelas
// mesmas manchas, de forma irregular e reversível.
float frostCover(vec3 p, vec3 nW, vec4 nz, vec4 nf) {
  float cold = frostCold(p.y);
  float front = smoothstep(-0.16, 0.16, cold - (1.0 - uReach) + (nz.r - 0.5) * 0.42 + (nf.g - 0.5) * 0.1);
  float seeds = 0.42 + (nz.r - 0.5) * 1.7 + (nf.g - 0.5) * 0.5 + 0.12 * cold + 0.05 * nW.y;
  float lo = 0.92 - uFreeze * (0.8 + 0.4 * cold);
  float c = smoothstep(lo, lo + 0.42, seeds) * front;
  return clamp(c * (1.0 - 0.35 * uThaw), 0.0, 1.0);
}

// Granulação "açúcar" (Voronoi): domo por célula + id. Some com a distância (sem cintilar).
vec2 frostGrain(vec4 tx, float pxSize, float cell) {
  float fade = 1.0 - smoothstep(0.35 * cell, 1.2 * cell, pxSize);
  float dome = 1.0 - tx.b;
  return vec2(dome * dome * fade, fade);
}
`;

export const FROST_BUMP_GLSL = /* glsl */ `
// Perturba a normal por um campo escalar h (gradiente em espaço de tela, sem tangentes).
vec3 frostBump(vec3 nrm, float h, float k) {
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
  vec3 r1 = cross(sy, nrm), r2 = cross(nrm, sx);
  float det = dot(sx, r1);
  vec3 grad = sign(det) * (dFdx(h) * k * r1 + dFdy(h) * k * r2);
  return normalize(abs(det) * nrm - grad);
}
`;
