import * as THREE from "three";
import { smootherstep, smoothstep, stageLabelAt } from "@/engine/product/productPose";
import { applyLidPose, gummyPointAt, ProductRefs } from "./vitaminasPosePaths";
import { DEMO_STAGES, DEMO_TIMING as T, DONE_LABEL, IDLE_LABEL, JAR_TILT } from "./vitaminasProductSpec";

export function getDemoStageLabel(t: number): string {
  return stageLabelAt(DEMO_STAGES, t, IDLE_LABEL, DONE_LABEL);
}

/** Pesos dos controles manuais (0..1), compostos sobre a mesma pose base da demonstração. */
export interface ManualWeights {
  lid: number;
  disperse: number;
  explode: number;
  spin: number;
}

export const ZERO_WEIGHTS: ManualWeights = { lid: 0, disperse: 0, explode: 0, spin: 0 };

const tmp = new THREE.Vector3();

function placeGummies(refs: ProductRefs, sOf: (order: number) => number, hover: (order: number, s: number) => number) {
  for (const path of refs.gummyPaths) {
    const s = THREE.MathUtils.clamp(sOf(path.order), 0, 2);
    gummyPointAt(path, s, tmp);
    tmp.y += hover(path.order, s);
    path.node.position.copy(tmp);
    const k = s / 2;
    path.node.rotation.set(
      path.baseRot.x + k * path.spin[0],
      path.baseRot.y + k * path.spin[1],
      path.baseRot.z + k * path.spin[2],
    );
  }
}

/**
 * Demonstração em 8 etapas: função PURA do progresso t (0..1), absoluta a partir da pose base.
 * Pode ser dirigida por tempo, por controles ou por GSAP ScrollTrigger sem acumular erro.
 */
export function applyDemoPose(refs: ProductRefs, t: number): void {
  const u = smootherstep(T.lidOpen[0], T.lidOpen[1], t) * (1 - smootherstep(T.lidClose[0], T.lidClose[1], t));
  applyLidPose(refs, u);

  // Inclina somente o pivô do frasco: piso de água, frutas e ambiente ficam parados (ERR-0069).
  const tilt = smoothstep(T.tiltIn[0], T.tiltIn[1], t) * (1 - smoothstep(T.tiltOut[0], T.tiltOut[1], t));
  if (refs.jar) {
    const br = refs.base.rot.get(refs.jar)!;
    refs.jar.rotation.set(br.x + tilt * JAR_TILT.x, br.y, br.z + tilt * JAR_TILT.z);
  }

  const n = refs.gummyPaths.length;
  placeGummies(
    refs,
    (i) => {
      const d = i * T.stagger;
      const dBack = (n - 1 - i) * T.stagger;
      const out = smootherstep(T.exitRise + d, T.exitRise + d + T.exitSpan, t) + smootherstep(T.exitArc + d, T.exitArc + d + T.exitSpan, t);
      const back = smootherstep(T.returnArc + dBack, T.returnArc + dBack + T.returnSpan, t) +
        smootherstep(T.returnDrop + dBack, T.returnDrop + dBack + T.returnSpan, t);
      return out - back;
    },
    (i, s) => 0.028 * Math.sin(Math.PI * 2 * (t * 2.4 + refs.gummyPaths[i].phase)) * smoothstep(1.85, 2, s),
  );

  const lift = smoothstep(T.fruitsOut[0], T.fruitsOut[1], t) * (1 - smoothstep(T.fruitsBack[0], T.fruitsBack[1], t));
  refs.fruits.forEach((f, idx) => {
    const bp = refs.base.pos.get(f)!;
    const br = refs.base.rot.get(f)!;
    const side = bp.x >= 0 ? 1 : -1;
    const bob = 0.02 * Math.sin(Math.PI * 2 * (t * 1.8 + idx * 0.21)) * lift;
    f.position.set(bp.x + side * lift * 0.16, bp.y + lift * (0.26 + (idx % 3) * 0.07) + bob, bp.z + lift * 0.12);
    f.rotation.set(br.x + lift * 0.18, br.y + side * lift * 0.35, br.z);
  });
}

/** Controles manuais compostos pelo mesmo caminho seguro: tampa ao lado e gomas pelo gargalo. */
export function applyManualPose(refs: ProductRefs, w: ManualWeights): void {
  const lidOpen = smootherstep(0, 0.5, w.lid);
  applyLidPose(refs, w.lid, 0.62 * w.explode * (1 - lidOpen));
  if (refs.jar && w.spin !== 0) refs.jar.rotation.y = refs.base.rot.get(refs.jar)!.y + w.spin;
  if (w.disperse > 0) placeGummies(refs, () => 2 * w.disperse, () => 0);
  if (w.explode > 0) {
    const e = smootherstep(0, 1, w.explode);
    const off = (o: THREE.Object3D | null, x: number, y: number, z: number) => {
      if (!o) return;
      const bp = refs.base.pos.get(o)!;
      o.position.set(bp.x + x * e, bp.y + y * e, bp.z + z * e);
    };
    off(refs.label, 0, 0, 0.48);
    off(refs.fruitsGroup, 0.42, 0.08, 0);
    off(refs.waterGroup, -0.36, 0.06, 0);
  }
}

export interface ManualFlags {
  spinning: boolean;
  lidOpen: boolean;
  exploded: boolean;
  dispersed: boolean;
}

const approach = (v: number, target: number, step: number) =>
  v < target ? Math.min(target, v + step) : Math.max(target, v - step);

/**
 * Avança os pesos manuais com travas físicas: as gomas só saem com a tampa totalmente aberta
 * e a tampa só fecha depois que todas as gomas voltaram. `hold` = demonstração ainda ativa.
 */
export function stepManualWeights(w: ManualWeights, f: ManualFlags, dt: number, instant: boolean, hold: boolean): ManualWeights {
  const step = instant ? 1 : dt * 1.4;
  const wantLid = !hold && (f.lidOpen || f.dispersed) ? 1 : 0;
  const wantDisp = !hold && f.dispersed ? 1 : 0;
  const disperse = approach(w.disperse, wantDisp === 1 && w.lid < 0.999 ? w.disperse : wantDisp, step);
  const lid = approach(w.lid, wantLid === 0 && disperse > 0 ? 1 : wantLid, step);
  const explode = approach(w.explode, !hold && f.exploded ? 1 : 0, step);
  let spin = w.spin;
  if (!hold && f.spinning && !instant) spin += dt * 0.55;
  else {
    const home = Math.round(spin / (Math.PI * 2)) * Math.PI * 2;
    spin = Math.abs(spin - home) < 1e-3 || instant ? 0 : THREE.MathUtils.damp(spin, home, 5, dt);
    if (Math.abs(spin - home) < 1e-3) spin = 0;
  }
  return { lid, disperse, explode, spin };
}

export const isRestWeights = (w: ManualWeights) => w.lid === 0 && w.disperse === 0 && w.explode === 0 && w.spin === 0;
