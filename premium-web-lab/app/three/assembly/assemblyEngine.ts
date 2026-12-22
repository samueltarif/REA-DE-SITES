import * as THREE from 'three'
import type {
  AssemblyPartInfo,
  AssemblyPartSpec,
  AssemblyPlayMode,
  AssemblySnapshot
} from './assemblyTypes'

interface BoundPart {
  spec: AssemblyPartSpec
  object: THREE.Object3D
  restPos: THREE.Vector3
  restRotY: number
  meshes: THREE.Mesh[]
  originalMaterials: Map<THREE.Mesh, THREE.Material | THREE.Material[]>
}

function cubicEaseInOut(t: number): number {
  const c = Math.max(0, Math.min(1, t))
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2
}

/**
 * Reusable assembly/disassembly animator supporting non-colliding staged explosions,
 * reversible scrubbing, cutaway chamber inspection, actuation rotation and part highlights.
 */
export class AssemblyEngine {
  private readonly specs: AssemblyPartSpec[]
  private readonly boundParts = new Map<string, BoundPart>()
  private readonly highlightMaterials: THREE.Material[] = []
  private explodeProgress = 0
  private openRatio = 1
  private cutawayRatio = 0
  private playMode: AssemblyPlayMode = 'paused'
  private selectedPartId: string | null = null

  constructor(specs: AssemblyPartSpec[]) {
    this.specs = specs
  }

  bindRoot(root: THREE.Object3D): AssemblyPartInfo[] {
    this.clearHighlights()
    this.boundParts.clear()

    for (const spec of this.specs) {
      const node = root.getObjectByName(spec.id)
      if (!node) continue
      const meshes: THREE.Mesh[] = []
      const originalMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>()
      node.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          meshes.push(obj)
          originalMaterials.set(obj, obj.material)
        }
      })
      this.boundParts.set(spec.id, {
        spec,
        object: node,
        restPos: node.position.clone(),
        restRotY: node.rotation.y,
        meshes,
        originalMaterials
      })
    }

    this.applyTransforms()
    return this.getPartsInfo()
  }

  getPartsInfo(): AssemblyPartInfo[] {
    return this.specs.map((spec) => ({ ...spec, bound: this.boundParts.has(spec.id) }))
  }

  getSnapshot(): AssemblySnapshot {
    return {
      explodeProgress: this.explodeProgress,
      openRatio: this.openRatio,
      cutawayRatio: this.cutawayRatio,
      playMode: this.playMode,
      selectedPartId: this.selectedPartId
    }
  }

  setExplodeProgress(progress01: number): void {
    this.explodeProgress = Math.max(0, Math.min(1, progress01))
    this.applyTransforms()
  }

  setActuationOpen(open01: number): void {
    this.openRatio = Math.max(0, Math.min(1, open01))
    this.applyTransforms()
  }

  setCutaway(ratio01: number): void {
    this.cutawayRatio = Math.max(0, Math.min(1, ratio01))
    this.applyTransforms()
  }

  setPlayMode(mode: AssemblyPlayMode): void {
    this.playMode = mode
  }

  update(deltaSec: number): boolean {
    if (this.playMode === 'paused') return false
    const dir = this.playMode === 'forward' ? 1 : -1
    const next = this.explodeProgress + dir * deltaSec * 0.34
    if (next >= 1) {
      this.explodeProgress = 1
      this.playMode = 'paused'
    } else if (next <= 0) {
      this.explodeProgress = 0
      this.playMode = 'paused'
    } else {
      this.explodeProgress = next
    }
    this.applyTransforms()
    return true
  }

  selectPart(partId: string | null): AssemblyPartSpec | null {
    this.clearHighlights()
    this.selectedPartId = partId && this.boundParts.has(partId) ? partId : null
    if (!this.selectedPartId) return null

    const target = this.boundParts.get(this.selectedPartId)!
    for (const mesh of target.meshes) {
      const base = target.originalMaterials.get(mesh)
      if (base instanceof THREE.MeshStandardMaterial) {
        const glow = base.clone()
        glow.emissive = new THREE.Color('#c89d58')
        glow.emissiveIntensity = 0.42
        this.highlightMaterials.push(glow)
        mesh.material = glow
      }
    }
    return target.spec
  }

  private applyTransforms(): void {
    const t = this.explodeProgress
    for (const part of this.boundParts.values()) {
      const [s0, s1] = part.spec.stageWindow
      const localT = s1 > s0 ? (t - s0) / (s1 - s0) : t
      const eased = cubicEaseInOut(localT)

      let ox = part.spec.explodeOffset[0] * eased
      let oy = part.spec.explodeOffset[1] * eased
      let oz = part.spec.explodeOffset[2] * eased

      if (part.spec.id === 'Valve_CutawayCap') {
        const cut = cubicEaseInOut(this.cutawayRatio)
        oz = Math.max(oz, 0.145 * cut)
        part.object.visible = this.cutawayRatio < 0.88 || this.explodeProgress > 0.12
      }

      part.object.position.set(part.restPos.x + ox, part.restPos.y + oy, part.restPos.z + oz)

      if (part.spec.actuationAxis === 'y' && part.spec.actuationMaxRad) {
        part.object.rotation.y = part.restRotY + (1 - this.openRatio) * part.spec.actuationMaxRad
      }
    }
  }

  private clearHighlights(): void {
    for (const part of this.boundParts.values()) {
      for (const mesh of part.meshes) {
        const orig = part.originalMaterials.get(mesh)
        if (orig) mesh.material = orig
      }
    }
    for (const mat of this.highlightMaterials) mat.dispose()
    this.highlightMaterials.length = 0
  }

  dispose(): void {
    this.clearHighlights()
    this.boundParts.clear()
  }
}
