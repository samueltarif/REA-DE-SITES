import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { ResourceRegistry } from '../../app/three/core/resourceRegistry'
import { extractHierarchy, measureBoundsMm } from '../../app/three/geometry/inspectionModes'
import { weldLatheSeamNormals } from '../../app/three/geometry/latheNormals'
import { STUDIO_PRESETS } from '../../app/three/lighting/studioPresets'
import { MATERIAL_PRESETS, MATERIAL_PRESET_LIST } from '../../app/three/materials/materialPresets'
import { ProceduralMapCache } from '../../app/three/materials/proceduralMaps'

describe('Presets de estúdio, materiais, mapas procedurais e medição em mm', () => {
  it('define os 3 estúdios obrigatórios e os 8 materiais calibrados', () => {
    expect(Object.keys(STUDIO_PRESETS)).toEqual([
      'industrial-light',
      'industrial-dark',
      'technical-neutral'
    ])
    expect(MATERIAL_PRESET_LIST).toHaveLength(8)
    expect(MATERIAL_PRESETS['polished-stainless'].useNeutralEnv).toBe(true)
    expect(MATERIAL_PRESETS['clear-glass'].ior).toBeCloseTo(1.52, 2)
    expect(MATERIAL_PRESETS['painted-cast-iron'].clearcoat).toBeGreaterThan(0.3)
  })

  it('gera mapas DataTexture determinísticos sem depender de DOM', () => {
    const registry = new ResourceRegistry()
    const cache = new ProceduralMapCache(registry)

    const brushed = cache.getMaps('brushed')
    const lathe = cache.getMaps('lathe')
    expect(brushed.bumpMap).toBeInstanceOf(THREE.DataTexture)
    expect(brushed.roughnessMap).toBeInstanceOf(THREE.DataTexture)
    expect(lathe.bumpMap).toBeInstanceOf(THREE.DataTexture)

    registry.disposeAll()
  })

  it('calcula bounding box em milímetros e extrai hierarquia de peças', () => {
    const root = new THREE.Group()
    const assembly = new THREE.Group()
    assembly.name = 'Assembly_Test'

    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.14, 0.05),
      new THREE.MeshBasicMaterial()
    )
    mesh.name = 'Housing_Box'
    assembly.add(mesh)
    root.add(assembly)

    const bounds = measureBoundsMm(root)
    expect(bounds).toEqual({ width: 100, height: 140, depth: 50 })

    const tree = extractHierarchy(root)
    expect(tree).toHaveLength(1)
    expect(tree[0].name).toBe('Assembly_Test')
    expect(tree[0].meshCount).toBe(1)
    expect(tree[0].children[0].name).toBe('Housing_Box')

    mesh.geometry.dispose()
    ;(mesh.material as THREE.Material).dispose()
  })

  it('solda normais da costura radial de LatheGeometry mantendo UVs', () => {
    const pts = [new THREE.Vector2(0.02, 0), new THREE.Vector2(0.03, 0.02), new THREE.Vector2(0.01, 0.04)]
    const segs = 24
    const geo = new THREE.LatheGeometry(pts, segs)
    weldLatheSeamNormals(geo, segs, pts.length)

    const normals = geo.attributes.normal
    expect(normals.getX(1)).toBeCloseTo(normals.getX(segs * pts.length + 1), 5)
    expect(normals.getZ(1)).toBeCloseTo(normals.getZ(segs * pts.length + 1), 5)
    geo.dispose()
  })
})
