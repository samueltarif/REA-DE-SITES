/**
 * Roteiro cinematográfico do site S. Tarif — Vitaminas em Gomas.
 * Seções (índice = posição de história s): 0 início · 1 frasco · 2 ritual (longa, fixa) ·
 * 3 composição · 4 sensorial · 5 gomas · 6 adquirir · 7 dúvidas · 8 final.
 *
 * `t` é a linha do tempo do produto já existente (vitaminasDemoTimeline, 0..1):
 * 0 fechado → 0,2 tampa aberta → 0,27 inclinado → 0,52 gomas suspensas → 0,58 início do retorno → 1 fechado.
 * Nesta narrativa a dispersão acontece no ritual, a suspensão atravessa composição, sensorial e gomas,
 * e a recomposição (com um giro completo) acontece na entrada da seção comercial.
 */
import { buildKeys, ColorStop, emptyPose, mapKeys, StoryKey } from "@/engine/site/scrollStory";

const TURN = Math.PI * 2;
/** No ritual (s 2 → 2,62) a abertura segue a rolagem em linha reta: t em função de s. */
const tr = (s: number) => +((0.53 * (s - 2)) / 0.62).toFixed(4);

const BASE = {
  ...emptyPose(),
  az: -12,
  el: 7,
  dist: 4.45,
  ty: 0.74,
  fov: 30,
  shiftX: 0.17,
  spin: 0.3,
  sway: 0.13,
};

/**
 * Roteiro de câmera (computador). Chaves inteiras = repouso de cada seção; chaves fracionárias com
 * curva "in" são PASSAGENS: a câmera acelera para elas e segue sem parar (chegada "out" na seção),
 * produzindo órbitas, mergulhos e aproximações macro assimétricas entre as seções.
 */
export const DESKTOP_KEYS: StoryKey[] = buildKeys(BASE, [
  { at: 0, pose: {} },
  { at: 0.55, ease: "in", pose: { az: 8, el: 1, dist: 4.1, ty: 0.86, shiftX: -0.2, roll: -0.012, spin: 0.02, sway: 0.08 } },
  { at: 1, ease: "out", pose: { az: 27, el: -3, dist: 4.65, ty: 0.9, fov: 27, shiftX: -0.21, spin: -0.32, roll: -0.022, sway: 0.05 } },
  // Passagem sabor → ritual: sobe pela esquerda enquanto o título do ritual entra embaixo, depois desce à direita.
  { at: 1.27, pose: { az: 20, el: 8, dist: 4.4, ty: 0.95, fov: 28, shiftX: -0.2, shiftY: 0.15, roll: -0.01, spin: -0.22 } },
  { at: 1.52, ease: "in", pose: { az: 12, el: 17, dist: 3.4, ty: 1.22, fov: 30, shiftX: 0.21, shiftY: -0.12, roll: 0.012, spin: -0.12 } },
  { at: 2, ease: "out", pose: { az: 0, el: 12, dist: 4.5, ty: 1.05, fov: 31, shiftX: 0.1, shiftY: 0, spin: 0, roll: 0, sway: 0, t: 0 } },
  // Ritual: olhar para DENTRO do frasco quando a tampa sai, recuar quando as gomas sobem.
  { at: 2.24, pose: { az: -6, el: 40, dist: 2.7, ty: 1.22, fov: 32, shiftX: 0.12, t: tr(2.24) } },
  { at: 2.44, pose: { az: -20, el: 19, dist: 3.7, ty: 1.3, shiftX: 0.12, t: tr(2.44) } },
  { at: 2.62, pose: { az: -12, el: 11, dist: 5.1, ty: 1.16, fov: 31, t: 0.53 } },
  { at: 3, pose: { az: -22, el: 6, dist: 4.5, tx: -0.12, ty: 1.2, fov: 29, shiftX: 0.22, roll: 0.02, t: 0.54 } },
  // Inicia a travessia antes da entrada de "Experiência" e estaciona frasco, tampa e morangos bem à esquerda.
  { at: 3.4, ease: "in", pose: { az: 2, el: 12, dist: 4.55, tx: 0, ty: 1.2, shiftX: -0.02, shiftY: -0.05, roll: -0.01, t: 0.55 } },
  { at: 3.66, ease: "out", pose: { az: 10, el: 4, dist: 4.5, tx: -0.04, ty: 0.54, fov: 31, shiftX: -0.28, shiftY: -0.08, roll: -0.02, t: 0.56 } },
  { at: 4, pose: { az: 12, el: 2, dist: 4.5, tx: -0.05, ty: 0.52, fov: 31, shiftX: -0.28, shiftY: -0.08, roll: -0.022, t: 0.565 } },
  { at: 4.3, ease: "in", pose: { az: 14, el: 2, dist: 4.35, tx: -0.06, ty: 0.65, fov: 31, shiftX: -0.27, shiftY: -0.05, roll: -0.015, t: 0.568 } },
  { at: 4.68, ease: "out", pose: { az: -2, el: 3, dist: 3.1, tx: -0.28, ty: 1.66, fov: 28, shiftX: 0.27, shiftY: 0.02, roll: 0.01, t: 0.573 } },
  { at: 5, ease: "out", pose: { az: -6, dist: 3.0, tx: -0.3, ty: 1.72, el: 3, fov: 27, shiftX: 0.27, roll: 0.015, t: 0.575 } },
  { at: 5.32, pose: { t: 0.578 } },
  { at: 5.5, ease: "in", pose: { az: -30, el: 9, dist: 4.6, tx: -0.1, ty: 1.0, fov: 28, shiftX: -0.2, shiftY: -0.12, spin: 2.6, roll: 0.006, t: 0.764 } },
  { at: 6, ease: "out", pose: { az: -18, el: 6, dist: 4.6, tx: 0, ty: 0.78, fov: 29, shiftX: -0.21, shiftY: 0, spin: TURN - 0.35, roll: 0, t: 1, sway: 0.08 } },
  // Passagem kits → dúvidas: recua pela coluna central, entre o painel de compra e o título que entra.
  { at: 6.5, ease: "in", pose: { az: -2, el: 9, dist: 6.4, ty: 0.86, shiftX: 0.01, shiftY: 0.1, spin: TURN, sway: 0.06 } },
  { at: 7, ease: "out", pose: { az: 12, el: 12, dist: 4.9, ty: 0.8, shiftX: 0.25, shiftY: 0, spin: TURN + 0.5, sway: 0.1 } },
  // Passagem dúvidas → final: segura à direita e baixo enquanto o título sobe pelo centro.
  { at: 7.62, pose: { az: 10, el: 10, dist: 6.4, ty: 0.8, shiftX: 0.34, shiftY: -0.2, spin: TURN * 1.6, sway: 0.12 } },
  { at: 8, ease: "in", pose: { az: 0, el: 7, dist: 5.9, ty: 0.86, shiftX: 0, shiftY: 0, spin: TURN * 2, sway: 0.15 } },
  // Encerramento → rodapé: a pose fica travada à rolagem e o frasco sobe junto com a seção.
  { at: 9, ease: "linear", pose: { shiftY: 1 } },
]);

