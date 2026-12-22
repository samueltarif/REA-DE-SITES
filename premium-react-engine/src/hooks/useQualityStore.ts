import { create } from "zustand";
import {
  EffectiveQualityTier,
  evaluateAdaptiveTier,
  loadSavedQualityMode,
  QualityMode,
  resolveEffectiveQualityTier,
  saveQualityMode,
} from "@/engine/qualityController";

interface QualityStoreState {
  requestedMode: QualityMode;
  autoTier: EffectiveQualityTier;
  effectiveTier: EffectiveQualityTier;
  reducedMotion: boolean;
  fps: number;
  rendererName: string;
  isSoftwareRenderer: boolean;
  hydrateFromStorage: () => void;
  setRequestedMode: (mode: QualityMode) => void;
  setReducedMotion: (reduced: boolean) => void;
  setRendererInfo: (rendererName: string, isSoftware: boolean) => void;
  recordFpsSample: (avgFps: number) => void;
}

export const useQualityStore = create<QualityStoreState>((set, get) => ({
  requestedMode: "high",
  autoTier: "high",
  effectiveTier: "high",
  reducedMotion: false,
  fps: 60,
  rendererName: "Initializing",
  isSoftwareRenderer: false,
  hydrateFromStorage: () => {
    const saved = loadSavedQualityMode();
    const { autoTier } = get();
    set({
      requestedMode: saved,
      effectiveTier: resolveEffectiveQualityTier(saved, autoTier),
    });
  },
  setRequestedMode: (mode) => {
    saveQualityMode(mode);
    const { autoTier } = get();
    set({
      requestedMode: mode,
      effectiveTier: resolveEffectiveQualityTier(mode, autoTier),
    });
  },
  setReducedMotion: (reduced) => set({ reducedMotion: reduced }),
  setRendererInfo: (rendererName, isSoftwareRenderer) =>
    set({ rendererName, isSoftwareRenderer }),
  recordFpsSample: (avgFps) => {
    const state = get();
    const nextAutoTier =
      state.requestedMode === "auto"
        ? evaluateAdaptiveTier(
            state.autoTier,
            avgFps,
            state.isSoftwareRenderer,
          )
        : state.autoTier;
    set({
      fps: Math.round(avgFps),
      autoTier: nextAutoTier,
      effectiveTier: resolveEffectiveQualityTier(
        state.requestedMode,
        nextAutoTier,
      ),
    });
  },
}));
