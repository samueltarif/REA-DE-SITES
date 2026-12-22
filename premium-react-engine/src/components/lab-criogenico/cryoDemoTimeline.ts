import * as THREE from "three";
import { evaluateThermalState, ThermalPhaseState } from "@/engine/vfx/cryogenicFrost";
import {
  ACTUATOR_SPIN_PARTS,
  ACTUATOR_TRANSLATE_PARTS,
  EXPLODE_OFFSET_YUP,
  EXPLODE_START,
  HANDWHEEL_TURNS_RAD,
  MAX_STROKE_Y,
} from "./cryoValveSpec";
import { CryoComponentFilterId } from "./cryoConfig";

export interface CryoManualControls {
  openFrac: number;
  freezeLevel: number;
  /** Degelo manual (0..1) a partir do congelamento máximo: etapa 10, gotas e escoamento. */
  thawLevel: number;
  thermalAuto: boolean;
  cutaway: boolean;
  exploded: boolean;
  componentFilter: CryoComponentFilterId;
}

export interface CryoPoseSnapshot {
  open: number;
  cutaway: boolean;
  explode: number;
  thermal: ThermalPhaseState;
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function classifyCryoPart(name: string): CryoComponentFilterId {
  if (name.startsWith("Corpo_")) return "corpo";
  if (name.startsWith("Castelo_") || name.startsWith("Parafusos_")) return "castelo";
  if (name.startsWith("Tubo_Extensao") || name.startsWith("Porca_Prensa")) return "extensao";
  if (name.startsWith("Obturador_") || name.startsWith("Sede_")) return "obturador";
  if (name.startsWith("Volante_") || name.startsWith("Haste_") || name.startsWith("Porca_Volante")) return "volante";
  if (name.startsWith("Vedacao_") || name.startsWith("Junta_") || name.startsWith("Gaxeta_") || name.startsWith("Mola_")) {
    return "vedacoes";
  }
  return "todos";
}

/**
 * Calcula pose mecânica e fase térmica determinística a partir do progresso `demoT` (0..1)
 * quando a demonstração está ativa, ou diretamente dos controles manuais quando em repouso.
 */
export function evaluateCryoPose(demoT: number, demoActive: boolean, m: CryoManualControls): CryoPoseSnapshot {
  if (!demoActive) {
    return {
      open: clamp01(m.openFrac),
      cutaway: m.cutaway,
      explode: m.exploded ? 1 : 0,
      thermal: m.thermalAuto
        ? evaluateThermalState(m.freezeLevel, (performance.now() * 0.00009) % 1)
        : m.thawLevel > 0
          ? evaluateThermalState(0, 0.8 + 0.2 * clamp01(m.thawLevel))
          : evaluateThermalState(m.freezeLevel),
    };
  }

  const openUp = smooth(0.03, 0.16, demoT);
  const openDown = smooth(0.88, 0.98, demoT);
  const open = clamp01(openUp * (1 - openDown));
  const cutaway = demoT >= 0.14 && demoT <= 0.72;
  const explodeUp = smooth(0.72, 0.81, demoT);
  const explodeDown = smooth(0.85, 0.95, demoT);
  const explode = clamp01(explodeUp * (1 - explodeDown));
  const thermT = clamp01((demoT - 0.24) / 0.50);
  const thermal = demoT >= 0.24 && demoT <= 0.74 ? evaluateThermalState(0, thermT) : evaluateThermalState(m.freezeLevel);

  return { open, cutaway, explode, thermal };
}

const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** Fator de explosão da peça: desmontagem em sequência, cada peça com aceleração e desaceleração. */
export function partExplode(name: string, explode: number): number {
  const s = EXPLODE_START[name] ?? 0;
  return easeInOut(clamp01((explode - s) / 0.55));
}

/** Aplica a pose calculada sobre as malhas indexadas em `parts` sem alocações por quadro. */
export function applyCryoPoseToMeshes(
  parts: Map<string, THREE.Object3D>,
  restPos: Map<string, THREE.Vector3>,
  pose: CryoPoseSnapshot,
  filter: CryoComponentFilterId,
): void {
  parts.forEach((obj, name) => {
    const rest = restPos.get(name);
    if (!rest || obj.userData.frostShell) return;
    const isCutCap = name === "Corpo_Tampa_Corte" || name === "Placa_STarif_Frente";
    const matchesFilter = filter === "todos" || classifyCryoPart(name) === filter;
    obj.visible = matchesFilter && !(pose.cutaway && isCutCap);
    const exp = EXPLODE_OFFSET_YUP[name] ?? [0, 0, 0];
    const e = partExplode(name, pose.explode);
    const liftY = ACTUATOR_TRANSLATE_PARTS.has(name) ? pose.open * MAX_STROKE_Y : 0;
    obj.position.set(rest.x + exp[0] * e, rest.y + exp[1] * e + liftY, rest.z + exp[2] * e);
    // Haste e volante giram juntos (rosca de 5 mm: 2,5 voltas = curso de 12,5 mm); o obturador é
    // articulado por pino e só translada.
    if (ACTUATOR_SPIN_PARTS.has(name)) obj.rotation.y = pose.open * HANDWHEEL_TURNS_RAD;
  });
}
