export type QualityMode = "auto" | "economic" | "high" | "ultra";
export type EffectiveQualityTier = "economic" | "high" | "ultra";

export interface QualityProfile {
  tier: EffectiveQualityTier;
  label: string;
  dprRange: [number, number];
  shadows: boolean;
  particleMultiplier: number;
  envIntensityMultiplier: number;
}

export const QUALITY_PROFILES: Record<EffectiveQualityTier, QualityProfile> = {
  economic: {
    tier: "economic",
    label: "Econômico",
    dprRange: [1, 1],
    shadows: false,
    particleMultiplier: 0.35,
    envIntensityMultiplier: 0.85,
  },
  high: {
    tier: "high",
    label: "Alto",
    dprRange: [1, 1.5],
    shadows: true,
    particleMultiplier: 1.0,
    envIntensityMultiplier: 1.0,
  },
  ultra: {
    tier: "ultra",
    label: "Ultra",
    dprRange: [1, 2],
    shadows: true,
    particleMultiplier: 1.25,
    envIntensityMultiplier: 1.15,
  },
};

export const QUALITY_STORAGE_KEY = "rea-fizzi-quality-mode";

export function isValidQualityMode(value: unknown): value is QualityMode {
  return (
    value === "auto" ||
    value === "economic" ||
    value === "high" ||
    value === "ultra"
  );
}

export function loadSavedQualityMode(): QualityMode {
  if (typeof window === "undefined") return "high";
  try {
    const raw = window.localStorage.getItem(QUALITY_STORAGE_KEY);
    return isValidQualityMode(raw) ? raw : "high";
  } catch {
    return "high";
  }
}

export function saveQualityMode(mode: QualityMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(QUALITY_STORAGE_KEY, mode);
  } catch {
    // Ignore storage failures in restricted browser modes
  }
}

export function resolveEffectiveQualityTier(
  requestedMode: QualityMode,
  autoMeasuredTier: EffectiveQualityTier,
): EffectiveQualityTier {
  // Only "auto" is allowed to adjust the active rendering tier dynamically.
  if (requestedMode !== "auto") {
    return requestedMode;
  }
  return autoMeasuredTier;
}

export function evaluateAdaptiveTier(
  currentTier: EffectiveQualityTier,
  averageFps: number,
  isSoftwareRenderer: boolean,
): EffectiveQualityTier {
  if (isSoftwareRenderer && averageFps < 18) {
    return "economic";
  }
  if (averageFps < 26) {
    return currentTier === "ultra" ? "high" : "economic";
  }
  if (averageFps > 54 && !isSoftwareRenderer) {
    return currentTier === "economic" ? "high" : "ultra";
  }
  return currentTier;
}

export function detectPrefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function detectSoftwareRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext | null): {
  rendererName: string;
  isSoftwareRenderer: boolean;
} {
  if (!gl) {
    return { rendererName: "Unavailable", isSoftwareRenderer: true };
  }
  try {
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    const unmasked = debugInfo
      ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
      : gl.getParameter(gl.RENDERER);
    const rendererName = String(unmasked || "Unknown WebGL Renderer");
    const lower = rendererName.toLowerCase();
    const isSoftware =
      lower.includes("swiftshader") ||
      lower.includes("llvmpipe") ||
      lower.includes("software") ||
      lower.includes("basic render");
    return { rendererName, isSoftwareRenderer: isSoftware };
  } catch {
    return { rendererName: "Unknown WebGL Renderer", isSoftwareRenderer: false };
  }
}
