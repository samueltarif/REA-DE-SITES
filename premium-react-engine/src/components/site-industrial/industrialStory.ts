/** Roteiro de câmera e de atmosfera do Site 02: dados puros, função só da posição s. */
import { buildKeys, ColorStop, emptyPose, mapKeys, StoryPose } from "@/engine/site/scrollStory";
import { buildSpline, Track } from "@/engine/site/storySpline";

const base: StoryPose = { ...emptyPose(), az: 24, el: 3, dist: 2.1, ty: 0.62, fov: 30, shiftX: 0.2 };

const DESKTOP = buildKeys(base, [
  // 1 Presença: monumental, sobe do corpo ao volante.
  { at: 0, pose: {} },
  { at: 0.55, pose: { az: 4, el: 7, dist: 2.0, ty: 1.4, shiftX: 0.19 } },
  // 2 Matéria: macro lateral, o reflexo percorre os metais.
  { at: 1.15, pose: { az: -38, el: 13, dist: 1.2, ty: 0.44, shiftX: 0.18 } },
  { at: 1.75, pose: { az: -66, el: 19, dist: 1.1, ty: 0.42, shiftX: 0.2 } },
  // 3 Gesto: o volante visto de cima.
  { at: 2.15, pose: { az: -30, el: 58, dist: 1.25, ty: 1.66, shiftX: -0.17 } },
  { at: 2.8, pose: { az: 22, el: 50, dist: 1.15, ty: 1.66, shiftX: -0.18 } },
  // 4 Orvalho: desce ao corpo.
  { at: 3.3, pose: { az: 44, el: 14, dist: 1.3, ty: 0.25, shiftX: 0.18 } },
  { at: 3.8, pose: { az: 34, el: 9, dist: 1.2, ty: 0.24, shiftX: 0.18 } },
  // 5 Congelamento: sobe com a geada.
  { at: 4.2, pose: { az: 6, el: 8, dist: 1.45, ty: 0.42, shiftX: -0.17 } },
  { at: 4.85, pose: { az: -34, el: 5, dist: 1.5, ty: 1.2, shiftX: -0.18 } },
  // 6 -196: o número atrás do gelo, contraluz.
  { at: 5.2, pose: { az: -22, el: 6, dist: 1.8, ty: 0.42, shiftX: 0.22 } },
  { at: 5.78, pose: { az: 16, el: 13, dist: 1.4, ty: 0.36, shiftX: 0.24 } },
  // 7 Interior: frontal, a meia-carcaça se dissolve.
  { at: 6.25, pose: { az: 8, el: 5, dist: 1.45, ty: 0.25, shiftX: 0.17 } },
  { at: 6.85, pose: { az: -8, el: 6, dist: 1.36, ty: 0.23, shiftX: 0.18 } },
  // 8 Fluxo: entra pela tubulação e segue a passagem até a sede.
  { at: 7.14, pose: { az: -60, el: 5, dist: 0.6, tx: -0.2, ty: 0.18, fov: 38, shiftX: 0 } },
  { at: 7.27, pose: { az: -87, el: 1, dist: 0.34, tx: -0.12, ty: 0.172, tz: 0.004, fov: 54 } },
  { at: 7.4, pose: { az: -80, el: 5, dist: 0.16, tx: -0.075, ty: 0.142, tz: 0.012, fov: 60 } },
  { at: 7.52, pose: { az: -34, el: 9, dist: 0.24, tx: -0.01, ty: 0.15, tz: 0.02, fov: 50, shiftX: -0.05 } },
  { at: 7.64, pose: { az: 12, el: 10, dist: 0.8, tx: 0.02, ty: 0.19, tz: 0, fov: 38, shiftX: -0.16 } },
  { at: 7.76, pose: { az: 17, el: 9, dist: 1.42, tx: 0, ty: 0.25, fov: 32, shiftX: -0.235 } },
  { at: 7.94, pose: { az: 24, el: 8, dist: 1.5, shiftX: -0.24 } },
  // 9 Anatomia: recuo, desmontagem e subida pela pilha, uma peça por vez.
  { at: 8.16, pose: { az: 30, el: 7, dist: 3.9, ty: 1.15, shiftX: 0.1, fov: 32 } },
  { at: 8.34, pose: { az: 26, el: 10, dist: 1.35, ty: 0.24, tz: 0.06, shiftX: 0.18, fov: 32 } },
  { at: 8.42, pose: { az: 22, el: 12, dist: 1.22, ty: 0.26, tz: 0.12, shiftX: 0.16 } },
  { at: 8.5, pose: { az: 16, el: 9, dist: 1.16, ty: 0.34, tz: 0.12 } },
  { at: 8.58, pose: { az: 8, el: 12, dist: 1.05, ty: 0.76, tz: 0, shiftX: 0.18 } },
  { at: 8.66, pose: { az: 0, el: 6, dist: 1.0, ty: 0.98 } },
  { at: 8.74, pose: { az: -10, el: 3, dist: 2.0, ty: 1.56 } },
  { at: 8.82, pose: { az: -20, el: 8, dist: 1.05, ty: 2.34 } },
  { at: 8.9, pose: { az: -32, el: 27, dist: 1.4, ty: 2.76 } },
  // 10 Retorno: remonta em plano aberto e volta ao branco.
  { at: 9.16, pose: { az: -10, el: 6, dist: 4.6, ty: 1.3, shiftX: 0.18, fov: 30 } },
  { at: 9.6, pose: { az: 20, el: 4, dist: 4.1, ty: 0.98, shiftX: 0.2 } },
  // Dados e contato.
  { at: 10.1, pose: { az: 34, el: 6, dist: 4.4, ty: 1.03, shiftX: 0.24 } },
  { at: 10.9, pose: { az: 62, el: 9, dist: 4.4, ty: 1.03, shiftX: 0.24 } },
  { at: 11.4, pose: { az: 78, el: 5, dist: 4.3, ty: 1.02, shiftX: 0.24 } },
  { at: 12, pose: { az: 86, el: 3, dist: 4.3, ty: 1.02, shiftX: 0.24 } },
]);

