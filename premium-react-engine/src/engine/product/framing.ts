import * as THREE from "three";

/** Áreas da tela (px) ocupadas por interface sobre o canvas: o produto deve caber fora delas. */
export interface SafeInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export const ZERO_INSETS: SafeInsets = { top: 0, right: 0, bottom: 0, left: 0 };

export interface FitInput {
  box: THREE.Box3;
  /** Direção do alvo para a câmera (não precisa estar normalizada). */
  direction: THREE.Vector3;
  fovDeg: number;
  width: number;
  height: number;
  insets?: SafeInsets;
  /** Margem de segurança em fração da área útil (0,06 = 6% de cada lado). */
  margin?: number;
  minDistance?: number;
  maxDistance?: number;
}

export interface FitResult {
  position: THREE.Vector3;
  target: THREE.Vector3;
  distance: number;
  fits: boolean;
  view: ViewOffset;
}

/**
 * Deslocamento óptico: o centro de projeção vai para o centro da área útil (fora da interface).
 * Assim a câmera não precisa descer nem se deslocar lateralmente para "fugir" de uma gaveta ou painel.
 */
export interface ViewOffset {
  fullWidth: number;
  fullHeight: number;
  offsetX: number;
  offsetY: number;
  fovDeg: number;
}

export function viewOffsetFor(width: number, height: number, insets: SafeInsets, fovDeg: number): ViewOffset {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const cx = insets.left + (w - insets.left - insets.right) / 2;
  const cy = insets.top + (h - insets.top - insets.bottom) / 2;
  const fullWidth = w + 2 * Math.abs(w / 2 - cx);
  const fullHeight = h + 2 * Math.abs(h / 2 - cy);
  const focal = h / 2 / Math.tan(THREE.MathUtils.degToRad(fovDeg) / 2);
  return {
    fullWidth,
    fullHeight,
    offsetX: fullWidth / 2 - cx,
    offsetY: fullHeight / 2 - cy,
    fovDeg: THREE.MathUtils.radToDeg(2 * Math.atan(fullHeight / 2 / focal)),
  };
}

export function applyViewOffset(cam: THREE.PerspectiveCamera, width: number, height: number, v: ViewOffset): void {
  cam.fov = v.fovDeg;
  cam.aspect = v.fullWidth / v.fullHeight;
  cam.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX, v.offsetY, Math.max(1, width), Math.max(1, height));
  cam.updateProjectionMatrix();
}

export interface NdcRect {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

/** Converte a área útil (canvas menos insets, menos margem) para coordenadas NDC. */
export function safeNdcRect(width: number, height: number, insets: SafeInsets, margin: number): NdcRect {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const left = insets.left;
  const right = w - insets.right;
  const top = insets.top;
  const bottom = h - insets.bottom;
  const usableW = Math.max(8, right - left);
  const usableH = Math.max(8, bottom - top);
  const mx = usableW * margin;
  const my = usableH * margin;
  return {
    xMin: ((left + mx) / w) * 2 - 1,
    xMax: ((right - mx) / w) * 2 - 1,
    yMin: 1 - ((bottom - my) / h) * 2,
    yMax: 1 - ((top + my) / h) * 2,
  };
}

export function boxCorners(box: THREE.Box3): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  for (const x of [box.min.x, box.max.x])
    for (const y of [box.min.y, box.max.y])
      for (const z of [box.min.z, box.max.z]) out.push(new THREE.Vector3(x, y, z));
  return out;
}

const tmpCam = new THREE.PerspectiveCamera();
let nominalFov = 30;
let nominalAspect = 1;
const tmpV = new THREE.Vector3();
const right = new THREE.Vector3();
const up = new THREE.Vector3();

