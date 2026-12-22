import * as THREE from "three";

/**
 * ProductPose — núcleo genérico de poses de produto.
 * A pose de cada quadro é sempre calculada de forma ABSOLUTA a partir da pose original capturada:
 * restaura-se a base e aplicam-se as camadas (demonstração, controles manuais). Sem resíduos.
 */
export interface PoseBase {
  nodes: THREE.Object3D[];
  pos: Map<THREE.Object3D, THREE.Vector3>;
  rot: Map<THREE.Object3D, THREE.Euler>;
  scale: Map<THREE.Object3D, THREE.Vector3>;
}

export function capturePoseBase(root: THREE.Object3D): PoseBase {
  const base: PoseBase = { nodes: [], pos: new Map(), rot: new Map(), scale: new Map() };
  root.traverse((o) => {
    base.nodes.push(o);
    base.pos.set(o, o.position.clone());
    base.rot.set(o, o.rotation.clone());
    base.scale.set(o, o.scale.clone());
  });
  return base;
}

export function restorePoseBase(base: PoseBase): void {
  for (const o of base.nodes) {
    o.position.copy(base.pos.get(o)!);
    o.rotation.copy(base.rot.get(o)!);
    o.scale.copy(base.scale.get(o)!);
  }
}

export const clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);

export function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / Math.max(1e-5, e1 - e0));
  return t * t * (3 - 2 * t);
}

/** Suavização mais macia nas pontas (quíntica), usada em trajetórias. */
export function smootherstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / Math.max(1e-5, e1 - e0));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/** Etapa nomeada da sequência: rótulo exibido e janela real de progresso. */
export interface StageWindow {
  label: string;
  from: number;
  to: number;
}

/** Rótulo da etapa ativa; usa a MESMA tabela de janelas que a animação (sem dessincronia). */
export function stageLabelAt(stages: StageWindow[], t: number, idle: string, done: string): string {
  if (t <= 0) return idle;
  if (t >= 1) return done;
  let current = stages[0];
  for (const s of stages) if (t >= s.from) current = s;
  const idx = stages.indexOf(current) + 1;
  return `${String(idx).padStart(2, "0")}/${String(stages.length).padStart(2, "0")} · ${current.label}`;
}

/** Percentual exibido: 0 somente na pose original e 100 somente no fim real (nada de 1%/99% presos). */
export function progressPercent(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 100;
  return Math.min(99, Math.max(1, Math.round(t * 100)));
}

/** Caixa envolvente (mundo) das malhas visíveis de uma raiz, com filtro opcional. */
export function measureBox(
  root: THREE.Object3D,
  include: (o: THREE.Object3D) => boolean = () => true,
  out = new THREE.Box3(),
): THREE.Box3 {
  out.makeEmpty();
  const tmp = new THREE.Box3();
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !include(o)) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    tmp.copy(mesh.geometry.boundingBox!).applyMatrix4(mesh.matrixWorld);
    out.union(tmp);
  });
  return out;
}

/**
 * Pré-calcula as caixas envolventes ao longo do progresso (0..1) de uma animação.
 * `apply(t)` deve escrever a pose absoluta do instante t. A pose base é restaurada no fim.
 */
export function sampleEnvelope(
  base: PoseBase,
  root: THREE.Object3D,
  apply: (t: number) => void,
  include: (o: THREE.Object3D) => boolean,
  samples = 48,
): THREE.Box3[] {
  const boxes: THREE.Box3[] = [];
  for (let k = 0; k <= samples; k++) {
    restorePoseBase(base);
    apply(k / samples);
    boxes.push(measureBox(root, include));
  }
  restorePoseBase(base);
  root.updateMatrixWorld(true);
  return boxes;
}

/** União das caixas amostradas dentro de [t - back, t + ahead]: enquadramento com antecipação. */
export function envelopeWindow(boxes: THREE.Box3[], t: number, back: number, ahead: number, out = new THREE.Box3()) {
  out.makeEmpty();
  const n = boxes.length - 1;
  const k0 = Math.max(0, Math.floor((t - back) * n));
  const k1 = Math.min(n, Math.ceil((t + ahead) * n));
  for (let k = k0; k <= k1; k++) out.union(boxes[k]);
  return out;
}
