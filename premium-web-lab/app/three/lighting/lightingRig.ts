import * as THREE from 'three'
import type { ResourceRegistry } from '../core/resourceRegistry'
import type { StudioConfig, StudioPresetId } from '../core/types'
import { buildSingleStudioEnv, type StudioEnvMode, type StudioEnvPair } from './pmremBuilder'
import { cloneStudioPreset } from './studioPresets'

/**
 * Controls the three-point + under-bounce studio lights, cached procedural PMREM
 * environment maps (artistic vs neutral), tone mapping exposure and shadow floor.
 */
export class LightingRig {
  private readonly scene: THREE.Scene
  private readonly renderer: THREE.WebGLRenderer
  private readonly keyLight: THREE.DirectionalLight
  private readonly fillLight: THREE.DirectionalLight
  private readonly rimLight: THREE.DirectionalLight
  private readonly underLight: THREE.HemisphereLight
  private readonly shadowFloor: THREE.Mesh
  private readonly shadowMat: THREE.ShadowMaterial
  private readonly envCache = new Map<StudioEnvMode, THREE.Texture>()

  private config: StudioConfig = cloneStudioPreset('industrial-dark')

  constructor(
    scene: THREE.Scene,
    renderer: THREE.WebGLRenderer,
    registry: ResourceRegistry
  ) {
    this.scene = scene
    this.renderer = renderer

    this.keyLight = new THREE.DirectionalLight(0xfff4e4, 2.4)
    this.keyLight.position.set(0.55, 0.78, 0.62)
    this.keyLight.castShadow = true
    this.keyLight.shadow.bias = -0.0004
    this.keyLight.shadow.normalBias = 0.015
    this.keyLight.shadow.camera.near = 0.05
    this.keyLight.shadow.camera.far = 3.5
    this.keyLight.shadow.camera.left = -0.35
    this.keyLight.shadow.camera.right = 0.35
    this.keyLight.shadow.camera.top = 0.35
    this.keyLight.shadow.camera.bottom = -0.35

    this.fillLight = new THREE.DirectionalLight(0xdce8ff, 0.85)
    this.fillLight.position.set(-0.7, 0.35, 0.45)

    this.rimLight = new THREE.DirectionalLight(0xeef5ff, 1.75)
    this.rimLight.position.set(-0.45, 0.65, -0.75)

    this.underLight = new THREE.HemisphereLight(0xdbe4f0, 0x2c313b, 0.58)

    this.shadowMat = new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.38 })
    const floorGeo = new THREE.CircleGeometry(0.9, 48)
    floorGeo.rotateX(-Math.PI / 2)
    this.shadowFloor = new THREE.Mesh(floorGeo, this.shadowMat)
    this.shadowFloor.receiveShadow = true
    this.shadowFloor.name = 'StudioShadowFloor'

    registry.trackGeometry(floorGeo)
    registry.trackMaterial(this.shadowMat)
    scene.add(this.keyLight, this.fillLight, this.rimLight, this.underLight, this.shadowFloor)
  }

  private getOrBuildEnv(mode: StudioEnvMode): THREE.Texture {
    const cached = this.envCache.get(mode)
    if (cached) return cached
    const tex = buildSingleStudioEnv(this.renderer, mode)
    this.envCache.set(mode, tex)
    return tex
  }

  private currentMode(): StudioEnvMode {
    if (this.config.id === 'industrial-light') return 'light'
    if (this.config.id === 'technical-neutral') return 'neutral'
    return 'dark'
  }

  getConfig(): StudioConfig {
    return { ...this.config }
  }

  getEnvironmentPair(): StudioEnvPair {
    return {
      artistic: this.getOrBuildEnv(this.currentMode()),
      neutral: this.getOrBuildEnv('neutral')
    }
  }

  applyPreset(id: StudioPresetId): StudioConfig {
    this.config = cloneStudioPreset(id)
    this.applyActiveEnvTexture()
    this.syncSceneValues()
    return this.getConfig()
  }

  updateConfig(partial: Partial<StudioConfig>): StudioConfig {
    const prevUseNeutral = this.config.useNeutralEnv
    this.config = { ...this.config, ...partial }
    if (partial.useNeutralEnv !== undefined && partial.useNeutralEnv !== prevUseNeutral) {
      this.applyActiveEnvTexture()
    }
    this.syncSceneValues()
    return this.getConfig()
  }

  setShadowMapSize(size: number): void {
    const maxTex = this.renderer.capabilities.maxTextureSize || 2048
    const clamped = Math.min(Math.max(256, size), maxTex)
    if (this.keyLight.shadow.mapSize.width === clamped) return
    this.keyLight.shadow.mapSize.set(clamped, clamped)
    this.keyLight.shadow.map?.dispose()
    this.keyLight.shadow.map = null
  }

  getShadowMapSize(): number {
    return this.keyLight.shadow.mapSize.width
  }

  alignFloorToBox(box: THREE.Box3): void {
    this.shadowFloor.position.y = box.min.y - 0.001
  }

  rebuildEnvironment(): void {
    for (const tex of this.envCache.values()) tex.dispose()
    this.envCache.clear()
    this.applyActiveEnvTexture()
  }

  private applyActiveEnvTexture(): void {
    const mode = this.config.useNeutralEnv ? 'neutral' : this.currentMode()
    this.scene.environment = this.getOrBuildEnv(mode)
  }

  private syncSceneValues(): void {
    this.scene.background = new THREE.Color(this.config.backgroundHex)
    this.scene.environmentIntensity = this.config.envIntensity
    this.scene.environmentRotation.set(0, THREE.MathUtils.degToRad(this.config.envRotationDeg), 0)

    this.renderer.toneMappingExposure = this.config.exposure
    this.keyLight.intensity = this.config.keyIntensity
    this.keyLight.color.set(this.config.keyColor)
    this.fillLight.intensity = this.config.fillIntensity
    this.rimLight.intensity = this.config.rimIntensity
    this.underLight.intensity = this.config.underIntensity

    this.shadowMat.color.set(this.config.floorHex)
    this.shadowMat.opacity = this.config.floorOpacity
  }

  dispose(): void {
    for (const tex of this.envCache.values()) tex.dispose()
    this.envCache.clear()
    this.keyLight.shadow.map?.dispose()
    this.scene.environment = null
  }
}
