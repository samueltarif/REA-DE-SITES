import * as THREE from 'three'
import type { ResourceRegistry } from '../core/resourceRegistry'
import type { MaterialPresetSpec } from '../core/types'
import type { StudioEnvPair } from '../lighting/pmremBuilder'
import { ProceduralMapCache } from './proceduralMaps'

/**
 * Instantiates and updates MeshPhysicalMaterial instances backed by shared
 * procedural micro-surface maps and optional neutral studio environment isolation.
 */
export class MaterialFactory {
  private readonly maps: ProceduralMapCache
  private readonly registry: ResourceRegistry

  constructor(registry: ResourceRegistry) {
    this.registry = registry
    this.maps = new ProceduralMapCache(registry)
  }

  createMaterial(
    spec: MaterialPresetSpec,
    envPair: StudioEnvPair | null = null
  ): THREE.MeshPhysicalMaterial {
    const material = new THREE.MeshPhysicalMaterial()
    this.registry.trackMaterial(material)
    this.applySpec(material, spec, envPair)
    return material
  }

  applySpec(
    material: THREE.MeshPhysicalMaterial,
    spec: MaterialPresetSpec,
    envPair: StudioEnvPair | null = null
  ): void {
    const surface = this.maps.getMaps(spec.mapKind)
    const isTransmissive = spec.category === 'glass' && spec.transmission > 0.05

    material.color.set(spec.colorHex)
    material.metalness = spec.metalness
    material.roughness = spec.roughness
    material.anisotropy = spec.anisotropy
    material.anisotropyRotation = spec.anisotropyRotation
    material.clearcoat = spec.clearcoat
    material.clearcoatRoughness = spec.clearcoatRoughness
    material.ior = spec.ior
    material.envMapIntensity = spec.envMapIntensity
    material.bumpMap = surface.bumpMap
    material.bumpScale = spec.bumpScale
    material.roughnessMap = surface.roughnessMap

    material.transmission = isTransmissive ? spec.transmission : 0
    material.thickness = isTransmissive ? spec.thickness : 0
    material.attenuationColor.set(isTransmissive ? '#d6eaf8' : '#ffffff')
    material.attenuationDistance = isTransmissive ? 0.14 : Infinity
    material.specularIntensity = isTransmissive ? 1.0 : 0.85
    material.transparent = isTransmissive ? false : spec.transparent
    material.opacity = isTransmissive ? 1 : spec.opacity
    material.depthWrite = isTransmissive ? true : !spec.transparent
    material.reflectivity = spec.category === 'glass' ? 0.95 : 0.5

    material.envMap = spec.useNeutralEnv && envPair ? envPair.neutral : null
    material.needsUpdate = true
  }
}
