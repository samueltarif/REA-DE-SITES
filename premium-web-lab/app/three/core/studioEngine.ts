import * as THREE from 'three'
import { LightingRig } from '../lighting/lightingRig'
import { CameraRig } from './cameraRig'
import { PostPipeline } from './postPipeline'
import { QualityController } from './qualityController'
import { applyCanvasSizeAndDpr, applySceneTextureAnisotropy, createStudioRenderer } from './rendererSetup'
import { ResourceRegistry } from './resourceRegistry'
import { TelemetryTracker } from './telemetry'
import type { CameraViewPreset, QualityMode, StudioConfig, StudioPresetId, TelemetrySnapshot } from './types'
import { attachViewportLifecycle } from './viewportLifecycle'

export interface StudioEngineCallbacks {
  initialQualityMode?: QualityMode
  onTelemetry?: (snapshot: TelemetrySnapshot) => void
  onContextLossChange?: (lost: boolean) => void
  onQualityTierChange?: (tier: TelemetrySnapshot['activeTier']) => void
  onBeforeRender?: (deltaSec: number) => void
}

/**
 * Decoupled Three.js runtime orchestrating WebGL2 rendering, studio lighting,
 * adaptive quality, resize, visibility suspension and explicit GPU disposal.
 */
export class StudioEngine {
  readonly scene = new THREE.Scene()
  readonly renderer: THREE.WebGLRenderer
  readonly registry = new ResourceRegistry()
  readonly cameraRig: CameraRig
  readonly lighting: LightingRig
  readonly quality: QualityController
  readonly telemetry = new TelemetryTracker()

  private readonly canvas: HTMLCanvasElement
  private readonly post: PostPipeline
  private readonly subjectRoot = new THREE.Group()
  private readonly callbacks: StudioEngineCallbacks
  private readonly unbindLifecycle: () => void

  private rafId: number | null = null
  private lastFrameMs = 0
  private lastTelemetryEmitMs = 0
  private appliedAnisotropy = 1
  private contextLost = false
  private tabHidden = false
  private offscreen = false
  private disposed = false
  private reducedMotion = false
  private autoRotateSpeed = 0

  constructor(canvas: HTMLCanvasElement, initialStudio: StudioPresetId = 'industrial-dark', callbacks: StudioEngineCallbacks = {}) {
    this.canvas = canvas
    this.callbacks = callbacks
    this.quality = new QualityController(callbacks.initialQualityMode ?? 'auto')
    this.reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const profile = this.quality.getProfile()
    const dpr = this.quality.computeEffectiveDpr(typeof window !== 'undefined' ? window.devicePixelRatio : 1)
    const { renderer, width, height } = createStudioRenderer(canvas, dpr)
    this.renderer = renderer
    this.cameraRig = new CameraRig(canvas, width / height)
    this.lighting = new LightingRig(this.scene, this.renderer, this.registry)
    this.post = new PostPipeline(renderer, this.scene, this.cameraRig.camera, width, height, profile.samples, dpr)

    this.subjectRoot.name = 'StudioSubjectRoot'
    this.scene.add(this.subjectRoot)
    this.applyStudioPreset(initialStudio)

    this.unbindLifecycle = attachViewportLifecycle(canvas, {
      onResize: this.handleResize,
      onVisibility: (hidden) => { this.tabHidden = hidden; this.resumeIfActive() },
      onIntersection: (offscreen) => { this.offscreen = offscreen; this.resumeIfActive() },
      onContextLost: (event) => { event.preventDefault(); this.contextLost = true; this.stop(); this.callbacks.onContextLossChange?.(true) },
      onContextRestored: () => { this.contextLost = false; this.lighting.rebuildEnvironment(); this.callbacks.onContextLossChange?.(false); this.start() }
    })
  }

  getSubjectRoot(): THREE.Group { return this.subjectRoot }

  applyStudioPreset(id: StudioPresetId): StudioConfig {
    const config = this.lighting.applyPreset(id)
    this.applyProfile(this.quality.getProfile())
    return config
  }

  updateStudioConfig(partial: Partial<StudioConfig>): StudioConfig {
    const config = this.lighting.updateConfig(partial)
    this.syncBloom(config)
    return config
  }

  setQualityMode(mode: QualityMode): void {
    this.applyProfile(this.quality.setMode(mode))
    this.callbacks.onQualityTierChange?.(this.quality.getActiveTier())
    this.emitTelemetry()
  }

