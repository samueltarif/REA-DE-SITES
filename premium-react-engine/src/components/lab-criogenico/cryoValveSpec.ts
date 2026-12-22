export const DEMO_DURATION_SEC = 14;

/** Metadados dimensionais e normativos da válvula globo criogênica (ref. técnica HEROSE 01321 DN25 H370). */
export const CRYO_VALVE_SPECS = [
  { label: "Produto", value: "Válvula Globo Criogênica S. Tarif", origem: "Identidade autoral" },
  { label: "Referência base", value: "HEROSE 01321.2533.002 (solda de topo)", origem: "Catálogo CR_01321_en.pdf" },
  { label: "Diâmetro / Pressão", value: "DN25 (25 mm) · PN50", origem: "Confirmado no catálogo" },
  { label: "Face a face (FF)", value: "115 mm · solda topo ISO", origem: "Confirmado (RA 33,7 mm)" },
  { label: "Altura total (H)", value: "370 mm do eixo ao volante", origem: "Confirmado no catálogo" },
  { label: "Volante (B)", value: "Ø 100 mm em liga de alumínio", origem: "Confirmado no catálogo" },
  { label: "Faixa térmica", value: "-196 °C a +120 °C", origem: "Confirmado (LIN / LOX / LNG)" },
  { label: "Kvs / Massa", value: "11,5 m³/h · 2,4 kg", origem: "Confirmado no catálogo" },
  { label: "Variante", value: "Globo convencional H 370 mm (.002), sem mola de retenção", origem: "Catálogo CR_01321 (versões)" },
  { label: "Geometria interna", value: "Câmara em S, sede e folgas", origem: "Estimativa paramétrica FreeCAD" },
] as const;

export const ACTUATOR_TRANSLATE_PARTS = new Set([
  "Obturador_Bronze",
  "Vedacao_Obturador_PTFE",
  "Haste_Inox",
  "Volante_Aluminio",
  "Porca_Volante_Inox",
]);

export const ACTUATOR_SPIN_PARTS = new Set([
  "Haste_Inox",
  "Volante_Aluminio",
  "Porca_Volante_Inox",
]);

/** Deslocamento máximo do obturador em unidades de cena (12,5 mm × 0,0045). */
export const MAX_STROKE_Y = 0.05625;
/** Giro total do volante (2,5 voltas completas). */
export const HANDWHEEL_TURNS_RAD = Math.PI * 5;

/**
 * Vista explodida no eixo Y-up (mm do CAD × 0,0045). Cada peça sai ACIMA da anterior na pilha
 * (sem atravessar outra) e em sequência de desmontagem real: porca do volante → volante → porca da
 * gaxeta → gaxeta → mola → parafusos → castelo/tubo → haste → obturador → sede → meia-carcaça de corte.
 */
export const EXPLODE_OFFSET_YUP: Record<string, [number, number, number]> = {
  Corpo_Fundido_Nucleo: [0, 0, 0],
  Placa_STarif_Verso: [0, 0, 0],
  Corpo_Tampa_Corte: [0, 0, 0.34],
  Placa_STarif_Frente: [0, 0, 0.34],
  Sede_Inox: [0, -0.063, 0.2],
  Vedacao_Obturador_PTFE: [0, 0.054, 0.2],
  Obturador_Bronze: [0, 0.126, 0.2],
  Junta_Castelo_PTFE: [0, 0.234, 0],
  Castelo_Bronze: [0, 0.333, 0],
  Parafusos_Castelo: [0, 0.495, 0],
  Tubo_Extensao_Inox: [0, 0.5625, 0],
  Mola_Prensa_Gaxeta: [0, 0.702, 0],
  Gaxeta_Grafite_PTFE: [0, 0.792, 0],
  Porca_Prensa_Gaxeta: [0, 0.855, 0],
  Haste_Inox: [0, 0.4275, 0],
  Volante_Aluminio: [0, 0.9675, 0],
  Porca_Volante_Inox: [0, 1.08, 0],
};

/** Início (0..0,45) de cada peça na sequência de desmontagem; cada uma percorre 55% do comando. */
export const EXPLODE_START: Record<string, number> = {
  Porca_Volante_Inox: 0, Volante_Aluminio: 0.05, Porca_Prensa_Gaxeta: 0.1, Gaxeta_Grafite_PTFE: 0.14,
  Mola_Prensa_Gaxeta: 0.17, Parafusos_Castelo: 0.21, Castelo_Bronze: 0.27, Tubo_Extensao_Inox: 0.27,
  Junta_Castelo_PTFE: 0.3, Haste_Inox: 0.3, Obturador_Bronze: 0.43, Vedacao_Obturador_PTFE: 0.44,
  Sede_Inox: 0.45, Corpo_Tampa_Corte: 0.36, Placa_STarif_Frente: 0.36,
};

export const THERMAL_PRESETS = [
  { id: 0.0, label: "Ambiente (+20 °C)" },
  { id: 0.22, label: "Condensação" },
  { id: 0.48, label: "Cristais" },
  { id: 0.92, label: "Congelada (-196 °C)" },
] as const;
