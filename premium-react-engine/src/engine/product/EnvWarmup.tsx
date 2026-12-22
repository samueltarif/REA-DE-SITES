"use client";

import { Suspense, useEffect, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useEnvironment } from "@react-three/drei";

/**
 * Pré-aquece HDRIs secundários sem bloquear a carga inicial:
 * espera o navegador ficar ocioso, baixa o HDRI pelo mesmo cache do <Environment>
 * e força a geração do PMREM com um `compile` de uma cena mínima.
 * Assim a primeira troca de iluminação não congela a tela (ERR-0072).
 */
function WarmOne({ url }: { url: string }) {
  const texture = useEnvironment({ files: url });
  const { gl, camera } = useThree();
  useEffect(() => {
    const scene = new THREE.Scene();
    scene.environment = texture;
    const geo = new THREE.SphereGeometry(0.01, 4, 4);
    const mat = new THREE.MeshPhysicalMaterial({ transmission: 0.5 });
    scene.add(new THREE.Mesh(geo, mat));
    try {
      gl.compile(scene, camera);
    } catch {
      /* pré-aquecimento é opcional */
    }
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [texture, gl, camera]);
  return null;
}

export function EnvWarmup({ urls, delayMs = 1800 }: { urls: string[]; delayMs?: number }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const id = window.setTimeout(() => {
      if (w.requestIdleCallback) w.requestIdleCallback(() => setReady(true), { timeout: 3000 });
      else setReady(true);
    }, delayMs);
    return () => window.clearTimeout(id);
  }, [delayMs]);
  if (!ready) return null;
  return (
    <>
      {urls.map((u) => (
        <Suspense key={u} fallback={null}>
          <WarmOne url={u} />
        </Suspense>
      ))}
    </>
  );
}
