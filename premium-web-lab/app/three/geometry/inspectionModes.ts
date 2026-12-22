import * as THREE from 'three'
import type { BoundsMm, HierarchyNodeInfo, InspectionMode } from '../core/types'

/**
 * Computes physical dimensions in millimeters assuming 1 Three.js unit = 1 meter.
 */
export function measureBoundsMm(root: THREE.Object3D): BoundsMm {
  root.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(root)
  if (box.isEmpty()) {
    return { width: 0, height: 0, depth: 0 }
  }
  const size = new THREE.Vector3()
  box.getSize(size)
  return {
    width: Number((size.x * 1000).toFixed(1)),
    height: Number((size.y * 1000).toFixed(1)),
    depth: Number((size.z * 1000).toFixed(1))
  }
}

/**
 * Extracts a lightweight plain-JSON scene hierarchy tree for UI inspection.
 */
export function extractHierarchy(root: THREE.Object3D): HierarchyNodeInfo[] {
  const walk = (node: THREE.Object3D): HierarchyNodeInfo => {
    let meshCount = node instanceof THREE.Mesh ? 1 : 0
    const children: HierarchyNodeInfo[] = []
    for (const child of node.children) {
      if (child.name === '__BlueprintEdgeLine') continue
      const mapped = walk(child)
      meshCount += mapped.meshCount
      children.push(mapped)
    }
    return {
      id: node.uuid,
      name: node.name || node.type,
      type: node.type,
      meshCount,
      children
    }
  }
  return root.children
    .filter((child) => child.name !== '__BlueprintEdgeLine')
    .map((child) => walk(child))
}

/**
 * Manages PBR, wireframe, blueprint and surface normal inspection overlays
 * plus node highlighting without mutating user asset structure permanently.
 */
export class InspectionController {
  private readonly savedMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>()
  private readonly edgeLines: THREE.LineSegments[] = []
  private readonly tempMaterials: THREE.Material[] = []
  private readonly tempGeometries: THREE.BufferGeometry[] = []

  captureOriginals(root: THREE.Object3D, replaceCurrent = false): void {
    if (replaceCurrent) {
      this.clearOverlays(root)
    } else {
      this.restoreOriginal(root)
    }
    this.savedMaterials.clear()
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.name !== '__BlueprintEdgeLine') {
        this.savedMaterials.set(obj, obj.material)
      }
    })
  }

  applyMode(root: THREE.Object3D, mode: InspectionMode, selectedNodeId?: string | null): void {
    this.clearOverlays(root)
    if (this.savedMaterials.size === 0) {
      this.captureOriginals(root)
    }

    if (mode === 'pbr') {
      this.restoreOriginal(root)
      if (selectedNodeId) this.applySelectionTint(root, selectedNodeId)
      return
    }

    if (mode === 'normals') {
      const normalMat = new THREE.MeshNormalMaterial()
      this.tempMaterials.push(normalMat)
      for (const mesh of this.savedMaterials.keys()) {
        mesh.material = normalMat
      }
      return
    }

    if (mode === 'wireframe') {
      const wireMat = new THREE.MeshBasicMaterial({
        color: '#88c0ff',
        wireframe: true
      })
      this.tempMaterials.push(wireMat)
      for (const mesh of this.savedMaterials.keys()) {
        mesh.material = wireMat
      }
      return
    }

    // blueprint mode: deep CAD fill + bright technical edges
    const fillMat = new THREE.MeshBasicMaterial({
      color: '#0e243d',
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1
    })
    const lineMat = new THREE.LineBasicMaterial({ color: '#58b4ff' })
    this.tempMaterials.push(fillMat, lineMat)

    for (const mesh of this.savedMaterials.keys()) {
      mesh.material = fillMat
      const edges = new THREE.EdgesGeometry(mesh.geometry, 24)
      const segs = new THREE.LineSegments(edges, lineMat)
      segs.name = '__BlueprintEdgeLine'
      mesh.add(segs)
      this.tempGeometries.push(edges)
      this.edgeLines.push(segs)
    }
  }

  private applySelectionTint(root: THREE.Object3D, nodeId: string): void {
    const target = root.getObjectByProperty('uuid', nodeId)
    if (!target) return
    const highlightMat = new THREE.MeshPhysicalMaterial({
      color: '#d4a359',
      metalness: 0.55,
      roughness: 0.25,
      emissive: new THREE.Color('#3a260a'),
      emissiveIntensity: 0.6
    })
    this.tempMaterials.push(highlightMat)
    target.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.material = highlightMat
      }
    })
  }

  private restoreOriginal(root: THREE.Object3D): void {
    this.clearOverlays(root)
    for (const [mesh, mat] of this.savedMaterials.entries()) {
      mesh.material = mat
    }
  }

  private clearOverlays(root: THREE.Object3D): void {
    for (const line of this.edgeLines) {
      line.parent?.remove(line)
    }
    this.edgeLines.length = 0
    for (const geo of this.tempGeometries) geo.dispose()
    this.tempGeometries.length = 0
    for (const mat of this.tempMaterials) mat.dispose()
    this.tempMaterials.length = 0
    root.traverse(() => undefined)
  }

  dispose(root: THREE.Object3D): void {
    this.restoreOriginal(root)
    this.savedMaterials.clear()
  }
}