/** Celular e tablet em pé: direção própria, válvula acima e texto abaixo. */
const PORTRAIT = mapKeys(DESKTOP, (p, at) => {
  const tunnel = at > 7.1 && at < 7.6, hero = at < 1, end = at > 9, cold = at > 5 && at < 6;
  return {
    shiftX: 0,
    shiftY: tunnel ? 0.05 : end ? 0.12 : cold ? 0.17 : 0.14,
    dist: end ? 6 : hero ? 6 - at * 1.6 : tunnel ? p.dist * 1.06 : p.dist * (p.dist < 1.6 ? 1.9 : 1.45),
    ty: end || hero ? 0.92 : p.ty,
  };
});
/** Trecho da cena 10 em que a página volta a correr (altura 2,9 telas): a válvula sobe com o conteúdo. */
export const PORTRAIT_EXIT: [number, number] = [9 + 1.9 / 2.9, 10];

export const DESKTOP_SPLINE = buildSpline(DESKTOP);
export const PORTRAIT_SPLINE = buildSpline(PORTRAIT);

/** Pose de onde parte a abertura: macro do castelo congelado, no escuro. */
export const INTRO_POSE: StoryPose = { ...base, az: -64, el: 17, dist: 0.78, ty: 0.38, fov: 34, shiftX: 0.3, roll: -0.1 };

export const BG_STOPS: ColorStop[] = [
  { at: 0, hex: "#eff3f7" }, { at: 1.9, hex: "#e6ebf0" }, { at: 3, hex: "#d5dee7" }, { at: 3.84, hex: "#b7c6d4" },
  { at: 4.1, hex: "#435567" }, { at: 4.8, hex: "#1b242e" }, { at: 5.5, hex: "#12181f" }, { at: 8.2, hex: "#0f141a" },
  { at: 8.96, hex: "#1a222b" }, { at: 9.32, hex: "#b4c2ce" }, { at: 9.6, hex: "#dce4eb" }, { at: 10, hex: "#eff3f7" }, { at: 12, hex: "#e4eaf0" },
];
export const GLOW_STOPS: ColorStop[] = [
  { at: 0, hex: "#ffffff" }, { at: 3, hex: "#eef4f9" }, { at: 3.9, hex: "#d6e3ee" }, { at: 4.4, hex: "#8ba6bd" }, { at: 5, hex: "#35506a" },
  { at: 5.6, hex: "#2e4a64" }, { at: 7.3, hex: "#1c3346" }, { at: 8.9, hex: "#33475a" }, { at: 9.32, hex: "#d3dfe9" }, { at: 9.7, hex: "#ffffff" }, { at: 12, hex: "#ffffff" },
];

/** Trilhas da válvula e da atmosfera. */
export const TRACKS = {
  /** Ciclo térmico (0..1) de evaluateThermalState: a rolagem é a temperatura. */
  cycle: [[0, 0], [2.7, 0.03], [3.05, 0.09], [3.9, 0.29], [4.9, 0.7], [5.35, 0.78], [8.0, 0.79], [8.26, 0.945], [9.2, 0.955], [9.66, 1]] as Track,
  open: [[2.12, 0], [2.86, 1], [7.94, 1], [8.12, 0]] as Track,
  cut: [[6.12, 0], [6.62, 1], [9.12, 1], [9.38, 0]] as Track,
  explode: [[8.08, 0], [8.33, 1], [8.94, 1], [9.24, 0]] as Track,
  /** 0 = tenda branca, 1 = estúdio escuro. */
  dark: [[3.3, 0], [4.25, 0.45], [4.95, 1], [7.96, 1], [8.3, 0.6], [8.94, 0.55], [9.5, 0]] as Track,
  /** Rotação do ambiente (rad): o reflexo percorre o metal. */
  env: [[0, 0], [1, 0.5], [1.9, 3.1], [3.2, 3.6], [6, 4.4], [9, 5.6], [10, 6.28], [12, 7.4]] as Track,
  /** Número monumental atrás do gelo. */
  number: [[4.95, 0], [5.25, 1], [5.8, 1], [6.08, 0]] as Track,
  back: [[4.4, 0], [5.1, 1], [5.9, 1], [6.3, 0.5], [8.2, 0.7], [9.4, 0]] as Track,
  /** Depois do degelo o metal seca por completo. */
  dry: [[9.55, 0], [9.95, 1]] as Track,
  /** Durante a passagem pelo interior a marca sai de cena. */
  tunnel: [[7.02, 0], [7.14, 1], [7.66, 1], [7.8, 0]] as Track,
  flow: [[9.5, 0], [9.9, 1]] as Track,
  glow: [[6.5, 0], [7.2, 1], [7.94, 1], [8.1, 0]] as Track,
};
