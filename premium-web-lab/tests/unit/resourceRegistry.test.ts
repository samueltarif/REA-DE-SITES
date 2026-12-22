import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { disposeSubtree, ResourceRegistry } from '../../app/three/core/resourceRegistry'

describe('ResourceRegistry e descarte GPU', () => {
  it('rastreia e descarta todas as geometrias, materiais e texturas registrados', () => {
    const registry = new ResourceRegistry()
    const geo = new THREE.BoxGeometry(0.1, 0.1, 0.1)
    const mat = new THREE.MeshStandardMaterial()
    const tex = new THREE.DataTexture(new Uint8Array(4), 1, 1)

    const spyGeo = vi.spyOn(geo, 'dispose')
    const spyMat = vi.spyOn(mat, 'dispose')
    const spyTex = vi.spyOn(tex, 'dispose')

    mat.roughnessMap = tex
    const mesh = new THREE.Mesh(geo, mat)
    registry.trackObjectTree(mesh)

    expect(registry.stats()).toEqual({
      geometries: 1,
      materials: 1,
      textures: 1,
      targets: 0
    })

    registry.disposeAll()

    expect(spyGeo).toHaveBeenCalledTimes(1)
    expect(spyMat).toHaveBeenCalledTimes(1)
    expect(spyTex).toHaveBeenCalledTimes(1)
    expect(registry.stats()).toEqual({
      geometries: 0,
      materials: 0,
      textures: 0,
      targets: 0
    })
  })

  it('disposeSubtree libera recursos de uma subárvore Object3D isolada', () => {
    const group = new THREE.Group()
    const geo = new THREE.CylinderGeometry(0.05, 0.05, 0.02, 16)
    const mat = new THREE.MeshPhysicalMaterial()
    const spyGeo = vi.spyOn(geo, 'dispose')
    const spyMat = vi.spyOn(mat, 'dispose')

    group.add(new THREE.Mesh(geo, mat))
    disposeSubtree(group)

    expect(spyGeo).toHaveBeenCalledTimes(1)
    expect(spyMat).toHaveBeenCalledTimes(1)
  })
})
