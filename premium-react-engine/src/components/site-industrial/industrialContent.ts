/** Textos do Site 02 (pt-BR). Dados: ficha de referência do tipo, DN25 e altura 370 mm. */
export const BRAND = { name: "S. Tarif", line: "Industrial" };
export const SIGNATURE = "Design e desenvolvimento por S. Tarif";

export const SCENE_IDS = [
  "presenca", "materia", "gesto", "orvalho", "congelamento", "menos-196", "interior", "fluxo", "anatomia", "retorno", "dados", "contato",
] as const;
export type SceneId = (typeof SCENE_IDS)[number];

export interface SceneCopy {
  id: SceneId;
  /** Altura da cena em telas (computador e celular). */
  h: [number, number];
  title?: string[];
  text?: string;
  /** Janela local (0..1) em que o texto aparece e some. */
  win: [number, number];
  place: "left" | "right" | "low" | "high";
}

export const SCENES: SceneCopy[] = [
  { id: "presenca", h: [1.7, 1.5], title: ["Controle", "no limite", "do frio."], text: "Válvula globo criogênica com haste estendida.", win: [-1, 0.46], place: "left" },
  { id: "materia", h: [1.6, 1.4], title: ["Inox, bronze", "e alumínio."], text: "Cada um no seu lugar.", win: [0.1, 0.8], place: "left" },
  { id: "gesto", h: [1.6, 1.4], title: ["Um gesto", "abre a", "passagem."], win: [0.08, 0.82], place: "right" },
  { id: "orvalho", h: [1.5, 1.4], title: ["O ar encontra", "o metal frio."], text: "E deixa a primeira gota.", win: [0.12, 0.82], place: "left" },
  { id: "congelamento", h: [2.2, 1.9], title: ["A extensão", "afasta a vedação", "do frio."], text: "O gelo sobe. O volante continua ao alcance da mão.", win: [0.1, 0.78], place: "right" },
  { id: "menos-196", h: [1.9, 1.7], text: "Passe a mão sobre o gelo.", win: [0.3, 0.86], place: "left" },
  { id: "interior", h: [1.7, 1.5], title: ["Por dentro,", "um caminho", "em S."], win: [0.34, 0.92], place: "low" },
  { id: "fluxo", h: [3, 2.6], title: ["Vazão regulada", "pela posição", "do obturador."], win: [0.73, 0.98], place: "right" },
  { id: "anatomia", h: [4.4, 4], win: [0, 1], place: "left" },
  { id: "retorno", h: [3.2, 2.9], title: ["Tudo volta", "ao seu lugar."], text: "Da última gota ao metal seco.", win: [0.36, 0.66], place: "left" },
];

/** Peças da anatomia, de baixo para cima, com a janela local em que cada nome aparece. */
export const PARTS: { mesh: string[]; name: string; material: string }[] = [
  { mesh: ["Corpo_Fundido_Nucleo"], name: "Corpo", material: "Aço inox fundido 1.4308 (CF8)" },
  { mesh: ["Vedacao_Obturador_PTFE"], name: "Vedação", material: "PTFE com 25% de carbono" },
  { mesh: ["Obturador_Bronze"], name: "Obturador", material: "Latão CW614N" },
  { mesh: ["Castelo_Bronze"], name: "Castelo", material: "Bronze CC493K" },
  { mesh: ["Haste_Inox"], name: "Haste", material: "Aço inox 1.4301" },
  { mesh: ["Tubo_Extensao_Inox"], name: "Extensão", material: "Aço inox 1.4541 (TP321)" },
  { mesh: ["Gaxeta_Grafite_PTFE"], name: "Gaxeta", material: "Grafite e PTFE" },
  { mesh: ["Volante_Aluminio", "Porca_Volante_Inox"], name: "Volante", material: "Liga de alumínio" },
];
export const ANATOMY_WIN: [number, number] = [0.3, 0.94];

export const DATA = {
  title: "Dados de referência",
  rows: [
    ["Diâmetro e pressão nominal", "DN25 · PN50"],
    ["Faixa de trabalho", "−196 °C a +120 °C"],
    ["Conexão", "Solda de topo, Ø 33,7 × 2,0 mm"],
    ["Face a face", "115 mm"],
    ["Altura", "370 mm"],
    ["Volante", "Ø 100 mm"],
    ["Kvs", "11,5 m³/h"],
    ["Massa", "cerca de 2,4 kg"],
  ] as [string, string][],
  uses: "Para gases do ar, vapores e gases liquefeitos criogênicos, incluindo GNL.",
};

export const CONTACT = {
  title: "Vamos conversar sobre o seu projeto.",
  name: "Nome", email: "E-mail", message: "Mensagem", send: "Enviar mensagem",
  sent: "Obrigado. Este é um formulário demonstrativo: nenhum dado foi enviado.",
  demo: "Produto demonstrativo. Os dados técnicos são de referência e não representam uma oferta comercial.",
};

export const NAV: { id: SceneId; label: string }[] = [
  { id: "anatomia", label: "Anatomia" }, { id: "dados", label: "Dados" }, { id: "contato", label: "Contato" },
];
export const LOADER_CAPTION = "Preparando";
