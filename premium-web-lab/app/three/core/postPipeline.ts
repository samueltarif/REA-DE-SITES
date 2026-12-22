import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

export interface BloomSettings {
  enabled: boolean
  threshold: number
  strength: number
  radius: number
}

/**
 * Manages optional HDR post-processing (RenderPass -> UnrealBloomPass -> OutputPass)
 * and reallocates MSAA render targets when quality levels change.
 */
export class PostPipeline {
  private readonly renderer: THREE.WebGLRenderer
  private readonly composer: EffectComposer
  private readonly bloomPass: UnrealBloomPass
  private renderTarget: THREE.WebGLRenderTarget
  private currentSamples = 0
  private width: number
  private height: number
  private dpr = 1
  private bloomAllowed = true
  private bloomActive = false

  constructor(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.Camera,
    width: number,
    height: number,
    samples: number,
    dpr = 1
  ) {
    this.renderer = renderer
    this.width = Math.max(1, width)
    this.height = Math.max(1, height)
    this.dpr = dpr
    this.currentSamples = this.clampSamples(samples)

    this.renderTarget = this.createTarget(this.width, this.height, this.dpr, this.currentSamples)
    this.composer = new EffectComposer(renderer, this.renderTarget)
    this.composer.setPixelRatio(this.dpr)
    this.composer.setSize(this.width, this.height)
    this.composer.addPass(new RenderPass(scene, camera))

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.width, this.height),
      0.24,
      0.45,
      1.05
    )
    this.composer.addPass(this.bloomPass)
    this.composer.addPass(new OutputPass())
  }

  private clampSamples(samples: number): number {
    const maxSamples = this.renderer.capabilities.maxSamples ?? 0
    return Math.min(Math.max(0, Math.round(samples)), maxSamples)
  }

  private createTarget(w: number, h: number, dpr: number, samples: number): THREE.WebGLRenderTarget {
    return new THREE.WebGLRenderTarget(
      Math.max(1, Math.round(w * dpr)),
      Math.max(1, Math.round(h * dpr)),
      { type: THREE.HalfFloatType, samples }
    )
  }

  getActiveSamples(): number {
    return this.currentSamples
  }

  configureBloom(settings: BloomSettings, allowBloom: boolean): void {
    this.bloomAllowed = allowBloom
    this.bloomActive = settings.enabled && allowBloom
    this.bloomPass.enabled = this.bloomActive
    this.bloomPass.threshold = settings.threshold
    this.bloomPass.strength = settings.strength
    this.bloomPass.radius = settings.radius
  }

  setSamples(samples: number): void {
    const clamped = this.clampSamples(samples)
    if (clamped === this.currentSamples) return
    this.currentSamples = clamped
    const prevTarget = this.renderTarget
    this.renderTarget = this.createTarget(this.width, this.height, this.dpr, clamped)
    this.composer.reset(this.renderTarget)
    prevTarget.dispose()
    this.composer.setPixelRatio(this.dpr)
    this.composer.setSize(this.width, this.height)
    this.bloomPass.setSize(this.width, this.height)
  }

  resize(width: number, height: number, dpr: number): void {
    this.width = Math.max(1, width)
    this.height = Math.max(1, height)
    this.dpr = dpr
    this.composer.setPixelRatio(dpr)
    this.composer.setSize(this.width, this.height)
    this.bloomPass.setSize(this.width, this.height)
  }

  render(scene: THREE.Scene, camera: THREE.Camera): void {
    if (this.bloomActive && this.bloomAllowed) {
      this.composer.render()
      return
    }
    this.renderer.render(scene, camera)
  }

  dispose(): void {
    this.bloomPass.dispose()
    this.composer.dispose()
    this.renderTarget.dispose()
  }
}
