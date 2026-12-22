import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";

/**
 * Cristais de geada dendríticos (substituem os octaedros da F4): ramos estelares de 6 braços com
 * ramificações laterais, placas hexagonais finas e agulhas, instanciados sobre as superfícies frias.
 */
function box(w: number, h: number, d: number, x: number, y: number, z: number, rz: number, ry = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.rotateZ(rz);
  g.rotateY(ry);
  g.translate(x, y, z);
  return g;
}

/** Ramo estelar (plano XY), crescendo para +Y a partir da base. Unidade ≈ 1 mm de cena × 0,0045. */
export function createDendriteGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const arm = 1.0, t = 0.07;
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    const cx = Math.sin(a) * arm * 0.5, cy = Math.cos(a) * arm * 0.5;
    parts.push(box(t, arm, t * 0.6, cx, cy + 1.0, 0, -a));
    for (let s = 1; s <= 2; s++) {
      const r = (arm * s) / 3, len = arm * (0.42 - s * 0.1);
      for (const side of [-1, 1]) {
        const b = a + side * (Math.PI / 3);
        const bx = Math.sin(a) * r + Math.sin(b) * len * 0.5, by = Math.cos(a) * r + Math.cos(b) * len * 0.5;
        parts.push(box(t * 0.8, len, t * 0.5, bx, by + 1.0, 0, -b));
      }
    }
  }
  const plate = new THREE.CylinderGeometry(0.42, 0.42, 0.05, 6);
  plate.rotateX(Math.PI / 2);
  plate.translate(0, 1.0, 0);
  parts.push(plate);
  parts.push(box(t * 1.2, 1.0, t * 1.2, 0, 0.5, 0, 0)); // talo que prende o ramo à superfície
  const needleA = new THREE.ConeGeometry(0.06, 1.4, 4);
  needleA.translate(0.35, 0.7, 0.25);
  const needleB = new THREE.ConeGeometry(0.05, 1.1, 4);
  needleB.rotateZ(0.5);
  needleB.translate(-0.3, 0.55, -0.2);
  parts.push(needleA, needleB);
  const merged = mergeGeometries(parts.map((p) => p.toNonIndexed()), false)!;
  parts.forEach((p) => p.dispose());
  merged.scale(0.0045, 0.0045, 0.0045);
  merged.computeVertexNormals();
  return merged;
}

export interface CrystalSeed {
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
  size: number;
  thr: number;
}

const hash = (i: number) => {
  const h = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return h - Math.floor(h);
};

/**
 * Amostra pontos externos e frios da malha (posições no espaço local da peça).
 * `coldOf(yValvula)` devolve 1 no frio extremo e 0 nas regiões quentes.
 */
export function sampleCrystalSeeds(
  mesh: THREE.Mesh,
  count: number,
  partOffset: THREE.Vector3,
  coldOf: (y: number) => number,
  isExterior: (p: THREE.Vector3, n: THREE.Vector3) => boolean,
): CrystalSeed[] {
  const sampler = new MeshSurfaceSampler(mesh).build();
  const p = new THREE.Vector3(), n = new THREE.Vector3(), vp = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), spin = new THREE.Quaternion();
  const out: CrystalSeed[] = [];
  for (let i = 0, tries = 0; out.length < count && tries < count * 8; tries++, i++) {
    sampler.sample(p, n);
    vp.copy(p).add(partOffset);
    const cold = coldOf(vp.y);
    if (cold < 0.08 || !isExterior(vp, n)) continue;
    q.setFromUnitVectors(up, n.clone().normalize());
    spin.setFromAxisAngle(n, hash(i) * Math.PI * 2);
    const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler((hash(i + 7) - 0.5) * 1.1, 0, (hash(i + 3) - 0.5) * 1.1));
    const size = 0.35 + 1.5 * Math.pow(hash(i + 11), 2.2) * (0.5 + 0.5 * cold);
    out.push({ pos: p.clone(), quat: spin.multiply(q).multiply(tilt).clone(), size, thr: (1 - cold) * 0.55 + hash(i + 19) * 0.45 });
  }
  return out;
}

const _m = new THREE.Matrix4(), _s = new THREE.Vector3();

/** Atualiza escalas pelo nível de cristais/espessura (só quando o valor muda — sem custo por quadro). */
export function writeCrystalMatrices(im: THREE.InstancedMesh, seeds: CrystalSeed[], crystals: number, thick: number): void {
  for (let i = 0; i < seeds.length; i++) {
    const s = seeds[i];
    const k = Math.max(0, Math.min(1, (crystals - s.thr * 0.85) / 0.25));
    const sc = k * s.size * (0.6 + 0.8 * thick);
    _s.set(sc, sc, sc);
    _m.compose(s.pos, s.quat, _s);
    im.setMatrixAt(i, _m);
  }
  im.count = seeds.length;
  im.instanceMatrix.needsUpdate = true;
}
