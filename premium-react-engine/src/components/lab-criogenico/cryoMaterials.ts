import * as THREE from "three";
import { CryoUniforms, FinishId, injectSurface } from "@/engine/vfx/cryogenicShader";
import { attachFrostShells } from "@/engine/vfx/frostShell";

/** Acabamento por processo de fabricação de cada peça (ver glsl/finishGlsl.ts). */
const FINISH: Record<string, FinishId> = {
  Corpo_Fundido_Nucleo: 1, Corpo_Tampa_Corte: 1,
  Sede_Inox: 2, Tubo_Extensao_Inox: 2,
  Haste_Inox: 5, Parafusos_Castelo: 5, Porca_Volante_Inox: 5,
  Castelo_Bronze: 6, Obturador_Bronze: 3, Porca_Prensa_Gaxeta: 3, Mola_Prensa_Gaxeta: 3,
  Volante_Aluminio: 4,
};
/** Superfícies externas que recebem umidade do ar (as internas ficam molhadas de líquido, sem geada). */
const FROST_PARTS = new Set(["Corpo_Fundido_Nucleo", "Corpo_Tampa_Corte", "Castelo_Bronze", "Parafusos_Castelo",
  "Tubo_Extensao_Inox", "Porca_Prensa_Gaxeta"]);
/**
 * Espessura máxima da casca de geada por peça (mm). Parafusos usam menos para preservar a cavidade
 * do sextavado interno, como na foto de referência.
 */
const VOLUME_MM: Record<string, number> = {
  Corpo_Fundido_Nucleo: 3.6, Corpo_Tampa_Corte: 3.6, Castelo_Bronze: 3.0, Parafusos_Castelo: 1.5,
  Tubo_Extensao_Inox: 2.6, Porca_Prensa_Gaxeta: 1.6,
};

export interface CryoDecor {
  mats: THREE.Material[];
  shells: THREE.Mesh[];
  setDark: (dark: boolean) => void;
  dispose: () => void;
}

export interface CryoDecorOptions {
  wireframe: boolean;
  isDarkEnv: boolean;
  /** Franja cristalina da silhueta (segunda casca). Desligada no celular. */
  fringe: boolean;
}

export function buildCryoDecor(sceneRoot: THREE.Object3D, u: CryoUniforms, o: CryoDecorOptions): CryoDecor {
  sceneRoot.updateMatrixWorld(true);
  const mats: THREE.Material[] = [];
  const shells: THREE.Mesh[] = [];
  const meshes: THREE.Mesh[] = [];
  const shellMats = new Set<THREE.Material>();
  sceneRoot.traverse((obj) => { if ((obj as THREE.Mesh).isMesh && !obj.userData.frostShell) meshes.push(obj as THREE.Mesh); });

  for (const mesh of meshes) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const src = mesh.material as THREE.MeshStandardMaterial;
    const mat = src.clone();
    mat.wireframe = o.wireframe;
    mat.envMapIntensity = o.isDarkEnv ? 1.3 : 1.05;
    const offset = mesh.getWorldPosition(new THREE.Vector3());
    injectSurface(mat, u, { finish: FINISH[mesh.name] ?? 0, frost: FROST_PARTS.has(mesh.name), partOffset: offset });
    mesh.material = mat;
    mats.push(mat);
    const maxMm = VOLUME_MM[mesh.name];
    if (o.wireframe || !maxMm) continue;
    const s = attachFrostShells(mesh, u, offset, { maxMm, fringe: o.fringe && mesh.name !== "Parafusos_Castelo" });
    s.forEach((m) => { mats.push(m.material as THREE.Material); shellMats.add(m.material as THREE.Material); });
    shells.push(...s);
  }
  return {
    mats, shells,
    setDark: (dark) => {
      for (const m of mats) if (!shellMats.has(m)) (m as THREE.MeshStandardMaterial).envMapIntensity = dark ? 1.3 : 1.05;
    },
    dispose: () => {
      shells.forEach((s) => {
        s.removeFromParent();
        if (s.userData.ownsGeometry) s.geometry.dispose();
      });
      mats.forEach((m) => m.dispose());
    },
  };
}