/**
 * Enquadramentos do celular (retrato): o produto ocupa a faixa de cima e o texto, sobre o véu da
 * página, a faixa de baixo. `y` = deslocamento vertical (fração da tela), `k` = afastamento extra.
 */
const MOBILE_FRAMING: { upTo: number; y: number; k: number }[] = [
  { upTo: 0.99, y: 0.23, k: 1.6 },
  { upTo: 1.99, y: 0.27, k: 1.85 },
  { upTo: 2.99, y: 0.15, k: 1.95 },
  { upTo: 3.99, y: 0.26, k: 1.45 },
  { upTo: 4.99, y: 0.22, k: 1.45 },
  { upTo: 5.99, y: 0.25, k: 1.3 },
  { upTo: 6.99, y: 0.25, k: 1.4 },
  { upTo: 7.99, y: 0.25, k: 1.4 },
  { upTo: 8.5, y: -0.02, k: 1.48 },
];

/** Nas passagens entre seções a faixa livre do celular fica EMBAIXO (o texto que sai já subiu). */
const MOBILE_PASSAGE_Y = -0.17;

export const MOBILE_KEYS: StoryKey[] = mapKeys(DESKTOP_KEYS, (p, at) => {
  const f = MOBILE_FRAMING.find((m) => at <= m.upTo) ?? MOBILE_FRAMING[MOBILE_FRAMING.length - 1];
  const passage = at % 1 !== 0 && DESKTOP_KEYS.some((k) => k.at === at && k.ease === "in");
  const y = passage ? MOBILE_PASSAGE_Y : at > 8.5 ? f.y + 1 : f.y;
  return { shiftX: p.shiftX * 0.1, shiftY: y, dist: p.dist * f.k * (passage ? 1.12 : 1), fov: p.fov + 4 };
});

/** Fundo da página por seção (a névoa da cena acompanha a mesma cor: produto sem moldura). */
export const BG_STOPS: ColorStop[] = [
  { at: 0, hex: "#ece3f8" },
  { at: 1, hex: "#f6f2fb" },
  { at: 2, hex: "#e9dff8" },
  { at: 2.7, hex: "#efe7fa" },
  { at: 3, hex: "#f7f3fb" },
  { at: 4, hex: "#e6e4f6" },
  { at: 5, hex: "#f6e8ef" },
  { at: 6, hex: "#f7f3fb" },
  { at: 7, hex: "#f3eef9" },
  { at: 8, hex: "#e3d6f5" },
  { at: 8.55, hex: "#8e73ba" },
  { at: 8.95, hex: "#241340" },
];

/** Brilho radial atrás do produto (rubi suave ↔ lavanda ↔ violeta do rodapé). */
export const GLOW_STOPS: ColorStop[] = [
  { at: 0, hex: "#f3c6d6" },
  { at: 1, hex: "#e3d3fa" },
  { at: 2, hex: "#f0c3d3" },
  { at: 4, hex: "#cfe0f1" },
  { at: 5, hex: "#f2b9cb" },
  { at: 6, hex: "#e6d7fb" },
  { at: 8, hex: "#eeb3c7" },
  { at: 8.75, hex: "#4a2a7a" },
  { at: 9, hex: "#241340" },
];

/** Etapa do ritual visível em função de t (legendas sincronizadas com a animação). */
export function ritualStepAt(t: number, steps: { from: number }[]): number {
  let idx = -1;
  steps.forEach((s, i) => {
    if (t >= s.from - 1e-4) idx = i;
  });
  return idx;
}
