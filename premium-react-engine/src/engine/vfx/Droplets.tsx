"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { injectInstancedDroplets, LiquidUniforms } from "./liquidShaders";

export interface DropletField {
  /** Raio mínimo/máximo da órbita em torno do eixo do produto (fora do frasco). */
  rMin: number;
  rMax: number;
  yMin: number;
  yMax: number;
  /** Setor angular livre (radianos, centrado em +X) — ex.: onde a tampa estaciona. */
  keepOutHalfAngle: number;
  /** Fração das gotas sempre presentes; as demais surgem com a abertura. */
  ambientShare: number;
}

interface DropletsProps {
  capacity: number;
  count: number;
  field: DropletField;
  liquid: LiquidUniforms;
  isDarkEnv: boolean;
  visible: boolean;
}

const unit = (i: number, salt: number) => {
  const x = Math.sin(i * 91.345 + salt * 47.853) * 24634.6345;
  return x - Math.floor(x);
};

/**
 * Gotas d'água instanciadas: 1 chamada de desenho, atributos fixos por instância e trajetória
 * calculada no vértice a partir dos uniformes compartilhados (sem matrizes por quadro).
 * Sempre montadas (visíveis desde a carga): o programa compila uma vez, nunca no meio da animação.
 */
export function Droplets(p: DropletsProps) {
  const geometry = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(1, 3);
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", base.getAttribute("position"));
    g.setAttribute("normal", base.getAttribute("normal"));
    base.dispose();
    const a = new Float32Array(p.capacity * 4);
    const b = new Float32Array(p.capacity * 4);
    const f = p.field;
    const span = Math.PI * 2 - f.keepOutHalfAngle * 2;
    for (let i = 0; i < p.capacity; i++) {
      // Ordem de surgimento intercalada: com menos gotas (nível econômico) a distribuição continua uniforme.
      const ang = f.keepOutHalfAngle + span * ((i * 0.618034) % 1);
      const ambient = unit(i, 1) < f.ambientShare;
      const size = 0.009 + 0.016 * Math.pow(unit(i, 2), 1.6);
      a.set([ang, f.rMin + (f.rMax - f.rMin) * unit(i, 3), f.yMin + (f.yMax - f.yMin) * unit(i, 4), size], i * 4);
      b.set([0.6 + unit(i, 5) * 0.9, unit(i, 6) * 6.2831, ambient ? -1 : 0.1 + 0.85 * unit(i, 7), unit(i, 8)], i * 4);
    }
    g.setAttribute("aDrop", new THREE.InstancedBufferAttribute(a, 4));
    g.setAttribute("aDrop2", new THREE.InstancedBufferAttribute(b, 4));
    g.instanceCount = p.capacity;
    return g;
  }, [p.capacity, p.field]);

  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f4efff"),
      roughness: 0.03,
      metalness: 0,
      ior: 1.333,
      specularIntensity: 1,
      clearcoat: 0.6,
      clearcoatRoughness: 0.05,
      transparent: true,
      depthWrite: false,
    });
    injectInstancedDroplets(m, p.liquid);
    return m;
  }, [p.liquid]);

  useEffect(() => {
    material.envMapIntensity = p.isDarkEnv ? 1.5 : 1.9;
  }, [material, p.isDarkEnv]);
  useEffect(() => {
    geometry.instanceCount = Math.min(p.count, p.capacity);
  }, [geometry, p.count, p.capacity]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  return <mesh geometry={geometry} material={material} frustumCulled={false} visible={p.visible} renderOrder={3} />;
}
