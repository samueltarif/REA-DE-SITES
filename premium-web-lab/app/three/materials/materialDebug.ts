import * as THREE from 'three'
import type { MaterialPresetId } from '../core/types'
import type { StudioEnvPair } from '../lighting/pmremBuilder'
import type { MaterialFactory } from './materialFactory'
import { cloneMaterialPreset } from './materialPresets'

/**
 * Inspects actual runtime material properties on the first matching mesh
 * so UI badges reflect real GPU-bound parameters rather than stale selector text.
 */
export function describePrimaryMaterial(
  root: THREE.Object3D | null,
  ignoreNames: Set<string> = new Set()
): string {
  if (!root) return 'Sem malha'
  let summary = 'Sem malha'
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || ignoreNames.has(obj.name) || summary !== 'Sem malha') return
    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material
    if (!mat) return
    if (mat instanceof THREE.MeshPhysicalMaterial) {
      summary = `${mat.name || mat.type} | #${mat.color.getHexString()} | R=${mat.roughness.toFixed(2)} | M=${mat.metalness.toFixed(2)} | T=${mat.transmission.toFixed(2)}`
    } else if (mat instanceof THREE.MeshStandardMaterial) {
      summary = `${mat.name || mat.type} | #${mat.color.getHexString()} | R=${mat.roughness.toFixed(2)} | M=${mat.metalness.toFixed(2)}`
    } else {
      summary = mat.type
    }
  })
  return summary
}

/**
 * Builds a physical material from a calibrated preset, names it, and applies it to meshes.
 */
export function buildNamedPresetMaterial(
  factory: MaterialFactory,
  presetId: MaterialPresetId,
  envPair: StudioEnvPair | null
): THREE.MeshPhysicalMaterial {
  const spec = cloneMaterialPreset(presetId)
  const mat = factory.createMaterial(spec, envPair)
  mat.name = spec.label
  return mat
}

export function applyMaterialToRootMeshes(
  root: THREE.Object3D,
  material: THREE.Material | Map<THREE.Mesh, THREE.Material | THREE.Material[]>
): void {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return
    obj.material = material instanceof Map ? (material.get(obj) ?? obj.material) : material
  })
}