  setAutoRotateSpeed(radPerSec: number): void { this.autoRotateSpeed = this.reducedMotion ? 0 : radPerSec }
  setCameraPreset(preset: CameraViewPreset): void { this.cameraRig.setPresetView(preset, this.reducedMotion) }

  focusSubject(immediate = true): void {
    const box = new THREE.Box3().setFromObject(this.subjectRoot)
    if (!box.isEmpty()) {
      this.lighting.alignFloorToBox(box)
      this.cameraRig.focusBounds(box, immediate)
    }
    this.applyProfile(this.quality.getProfile())
  }

  start(): void {
    if (this.disposed || this.rafId !== null) return
    this.lastFrameMs = performance.now()
    this.emitTelemetry()
    this.tick(this.lastFrameMs)
  }

  stop(): void {
    if (this.rafId !== null) { cancelAnimationFrame(this.rafId); this.rafId = null }
  }

  private resumeIfActive(): void {
    if (!this.tabHidden && !this.offscreen && !this.contextLost && this.rafId === null) this.start()
  }

  private tick = (nowMs: number): void => {
    if (this.disposed || this.contextLost || this.tabHidden || this.offscreen) { this.rafId = null; return }
    const deltaMs = nowMs - this.lastFrameMs
    this.lastFrameMs = nowMs
    this.telemetry.recordFrame(deltaMs)

    if (this.autoRotateSpeed !== 0) {
      this.subjectRoot.rotation.y += (this.autoRotateSpeed * Math.min(deltaMs, 50)) / 1000
    }
    this.callbacks.onBeforeRender?.(Math.min(deltaMs, 50) / 1000)
    this.cameraRig.update(nowMs)
    this.renderer.info.reset()
    this.post.render(this.scene, this.cameraRig.camera)

    if (nowMs - this.lastTelemetryEmitMs >= 350) {
      this.lastTelemetryEmitMs = nowMs
      const snap = this.emitTelemetry()
      if (this.quality.getMode() === 'auto') {
        const switched = this.quality.evaluate(snap.p95FrameMs, nowMs)
        if (switched) { this.applyProfile(switched); this.callbacks.onQualityTierChange?.(switched.tier); this.emitTelemetry() }
      }
    }
    this.rafId = requestAnimationFrame(this.tick)
  }

  private emitTelemetry(): TelemetrySnapshot {
    const snap = this.telemetry.snapshot(this.renderer, {
      qualityMode: this.quality.getMode(), activeTier: this.quality.getActiveTier(),
      shadowMapSize: this.lighting.getShadowMapSize(), msaaSamples: this.post.getActiveSamples(),
      textureAnisotropy: this.appliedAnisotropy, contextLost: this.contextLost
    })
    this.callbacks.onTelemetry?.(snap)
    return snap
  }

  private syncBloom(config: StudioConfig): void {
    const profile = this.quality.getProfile()
    this.post.configureBloom(
      { enabled: config.bloomEnabled, threshold: config.bloomThreshold, strength: config.bloomStrength, radius: config.bloomRadius },
      profile.allowBloom
    )
  }

  private applyProfile(profile: ReturnType<QualityController['getProfile']>): void {
    const dpr = this.quality.computeEffectiveDpr(typeof window !== 'undefined' ? window.devicePixelRatio : 1)
    const { width, height } = applyCanvasSizeAndDpr(this.renderer, this.canvas, dpr)
    this.post.setSamples(profile.samples)
    this.post.resize(width, height, dpr)
    this.lighting.setShadowMapSize(profile.shadowMapSize)
    this.appliedAnisotropy = applySceneTextureAnisotropy(this.scene, this.renderer, profile.textureAnisotropy)
    this.syncBloom(this.lighting.getConfig())
  }

  private handleResize = (): void => {
    if (this.disposed) return
    const dpr = this.quality.computeEffectiveDpr(window.devicePixelRatio || 1)
    const { width, height } = applyCanvasSizeAndDpr(this.renderer, this.canvas, dpr)
    this.cameraRig.resize(width / height)
    this.post.resize(width, height, dpr)
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true; this.stop(); this.unbindLifecycle()
    this.cameraRig.dispose(); this.lighting.dispose(); this.post.dispose()
    this.registry.disposeAll(); this.renderer.dispose()
  }
}
