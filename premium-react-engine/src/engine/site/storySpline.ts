/**
 * Amostragem suave do roteiro: Hermite cúbica monotônica por campo (Fritsch–Carlson). Ao contrário de
 * `sampleStory`, a câmera não para em cada chave: atravessa todas em um movimento contínuo, sem
 * ultrapassar os valores das chaves. Pura e reversível.
 */
import { POSE_FIELDS, StoryKey, StoryPose } from "./scrollStory";

type Field = (typeof POSE_FIELDS)[number];

export interface StorySpline {
  at: number[];
  v: Record<Field, number[]>;
  m: Record<Field, number[]>;
}

export function buildSpline(keys: StoryKey[]): StorySpline {
  const at = keys.map((k) => k.at);
  const v = {} as StorySpline["v"], m = {} as StorySpline["m"];
  const n = keys.length;
  for (const f of POSE_FIELDS) {
    const y = keys.map((k) => k.pose[f]);
    const d = at.slice(1).map((x, i) => (y[i + 1] - y[i]) / Math.max(1e-6, x - at[i]));
    const t = new Array<number>(n).fill(0);
    for (let i = 1; i < n - 1; i++) {
      // Média harmônica ponderada: zero nos extremos locais, contínua no resto.
      if (d[i - 1] * d[i] <= 0) continue;
      const h0 = at[i] - at[i - 1], h1 = at[i + 1] - at[i];
      const w0 = 2 * h1 + h0, w1 = h1 + 2 * h0;
      t[i] = (w0 + w1) / (w0 / d[i - 1] + w1 / d[i]);
    }
    v[f] = y;
    m[f] = t;
  }
  return { at, v, m };
}

export function sampleSpline(sp: StorySpline, s: number, out: StoryPose): StoryPose {
  const { at } = sp;
  const last = at.length - 1;
  const x = Math.min(at[last], Math.max(at[0], s));
  let i = 0;
  while (i < last - 1 && x > at[i + 1]) i++;
  const h = at[i + 1] - at[i];
  const u = (x - at[i]) / h, u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = 3 * u2 - 2 * u3, h11 = u3 - u2;
  for (const f of POSE_FIELDS) {
    out[f] = h00 * sp.v[f][i] + h10 * h * sp.m[f][i] + h01 * sp.v[f][i + 1] + h11 * h * sp.m[f][i + 1];
  }
  return out;
}

export type Track = readonly (readonly [number, number])[];

/** Trilha escalar por trechos (suavizada por padrão), pura. */
export function track(keys: Track, s: number, linear = false): number {
  if (s <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, va] = keys[i], [b, vb] = keys[i + 1];
    if (s <= b) {
      const u = (s - a) / Math.max(1e-6, b - a);
      return va + (vb - va) * (linear ? u : u * u * (3 - 2 * u));
    }
  }
  return keys[keys.length - 1][1];
}
