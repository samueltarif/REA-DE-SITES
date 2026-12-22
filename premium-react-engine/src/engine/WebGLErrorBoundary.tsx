"use client";

import React, { Component, ReactNode } from "react";
import Image from "next/image";

export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

interface WebGLErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export function DefaultWebGLFallback({
  reason,
}: {
  reason?: string | null;
}) {
  return (
    <div
      data-testid="webgl-fallback"
      className="flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-2xl border border-amber-900/20 bg-amber-100/90 p-6 text-center text-sky-950"
    >
      <Image
        src="/images/all-cans-bunched.png"
        alt="Fizzi 3D fallback preview"
        width={480}
        height={536}
        className="h-44 w-auto object-contain"
      />
      <div className="space-y-1">
        <p className="text-lg font-bold uppercase tracking-wide">
          Modo Alternativo sem WebGL
        </p>
        <p className="max-w-md text-sm text-sky-950/80">
          O contexto gráfico 3D não pôde ser inicializado neste navegador. Exibindo
          visualização estática de contingência.
        </p>
        {reason ? (
          <p className="text-xs text-sky-950/60">{reason}</p>
        ) : null}
      </div>
    </div>
  );
}

export class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  constructor(props: WebGLErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: Error): WebGLErrorBoundaryState {
    return { hasError: true, errorMessage: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <DefaultWebGLFallback reason={this.state.errorMessage} />
        )
      );
    }
    return this.props.children;
  }
}
