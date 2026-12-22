/**
 * Calor da mão: o ponteiro (ou o toque) sobre a válvula deixa um rastro que derrete a geada e volta a
 * congelar em segundos. O ponto é a interseção do raio com o volume simplificado da válvula.
 */
import * as THREE from "three";
import { HEAT_POINTS } from "./valveShading";

const RADII: [number, number, number][] = [[0, 0.345, 0.15], [0.345, 0.56, 0.13], [0.56, 1.55, 0.055], [1.55, 1.85, 0.2]];
const REFREEZE_SEC = 3.6;

export class HeatTrail {
  private pts = Array.from({ length: HEAT_POINTS }, () => new THREE.Vector4(0, -9, 0, 0));
  private next = 0;
  private ray = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private p = new THREE.Vector3();
  private last = new THREE.Vector3(9, 9, 9);
  /** Último contato (ms), para a dica e para os testes. */
  touchedAt = 0;

  /** Projeta o ponteiro sobre a válvula. Devolve true quando há contato. */
  touch(x: number, y: number, camera: THREE.Camera): boolean {
    this.ndc.set(x, y);
    this.ray.setFromCamera(this.ndc, camera);
    const { origin: o, direction: d } = this.ray.ray;
    let best = Infinity;
    for (const [y0, y1, r] of RADII) {
      const a = d.x * d.x + d.z * d.z, b = o.x * d.x + o.z * d.z, c = o.x * o.x + o.z * o.z - r * r;
      const disc = b * b - a * c;
      if (disc < 0 || a < 1e-9) continue;
      const t = (-b - Math.sqrt(disc)) / a, hy = o.y + d.y * t;
      if (t > 0 && t < best && hy >= y0 && hy <= y1) best = t;
    }
    if (!Number.isFinite(best)) return false;
    this.p.copy(o).addScaledVector(d, best);
    this.touchedAt = performance.now();
    if (this.p.distanceTo(this.last) > 0.035) {
      this.next = (this.next + 1) % HEAT_POINTS;
      this.last.copy(this.p);
    }
    const q = this.pts[this.next];
    q.set(this.p.x, this.p.y, this.p.z, Math.max(q.w, 0.7));
    return true;
  }

  /** Aquece o ponto atual, esfria os demais e copia para os uniformes. */
  write(out: THREE.Vector4[], dt: number): void {
    const hot = performance.now() - this.touchedAt < 160;
    for (let i = 0; i < HEAT_POINTS; i++) {
      const q = this.pts[i];
      q.w = hot && i === this.next ? Math.min(1, q.w + dt * 4) : Math.max(0, q.w - dt / REFREEZE_SEC);
      out[i].copy(q);
    }
  }
}
