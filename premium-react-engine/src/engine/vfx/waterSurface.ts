import * as THREE from "three";

/**
 * Malha polar para a superfície da água: anéis concentrados perto do produto (onde as ondulações
 * acontecem) e esparsos na borda (escondida pela névoa). Normal para cima; altura feita no shader.
 */
export function buildPolarWaterGeometry(radius: number, rings: number, segments: number, y = 0): THREE.BufferGeometry {
  const verts = 1 + rings * segments;
  const pos = new Float32Array(verts * 3);
  const nor = new Float32Array(verts * 3);
  pos[1] = y;
  for (let i = 0; i < verts; i++) nor[i * 3 + 1] = 1;
  for (let r = 1; r <= rings; r++) {
    const rad = radius * Math.pow(r / rings, 1.9);
    for (let s = 0; s < segments; s++) {
      const a = (s / segments) * Math.PI * 2;
      const k = (1 + (r - 1) * segments + s) * 3;
      pos[k] = Math.cos(a) * rad;
      pos[k + 1] = y;
      pos[k + 2] = -Math.sin(a) * rad;
    }
  }
  const idx: number[] = [];
  const v = (r: number, s: number) => (r === 0 ? 0 : 1 + (r - 1) * segments + (s % segments));
  for (let s = 0; s < segments; s++) idx.push(0, v(1, s), v(1, s + 1));
  for (let r = 1; r < rings; r++) {
    for (let s = 0; s < segments; s++) {
      const a = v(r, s), b = v(r + 1, s), c = v(r + 1, s + 1), d = v(r, s + 1);
      idx.push(a, b, c, a, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setIndex(idx);
  g.computeBoundingSphere();
  g.computeBoundingBox();
  return g;
}

/** Energia de agitação: sobe rápido com o movimento e decai suave (amortecimento exponencial). */
export function dampEnergy(current: number, target: number, dt: number, rise = 6, fall = 1.4): number {
  const k = target > current ? rise : fall;
  return current + (target - current) * (1 - Math.exp(-k * dt));
}
