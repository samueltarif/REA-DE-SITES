import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { loadPersistedQualityMode, savePersistedQualityMode } from '~/three/core/qualityPersistence'
import { StudioEngine } from '~/three/core/studioEngine'
import type {
  QualityMode,
  QualityTier,
  StudioPresetId,
  TelemetrySnapshot
} from '~/three/core/types'
import { detectWebGLSupport } from '~/three/core/webglCheck'

const EMPTY_TELEMETRY: TelemetrySnapshot = {
  fps: 0,
  frameTimeMs: 0,
  p95FrameMs: 0,
  calls: 0,
  triangles: 0,
  lines: 0,
  programs: 0,
  geometries: 0,
  textures: 0,
  dpr: 1,
  qualityMode: 'auto',
  activeTier: 'high',
  shadowMapSize: 2048,
  msaaSamples: 4,
  textureAnisotropy: 8,
  contextLost: false
}

/**
 * Bridges a single decoupled StudioEngine instance into a Vue page/component
 * while sharing and persisting the user's selected qualityMode cleanly across routes.
 */
export function useLabEngine(initialStudio: StudioPresetId = 'industrial-dark') {
  const engine = shallowRef<StudioEngine | null>(null)
  const qualityMode = useState<QualityMode>('obsidian-studio-quality-mode', () => 'auto')
  const qualityHydrated = useState<boolean>('obsidian-studio-quality-hydrated', () => false)
  const initialTier: QualityTier = qualityMode.value === 'auto' ? 'high' : qualityMode.value
  const telemetry = ref<TelemetrySnapshot>({
    ...EMPTY_TELEMETRY,
    qualityMode: qualityMode.value,
    activeTier: initialTier
  })
  const webglSupported = ref(true)
  const webglError = ref<string | null>(null)
  const contextLost = ref(false)
  const activeTier = ref<QualityTier>(initialTier)
  const activeStudio = ref<StudioPresetId>(initialStudio)

  function hydratePersistedQuality(): void {
    if (typeof window === 'undefined' || qualityHydrated.value) return
    const persisted = loadPersistedQualityMode()
    qualityHydrated.value = true
    qualityMode.value = persisted
    activeTier.value = persisted === 'auto' ? 'high' : persisted
    telemetry.value = {
      ...telemetry.value,
      qualityMode: persisted,
      activeTier: activeTier.value
    }
  }

  onMounted(() => {
    hydratePersistedQuality()
  })

  function mountCanvas(
    canvas: HTMLCanvasElement,
    onReady?: (instance: StudioEngine) => void
  ): StudioEngine | null {
    hydratePersistedQuality()
    const probe = detectWebGLSupport()
    if (!probe.supported) {
      webglSupported.value = false
      webglError.value = probe.reason ?? 'WebGL2 indisponível neste navegador.'
      return null
    }

    const instance = new StudioEngine(canvas, activeStudio.value, {
      initialQualityMode: qualityMode.value,
      onTelemetry: (snap) => {
        telemetry.value = snap
        activeTier.value = snap.activeTier
      },
      onContextLossChange: (lost) => {
        contextLost.value = lost
      },
      onQualityTierChange: (tier) => {
        activeTier.value = tier
      }
    })

    engine.value = instance
    onReady?.(instance)
    instance.start()
    return instance
  }

  function setQualityMode(mode: QualityMode): void {
    qualityHydrated.value = true
    qualityMode.value = mode
    savePersistedQualityMode(mode)
    if (mode !== 'auto') {
      activeTier.value = mode
    }
    engine.value?.setQualityMode(mode)
    if (!engine.value) {
      telemetry.value = {
        ...telemetry.value,
        qualityMode: mode,
        activeTier: mode === 'auto' ? activeTier.value : mode
      }
    }
  }

  function setStudioPreset(id: StudioPresetId): void {
    activeStudio.value = id
    engine.value?.applyStudioPreset(id)
  }

  onBeforeUnmount(() => {
    engine.value?.dispose()
    engine.value = null
  })

  return {
    engine,
    telemetry,
    webglSupported,
    webglError,
    contextLost,
    qualityMode,
    activeTier,
    activeStudio,
    mountCanvas,
    setQualityMode,
    setStudioPreset
  }
}
