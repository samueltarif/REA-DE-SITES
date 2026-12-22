import * as THREE from "three";
import { capturePoseBase, measureBox, PoseBase, smootherstep } from "@/engine/product/productPose";
import { HERO_GUMMY_COUNT, PRODUCT_CLEARANCES as C, PRODUCT_NODES as N } from "./vitaminasProductSpec";

/** Trajetória de uma goma no espaço local do frasco: base → eixo → acima da boca → arco externo. */
export interface GummyPath {
  node: THREE.Object3D;
  p0: THREE.Vector3;
  p1: THREE.Vector3;
  p2: THREE.Vector3;
  ctrl: THREE.Vector3;
  p3: THREE.Vector3;
  baseRot: THREE.Euler;
  spin: [number, number, number];
  order: number;
  phase: number;
}

export interface ProductRefs {
  root: THREE.Object3D;
  base: PoseBase;
  jar: THREE.Object3D | null;
  lid: THREE.Object3D | null;
  label: THREE.Object3D | null;
  fruitsGroup: THREE.Object3D | null;
  waterGroup: THREE.Object3D | null;
  fruits: THREE.Object3D[];
  gummyPaths: GummyPath[];
  jarTop: number;
  lidLift: number;
  lidAsideX: number;
}

/** Pseudoaleatório determinístico (variação individual sem perder a reversibilidade). */
export const hash01 = (i: number): number => {
  const x = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  return x - Math.floor(x);
};

function buildGummyPath(node: THREE.Object3D, order: number, n: number, jarTop: number): GummyPath {
  const box = new THREE.Box3().setFromObject(node);
  const half = Math.max(...box.getSize(new THREE.Vector3()).toArray()) / 2;
  const p0 = node.position.clone();
  const rIn = Math.max(0, C.neckInnerRadius - half - 0.015);
  const rad = Math.hypot(p0.x, p0.z);
  const k = rad > rIn ? rIn / rad : 1;
  const p1 = new THREE.Vector3(p0.x * k, p0.y, p0.z * k);
  const p2 = new THREE.Vector3(p1.x, jarTop + half + C.gummyExitClearance, p1.z);
  const h = hash01(order);
  // Setor oposto ao lado em que a tampa estaciona (+X): as gomas nunca cruzam a tampa.
  const theta = Math.PI + ((order + 0.5) / n - 0.5) * Math.PI * 1.2 + (h - 0.5) * 0.12;
  const r = Math.min(C.gummyArcMaxRadius, 0.5 + (order % 3) * 0.1 + h * 0.06);
  const p3 = new THREE.Vector3(Math.cos(theta) * r, jarTop + 0.36 + (order % 4) * 0.08 + h * 0.05, Math.sin(theta) * r);
  const ctrl = new THREE.Vector3(
    THREE.MathUtils.lerp(p2.x, p3.x, 0.22),
    Math.max(p2.y, p3.y) + 0.2 + h * 0.06,
    THREE.MathUtils.lerp(p2.z, p3.z, 0.22),
  );
  return {
    node, p0, p1, p2, ctrl, p3, order, phase: h,
    baseRot: node.rotation.clone(),
    spin: [1.1 + (order % 3) * 0.35 + h * 0.3, 1.8 + (order % 4) * 0.4, 0.5 + h * 0.5],
  };
}

export function captureProductRefs(root: THREE.Object3D): ProductRefs {
  root.updateMatrixWorld(true);
  const get = (name: string) => root.getObjectByName(name) ?? null;
  const jar = get(N.jarPivot);
  const lid = get(N.lidPivot);
  const jarMesh = get(N.jarMesh);
  const jarBox = jarMesh ? measureBox(jarMesh) : new THREE.Box3(new THREE.Vector3(-0.4, 0, -0.4), new THREE.Vector3(0.4, 1.2, 0.4));
  const lidBox = lid ? measureBox(lid) : jarBox.clone();
  const jarTop = jarBox.max.y;
  const jarRadius = Math.max(jarBox.max.x, -jarBox.min.x, jarBox.max.z, -jarBox.min.z);
  const lidRadius = Math.max(lidBox.max.x, -lidBox.min.x, lidBox.max.z, -lidBox.min.z);

  const gummies: THREE.Object3D[] = [];
  const fruits: THREE.Object3D[] = [];
  root.traverse((o) => {
    if (o.name.startsWith(N.gummyPrefix)) gummies.push(o);
    if (N.fruitPrefixes.some((p) => o.name.startsWith(p)) && !o.name.includes("Calice") && !o.name.includes("Sementes")) {
      fruits.push(o);
    }
  });
  const hero = [...gummies].sort((a, b) => b.position.y - a.position.y).slice(0, HERO_GUMMY_COUNT);
  const gummyPaths = hero.map((g, i) => buildGummyPath(g, i, hero.length, jarTop));

  return {
    root,
    base: capturePoseBase(root),
    jar,
    lid,
    label: get(N.labelPivot),
    fruitsGroup: get(N.fruitsGroup),
    waterGroup: get(N.waterGroup),
    fruits,
    gummyPaths,
    jarTop,
    lidLift: jarTop - lidBox.min.y + C.lidLiftClearance,
    lidAsideX: jarRadius + lidRadius + C.lidAsideGap,
  };
}

/** Posição da goma para s ∈ [0, 2]: 0–1 sobe pelo eixo do gargalo; 1–2 abre em arco. */
export function gummyPointAt(path: GummyPath, s: number, out: THREE.Vector3): THREE.Vector3 {
  if (s <= 1) {
    if (s < 0.35) return out.copy(path.p0).lerp(path.p1, smootherstep(0, 0.35, s));
    return out.copy(path.p1).lerp(path.p2, smootherstep(0.35, 1, s));
  }
  const u = Math.min(1, s - 1);
  const a = (1 - u) * (1 - u);
  const b = 2 * (1 - u) * u;
  const c = u * u;
  return out.set(
    a * path.p2.x + b * path.ctrl.x + c * path.p3.x,
    a * path.p2.y + b * path.ctrl.y + c * path.p3.y,
    a * path.p2.z + b * path.ctrl.z + c * path.p3.z,
  );
}

/** Pose da tampa para u ∈ [0, 1]: 0–0,5 desenrosca e sobe acima da boca; 0,5–1 desliza para o lado. */
export function applyLidPose(refs: ProductRefs, u: number, extraLift = 0): void {
  const lid = refs.lid;
  if (!lid) return;
  const bp = refs.base.pos.get(lid)!;
  const br = refs.base.rot.get(lid)!;
  const a = smootherstep(0, 0.5, u);
  const b = smootherstep(0.5, 1, u);
  lid.position.set(bp.x + refs.lidAsideX * b, bp.y + refs.lidLift * a + 0.05 * Math.sin(Math.PI * b) + extraLift, bp.z);
  lid.rotation.set(br.x, br.y + a * Math.PI * 3.5, br.z - 0.2 * b);
}
