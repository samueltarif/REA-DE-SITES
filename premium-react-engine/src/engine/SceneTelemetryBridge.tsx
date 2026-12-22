"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { detectSoftwareRenderer } from "@/engine/qualityController";
import { useQualityStore } from "@/hooks/useQualityStore";

export interface TelemetrySnapshot {
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
  pixelRatio: number;
  rendererName: string;
  isSoftwareRenderer: boolean;
}

function countSceneGeometry(scene: THREE.Scene): {
  triangles: number;
  drawCalls: number;
} {
  let triangles = 0;
  let drawCalls = 0;
  scene.traverse((obj) => {
    if (!obj.visible) return;
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    const geom = mesh.geometry;
    const index = geom.getIndex();
    const pos = geom.getAttribute("position");
    const baseTris = index
      ? index.count / 3
      : pos
        ? pos.count / 3
        : 0;
    const instCount = (mesh as THREE.InstancedMesh).isInstancedMesh
      ? (mesh as THREE.InstancedMesh).count
      : 1;
    triangles += Math.round(baseTris * instCount);
    drawCalls += Math.max(1, geom.groups?.length || 1);
  });
  return { triangles, drawCalls };
}

/**
 * Samples real R3F renderer stats every 500ms and feeds qualityController.
 */
export function SceneTelemetryBridge({
  onSample,
}: {
  onSample?: (snapshot: TelemetrySnapshot) => void;
}) {
  const { gl, scene } = useThree();
  const setRendererInfo = useQualityStore((s) => s.setRendererInfo);
  const recordFpsSample = useQualityStore((s) => s.recordFpsSample);

  const accTime = useRef(0);
  const accFrames = useRef(0);
  const rendererInfoRef = useRef({
    rendererName: "Verificando WebGL...",
    isSoftwareRenderer: false,
  });

  useEffect(() => {
    const info = detectSoftwareRenderer(gl.getContext());
    rendererInfoRef.current = info;
    setRendererInfo(info.rendererName, info.isSoftwareRenderer);
  }, [gl, setRendererInfo]);

  useFrame((_, delta) => {
    accTime.current += delta;
    accFrames.current += 1;
    if (accTime.current < 0.5) return;

    const avgFps = accFrames.current / accTime.current;
    const frameTimeMs = (accTime.current / accFrames.current) * 1000;
    recordFpsSample(avgFps);
    const counts = countSceneGeometry(scene);

    onSample?.({
      fps: Math.round(avgFps),
      frameTimeMs: Number(frameTimeMs.toFixed(2)),
      drawCalls: Math.max(gl.info.render.calls, counts.drawCalls),
      triangles: Math.max(gl.info.render.triangles, counts.triangles),
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
      pixelRatio: Number(gl.getPixelRatio().toFixed(2)),
      rendererName: rendererInfoRef.current.rendererName,
      isSoftwareRenderer: rendererInfoRef.current.isSoftwareRenderer,
    });

    accTime.current = 0;
    accFrames.current = 0;
  });

  return null;
}
