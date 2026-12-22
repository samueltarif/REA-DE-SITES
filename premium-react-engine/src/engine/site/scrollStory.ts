/**
 * Roteiro de rolagem — funções PURAS e genéricas (nenhum produto específico aqui).
 *
 * A página é medida em "posição de história" s: a seção i ocupa o intervalo [i, i + 1).
 * Cada chave descreve a pose da câmera e do produto em um valor de s; entre chaves a pose é
 * interpolada. Tudo é função de s: rolar para trás reproduz exatamente o mesmo caminho (reversível).
 */
import * as THREE from "three";

export interface StoryPose {
  /** Órbita da câmera em graus (azimute e elevação) e distância ao alvo. */
  az: number;
  el: number;
  dist: number;
  /** Ponto observado. */
  tx: number;
  ty: number;
  tz: number;
  fov: number;
  /** Deslocamento do produto na tela, em fração da viewport (+x direita, +y acima). */
  shiftX: number;
  shiftY: number;
  /** Giro do produto (rad), inclinação da câmera (rad) e linha do tempo do produto (0..1). */
  spin: number;
  roll: number;
  t: number;
  /** Amplitude do balanço ocioso (rad) aplicado ao giro, por tempo. */
  sway: number;
}

/**
 * Curva do trecho que CHEGA a uma chave: "inOut" repousa nas duas pontas (seções); "in" acelera
 * saindo da anterior e "out" desacelera chegando a esta; uma chave de passagem usa "in" e a seguinte
 * "out", então a câmera atravessa a chave sem parar. "linear" trava a pose à rolagem (ex.: subir junto).
 */
export type StoryEase = "inOut" | "in" | "out" | "linear";

export interface StoryKey {
  at: number;
  pose: StoryPose;
  ease?: StoryEase;
}

export const POSE_FIELDS = ["az", "el", "dist", "tx", "ty", "tz", "fov", "shiftX", "shiftY", "spin", "roll", "t", "sway"] as const;

export const emptyPose = (): StoryPose => ({
  az: 0, el: 0, dist: 4, tx: 0, ty: 0, tz: 0, fov: 30, shiftX: 0, shiftY: 0, spin: 0, roll: 0, t: 0, sway: 0,
});

/** Cria uma sequência de chaves herdando da anterior apenas o que não foi informado. */
export function buildKeys(base: StoryPose, steps: { at: number; pose: Partial<StoryPose>; ease?: StoryEase }[]): StoryKey[] {
  let prev = base;
  return steps.map((s) => {
    prev = { ...prev, ...s.pose };
    return { at: s.at, pose: prev, ease: s.ease };
  });
}

/** Aplica um ajuste (ex.: celular) a todas as chaves, mantendo os instantes. */
export function mapKeys(keys: StoryKey[], fn: (p: StoryPose, at: number) => Partial<StoryPose>): StoryKey[] {
  return keys.map((k) => ({ at: k.at, pose: { ...k.pose, ...fn(k.pose, k.at) }, ease: k.ease }));
}

const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** Curvas quadráticas para trechos de passagem (velocidade de entrada/saída igual a 2: emendas suaves). */
const EASES: Record<StoryEase, (x: number) => number> = {
  inOut: easeInOut,
  in: (x) => x * x,
  out: (x) => 1 - (1 - x) * (1 - x),
  linear: (x) => x,
};

/**
 * Amostra a pose em s, sem alocar (escreve em `out`). A câmera usa suavização cúbica entre chaves
 * (repousa em cada seção); a linha do tempo do produto (t) é linear para um movimento contínuo.
 */
export function sampleStory(keys: StoryKey[], s: number, out: StoryPose): StoryPose {
  if (!keys.length) return out;
  if (s <= keys[0].at) return Object.assign(out, keys[0].pose);
  const last = keys[keys.length - 1];
  if (s >= last.at) return Object.assign(out, last.pose);
  let i = 0;
  while (i < keys.length - 2 && s > keys[i + 1].at) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const u = (s - a.at) / Math.max(1e-6, b.at - a.at);
  const e = EASES[b.ease ?? "inOut"](u);
  for (const f of POSE_FIELDS) {
    const k = f === "t" ? u : e;
    out[f] = a.pose[f] + (b.pose[f] - a.pose[f]) * k;
  }
  return out;
}

export interface ColorStop {
  at: number;
  hex: string;
}

/** Paleta por seção: interpola cores em s (sem alocar). */
export function sampleColor(stops: ColorStop[], s: number, out: THREE.Color, tmp = new THREE.Color()): THREE.Color {
  if (!stops.length) return out;
  if (s <= stops[0].at) return out.set(stops[0].hex);
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (s <= b.at) {
      const u = (s - a.at) / Math.max(1e-6, b.at - a.at);
      return out.set(a.hex).lerp(tmp.set(b.hex), easeInOut(u));
    }
  }
  return out.set(stops[stops.length - 1].hex);
}

/**
 * Converte a rolagem em posição de história a partir dos topos e alturas das seções (px).
 * Seção i: s = i + fração já rolada dela. Fora do intervalo, satura nas pontas.
 */
export function storyPositionFromScroll(scrollY: number, tops: number[], heights: number[]): number {
  if (!tops.length) return 0;
  if (scrollY <= tops[0]) return 0;
  for (let i = tops.length - 1; i >= 0; i--) {
    if (scrollY >= tops[i]) {
      const f = (scrollY - tops[i]) / Math.max(1, heights[i]);
      return i + Math.min(f, 1);
    }
  }
  return 0;
}

/** Amortecimento exponencial independente da taxa de quadros. */
export const damp = (current: number, target: number, lambda: number, dt: number) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));
