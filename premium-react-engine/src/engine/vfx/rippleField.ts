/**
 * Campo de ondulações da água: eventos (impactos) descritos no progresso normalizado t (0..1).
 * As idades são FUNÇÃO PURA de t: rolar para trás desfaz as ondas exatamente (reversível e
 * determinístico); em t = 0 e t = 1 a superfície volta ao repouso.
 */
export interface RippleEvent {
  /** Momento do impacto no progresso (0..1). */
  at: number;
  /** Intensidade relativa (0..1). */
  amp: number;
}

export const MAX_RIPPLES = 8;
/** Amplitude máxima em metros (água rasa e calma: estética limpa). */
export const RIPPLE_AMP_M = 0.0065;

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a: number, b: number, x: number) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};

/**
 * Preenche `ages` (segundos) e `amps` (metros) sem alocar. `lifeT` = vida de cada onda em unidades de t.
 * Retorna a soma das amplitudes (0 = repouso).
 */
export function computeRipples(
  t: number,
  events: readonly RippleEvent[],
  durationSec: number,
  lifeT: number,
  ages: Float32Array | number[],
  amps: Float32Array | number[],
): number {
  const rest = smooth(0, 0.01, t) * (1 - smooth(0.985, 1, t));
  let total = 0;
  for (let i = 0; i < MAX_RIPPLES; i++) {
    const e = events[i];
    const a = e ? t - e.at : -1;
    if (!e || a <= 0 || a >= lifeT) {
      ages[i] = 0;
      amps[i] = 0;
      continue;
    }
    const env = smooth(0, 0.012, a) * (1 - smooth(lifeT * 0.4, lifeT, a));
    ages[i] = a * durationSec;
    amps[i] = e.amp * env * rest * RIPPLE_AMP_M;
    total += amps[i];
  }
  return total;
}

/**
 * GLSL do campo: retorna vec3(altura, gradiente x, gradiente z) em coordenadas do mundo.
 * Mesmo código no vértice (deslocamento) e no fragmento (normal, reflexo e refração).
 */
export const WATER_FIELD_GLSL = /* glsl */ `
uniform float uTime;
uniform float uStir;
uniform float uAmbient;
uniform vec3 uCenter;
uniform float uAges[${MAX_RIPPLES}];
uniform float uAmps[${MAX_RIPPLES}];
vec3 waterField(vec2 p) {
  vec2 d = p - uCenter.xz;
  float r = length(d) + 1e-4;
  vec2 dir = d / r;
  float dh = 0.0;
  float h = 0.0;
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    float A = uAmps[i];
    if (A <= 0.0) continue;
    float a = uAges[i];
    float x = r - (0.40 + 0.85 * a);
    float w = 0.16 + 0.16 * a;
    float env = exp(-(x * x) / (w * w));
    float fall = A / (1.0 + 1.2 * r);
    float s = sin(24.0 * x);
    h += fall * s * env;
    dh += fall * env * (24.0 * cos(24.0 * x) - s * 2.0 * x / (w * w));
  }
  float ph = 17.0 * r - uTime * 3.0;
  float near = exp(-max(r - 0.42, 0.0) * 1.7) * smoothstep(0.34, 0.48, r);
  float st = uStir * 0.0032 * near;
  h += st * sin(ph);
  dh += st * 17.0 * cos(ph);
  vec2 g = dir * dh;
  float t1 = dot(p, vec2(2.3, 1.1)) + uTime * 0.7;
  float t2 = dot(p, vec2(-1.3, 2.9)) + uTime * 0.55;
  float am = 0.0011 * uAmbient;
  h += am * (sin(t1) + 0.7 * sin(t2));
  g += am * (cos(t1) * vec2(2.3, 1.1) + 0.7 * cos(t2) * vec2(-1.3, 2.9));
  return vec3(h, g);
}
`;
