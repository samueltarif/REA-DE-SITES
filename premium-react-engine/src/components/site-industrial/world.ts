/** Estado único do Site 02, escrito uma vez por quadro e lido por válvula, luz, efeitos e página. */
import * as THREE from "three";
import { evaluateThermalState, ThermalPhaseState } from "@/engine/vfx/cryogenicFrost";
import { sampleColor } from "@/engine/site/scrollStory";
import { track } from "@/engine/site/storySpline";
import { ANATOMY_WIN, PARTS } from "./industrialContent";
import { BG_STOPS, GLOW_STOPS, TRACKS } from "./industrialStory";

export interface IndustrialWorld {
  s: number;
  /** Abertura cinematográfica: 0 = congelada no escuro, 1 = página em repouso. */
  intro: number;
  thermal: ThermalPhaseState;
  open: number;
  cut: number;
  explode: number;
  dark: number;
  env: number;
  number: number;
  back: number;
  glow: number;
  /** Peça em destaque na anatomia (-1 = nenhuma). */
  part: number;
  /** Frio visual 0..1 (tipografia contrai com ele). */
  cold: number;
  bg: THREE.Color;
  halo: THREE.Color;
  /** 1 = conteudo em fluxo (dados e contato) sobre a cena. */
  flow: number;
  tunnel: number;
  shiftX: number;
  shiftY: number;
  dist: number;
}

export function createWorld(): IndustrialWorld {
  return {
    s: 0, intro: 0, thermal: evaluateThermalState(0, 0.78), open: 0, cut: 0, explode: 0, dark: 1, env: 0, number: 1, back: 1, glow: 0,
    part: -1, cold: 1, bg: new THREE.Color("#12181f"), halo: new THREE.Color("#2e4a64"), flow: 0, tunnel: 0, shiftX: 0, shiftY: 0, dist: 2,
  };
}

const smooth = (x: number) => x * x * (3 - 2 * x);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const tmp = new THREE.Color(), cold = new THREE.Color("#12181f"), coldHalo = new THREE.Color("#2e4a64"), glacial = new THREE.Color("#6f8ca5"), glacialHalo = new THREE.Color("#c3d8e8");

export function partAt(s: number): number {
  const p = (s - 8 - ANATOMY_WIN[0]) / (ANATOMY_WIN[1] - ANATOMY_WIN[0]);
  return p < 0 || p >= 1 ? -1 : Math.floor(p * PARTS.length);
}

/** Pura em (s, intro): rolar para trás reproduz exatamente o caminho inverso. */
export function sampleWorld(w: IndustrialWorld, s: number, intro: number): IndustrialWorld {
  w.s = s;
  w.intro = intro;
  // Degelo da abertura: do gelo máximo ao metal seco enquanto o escuro vira branco.
  const e = smooth(Math.min(1, Math.max(0, (intro - 0.18) / 0.74)));
  w.thermal = intro < 1 ? evaluateThermalState(0, mix(0.78, 1, e)) : evaluateThermalState(0, track(TRACKS.cycle, s, true));
  // Metal seco: no fim da abertura e depois da ultima gota (cycle = 1 ainda guarda a pelicula do degelo).
  const dry = intro < 1 ? smooth(Math.min(1, Math.max(0, (e - 0.8) / 0.2))) : s < 5 ? 0 : track(TRACKS.dry, s);
  if (dry > 0) {
    w.thermal.thaw *= 1 - dry;
    w.thermal.freeze *= 1 - dry;
  }
  w.open = track(TRACKS.open, s);
  w.cut = track(TRACKS.cut, s);
  w.explode = track(TRACKS.explode, s);
  w.dark = mix(1, track(TRACKS.dark, s), e);
  w.env = track(TRACKS.env, s) - (1 - e) * 1.6;
  w.number = Math.max(track(TRACKS.number, s), intro < 1 ? 1 - smooth(Math.min(1, Math.max(0, (intro - 0.52) / 0.22))) : 0);
  w.back = mix(1, track(TRACKS.back, s), e);
  w.glow = track(TRACKS.glow, s);
  w.part = partAt(s);
  w.flow = track(TRACKS.flow, s);
  w.tunnel = track(TRACKS.tunnel, s);
  w.cold = Math.min(1, Math.max(0, (20 - w.thermal.tempCelsius) / 216));
  sampleColor(BG_STOPS, s, w.bg, tmp);
  sampleColor(GLOW_STOPS, s, w.halo, tmp);
  if (e < 1) {
    // Passa pelo azul glacial (a mistura direta entre preto e branco daria um cinza morto).
    const a = Math.min(1, e / 0.5), b = Math.max(0, (e - 0.5) / 0.5);
    w.bg.lerp(tmp.copy(cold).lerp(glacial, a), 1 - b);
    w.halo.lerp(tmp.copy(coldHalo).lerp(glacialHalo, a), 1 - b);
  }
  return w;
}
