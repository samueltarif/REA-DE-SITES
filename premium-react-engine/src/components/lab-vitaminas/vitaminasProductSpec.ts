import type { StageWindow } from "@/engine/product/productPose";

/**
 * Especificação do produto S. Tarif — Vitaminas em Gomas.
 * Tudo o que é específico deste GLB fica aqui (nomes de nós, folgas, etapas), e não nos módulos
 * genéricos do motor. Coordenadas de gargalo e tampa são MEDIDAS no modelo em tempo de execução.
 */
export const PRODUCT_NODES = {
  root: "Produto_S_Tarif_Root",
  jarPivot: "Pivot_Frasco_Vidro",
  jarMesh: "Frasco_Vidro",
  lidPivot: "Pivot_Tampa_Rosca",
  lidMesh: "Tampa_Frasco",
  labelPivot: "Pivot_Rotulo",
  gummyGroup: "Grupo_Gomas_Internas",
  fruitsGroup: "Grupo_Frutas_Organicas",
  waterGroup: "Grupo_Agua_3D",
  waterFloor: "Agua_Superficie_Ondas",
  gummyPrefix: "Goma_",
  fruitPrefixes: ["Morango_", "Framboesa_", "Folha_"],
} as const;

export const DEMO_DURATION_SEC = 7.2;
export const HERO_GUMMY_COUNT = 14;

export const PRODUCT_CLEARANCES = {
  /** Raio interno útil do gargalo (perfil medido do vidro na altura da rosca). */
  neckInnerRadius: 0.257,
  /** Folga vertical da tampa acima da boca do frasco antes de deslizar para o lado. */
  lidLiftClearance: 0.06,
  /** Distância livre entre a borda do frasco e a tampa estacionada ao lado. */
  lidAsideGap: 0.12,
  /** Altura de passagem das gomas acima da boca antes de abrirem em arco. */
  gummyExitClearance: 0.12,
  /** Raio máximo do arco das gomas (mantém o lado da tampa livre). */
  gummyArcMaxRadius: 0.78,
};

/** Oito etapas: a MESMA tabela alimenta a animação e os rótulos da interface. */
export const DEMO_STAGES: StageWindow[] = [
  { label: "Tampa desenrosca e se afasta", from: 0.0, to: 0.2 },
  { label: "Frasco inclina suavemente", from: 0.2, to: 0.27 },
  { label: "Gomas saem pelo gargalo", from: 0.27, to: 0.41 },
  { label: "Trajetórias curvas das gomas", from: 0.41, to: 0.52 },
  { label: "Gomas e frutas suspensas no ar", from: 0.52, to: 0.58 },
  { label: "Gomas e frutas retornam", from: 0.58, to: 0.84 },
  { label: "Frasco volta ao prumo", from: 0.84, to: 0.88 },
  { label: "Tampa volta e fecha", from: 0.88, to: 1.0 },
];

export const DEMO_TIMING = {
  lidOpen: [0.0, 0.2] as const,
  lidClose: [0.86, 1.0] as const,
  tiltIn: [0.16, 0.27] as const,
  tiltOut: [0.8, 0.88] as const,
  /** Saída: subida pelo gargalo e arco; `stagger` é o atraso entre gomas. */
  exitRise: 0.26,
  exitArc: 0.34,
  exitSpan: 0.11,
  returnArc: 0.58,
  returnDrop: 0.65,
  returnSpan: 0.09,
  stagger: 0.0072,
  fruitsOut: [0.36, 0.58] as const,
  fruitsBack: [0.6, 0.82] as const,
};

export const JAR_TILT = { z: 0.09, x: -0.04 };
export const IDLE_LABEL = "Pronta · 8 etapas";
export const DONE_LABEL = "Ciclo completo (reversível)";