/** Extensão projetada (NDC) dos pontos para uma câmera; null se algum ponto ficar atrás dela. */
export function projectBounds(points: THREE.Vector3[], camera: THREE.Camera): NdcRect | null {
  const b: NdcRect = { xMin: Infinity, xMax: -Infinity, yMin: Infinity, yMax: -Infinity };
  const view = camera.matrixWorldInverse;
  for (const p of points) {
    tmpV.copy(p).applyMatrix4(view);
    if (tmpV.z > -0.01) return null;
    tmpV.applyMatrix4(camera.projectionMatrix);
    b.xMin = Math.min(b.xMin, tmpV.x);
    b.xMax = Math.max(b.xMax, tmpV.x);
    b.yMin = Math.min(b.yMin, tmpV.y);
    b.yMax = Math.max(b.yMax, tmpV.y);
  }
  return b;
}

function placeCamera(cam: THREE.PerspectiveCamera, target: THREE.Vector3, dir: THREE.Vector3, d: number) {
  cam.position.copy(target).addScaledVector(dir, d);
  cam.up.set(0, 1, 0);
  cam.lookAt(target);
  cam.updateMatrixWorld(true);
}

/** Para uma distância, desloca o alvo até centralizar a caixa na área útil e informa se ela cabe. */
function solveAtDistance(
  corners: THREE.Vector3[],
  center: THREE.Vector3,
  dir: THREE.Vector3,
  d: number,
  rect: NdcRect,
  target: THREE.Vector3,
): boolean {
  target.copy(center);
  const halfY = d * Math.tan(THREE.MathUtils.degToRad(nominalFov) / 2);
  const halfX = halfY * nominalAspect;
  for (let i = 0; i < 5; i++) {
    placeCamera(tmpCam, target, dir, d);
    const b = projectBounds(corners, tmpCam);
    if (!b) return false;
    const dx = (rect.xMin + rect.xMax) / 2 - (b.xMin + b.xMax) / 2;
    const dy = (rect.yMin + rect.yMax) / 2 - (b.yMin + b.yMax) / 2;
    if (Math.abs(dx) < 1e-4 && Math.abs(dy) < 1e-4) break;
    right.setFromMatrixColumn(tmpCam.matrixWorld, 0);
    up.setFromMatrixColumn(tmpCam.matrixWorld, 1);
    target.addScaledVector(right, -dx * halfX).addScaledVector(up, -dy * halfY);
  }
  placeCamera(tmpCam, target, dir, d);
  const b = projectBounds(corners, tmpCam);
  if (!b) return false;
  return b.xMin >= rect.xMin - 1e-3 && b.xMax <= rect.xMax + 1e-3 && b.yMin >= rect.yMin - 1e-3 && b.yMax <= rect.yMax + 1e-3;
}

/**
 * Menor distância em que a caixa inteira cabe na área útil, ao longo da direção pedida.
 * Considera FOV, proporção do canvas, interface sobreposta (insets) e margem de segurança.
 */
export function fitBoxToView(input: FitInput): FitResult {
  const insets = input.insets ?? ZERO_INSETS;
  const margin = input.margin ?? 0.06;
  const rect = safeNdcRect(input.width, input.height, insets, margin);
  const view = viewOffsetFor(input.width, input.height, insets, input.fovDeg);
  nominalFov = input.fovDeg;
  nominalAspect = Math.max(1, input.width) / Math.max(1, input.height);
  tmpCam.near = 0.01;
  tmpCam.far = 1000;
  applyViewOffset(tmpCam, input.width, input.height, view);
  const dir = input.direction.clone().normalize();
  const corners = boxCorners(input.box);
  const center = input.box.getCenter(new THREE.Vector3());
  const target = new THREE.Vector3();
  let lo = input.minDistance ?? 0.2;
  let hi = input.maxDistance ?? 60;
  if (!solveAtDistance(corners, center, dir, hi, rect, target)) {
    return { position: target.clone().addScaledVector(dir, hi), target: target.clone(), distance: hi, fits: false, view };
  }
  for (let i = 0; i < 26; i++) {
    const mid = (lo + hi) / 2;
    if (solveAtDistance(corners, center, dir, mid, rect, target)) hi = mid;
    else lo = mid;
  }
  solveAtDistance(corners, center, dir, hi, rect, target);
  return { position: target.clone().addScaledVector(dir, hi), target: target.clone(), distance: hi, fits: true, view };
}
