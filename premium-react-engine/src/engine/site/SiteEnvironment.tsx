"use client";

import { Environment, Lightformer } from "@react-three/drei";

/** Placa de luz de estúdio refletida pelo metal e pelo vidro (não ilumina diretamente). */
export interface LightPanel {
  position: [number, number, number];
  scale: [number, number, number];
  intensity: number;
  color?: string;
  form?: "rect" | "ring" | "circle";
  rotation?: [number, number, number];
}

interface SiteEnvironmentProps {
  hdri: string;
  intensity: number;
  panels: LightPanel[];
  /** Resolução do cubo de ambiente (px por face). */
  resolution?: number;
}

/**
 * Ambiente de estúdio do site: o HDRI de base (licença confirmada) + placas de luz desenhadas no cubo
 * de reflexão. Metais cromados deixam de refletir só as áreas escuras do HDRI e ganham faixas de luz
 * nítidas; o vidro ganha reflexos de contorno. Renderizado UMA vez (frames=1): custo zero por quadro.
 */
export function SiteEnvironment({ hdri, intensity, panels, resolution = 128 }: SiteEnvironmentProps) {
  return (
    <Environment files={hdri} resolution={resolution} frames={1} environmentIntensity={intensity}>
      {panels.map((p, i) => (
        <Lightformer key={i} form={p.form ?? "rect"} position={p.position} scale={p.scale} intensity={p.intensity} color={p.color ?? "#ffffff"} rotation={p.rotation} target={p.rotation ? undefined : [0, 0.8, 0]} />
      ))}
    </Environment>
  );
}
