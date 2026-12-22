"use client";

import { Suspense, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Canvas } from "@react-three/fiber";
import { View } from "@react-three/drei";

import {
  DefaultWebGLFallback,
  isWebGLAvailable,
  WebGLErrorBoundary,
} from "@/engine/WebGLErrorBoundary";
import {
  detectPrefersReducedMotion,
  detectSoftwareRenderer,
  QUALITY_PROFILES,
} from "@/engine/qualityController";
import { useQualityStore } from "@/hooks/useQualityStore";

const Loader = dynamic(
  () => import("@react-three/drei").then((mod) => mod.Loader),
  { ssr: false },
);

export default function ViewCanvas() {
  const [webglReady, setWebglReady] = useState(true);
  const effectiveTier = useQualityStore((s) => s.effectiveTier);
  const hydrateFromStorage = useQualityStore((s) => s.hydrateFromStorage);
  const setReducedMotion = useQualityStore((s) => s.setReducedMotion);
  const setRendererInfo = useQualityStore((s) => s.setRendererInfo);

  useEffect(() => {
    hydrateFromStorage();
    setReducedMotion(detectPrefersReducedMotion());
    setWebglReady(isWebGLAvailable());
  }, [hydrateFromStorage, setReducedMotion]);

  if (!webglReady) {
    return (
      <div className="fixed bottom-4 right-4 z-40 max-w-sm shadow-xl">
        <DefaultWebGLFallback reason="WebGL indisponível nesta sessão do navegador." />
      </div>
    );
  }

  const profile = QUALITY_PROFILES[effectiveTier];

  return (
    <WebGLErrorBoundary>
      <Canvas
        style={{
          position: "fixed",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
          overflow: "hidden",
          pointerEvents: "none",
          zIndex: 30,
        }}
        shadows={profile.shadows}
        dpr={profile.dprRange}
        gl={{ antialias: true }}
        camera={{ fov: 30 }}
        onCreated={({ gl }) => {
          const info = detectSoftwareRenderer(gl.getContext());
          setRendererInfo(info.rendererName, info.isSoftwareRenderer);
        }}
      >
        <Suspense fallback={null}>
          <View.Port />
        </Suspense>
      </Canvas>
      <Loader />
    </WebGLErrorBoundary>
  );
}
