import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { AssemblyEngine } from '../../app/three/assembly/assemblyEngine'
import { VALVE_ASSEMBLY_SPECS } from '../../app/three/assembly/valveAssemblyManifest'

function buildMockValveGroup(): THREE.Group {
  const root = new THREE.Group()
  const mat = new THREE.MeshStandardMaterial({ color: '#888888' })
  for (const spec of VALVE_ASSEMBLY_SPECS) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.02), mat)
    mesh.name = spec.id
    root.add(mesh)
  }
  return root
}

describe('AssemblyEngine multi-part valve choreography', () => {
  it('binds all 9 components and executes reversible explode & actuation cycles', () => {
    const group = buildMockValveGroup()
    const engine = new AssemblyEngine(VALVE_ASSEMBLY_SPECS)
    const infos = engine.bindRoot(group)
    expect(infos).toHaveLength(9)
    expect(infos.every((i) => i.bound)).toBe(true)

    engine.setExplodeProgress(1)
    const lever = group.getObjectByName('Valve_ActuatorWheel')!
    const cap = group.getObjectByName('Valve_CutawayCap')!
    const ball = group.getObjectByName('Valve_ControlBall')!
    expect(lever.position.y).toBeCloseTo(0.195, 4)
    expect(cap.position.z).toBeCloseTo(0.165, 4)
    expect(ball.position.z).toBeCloseTo(0.048, 4)

    engine.setPlayMode('reverse')
    for (let i = 0; i < 40; i++) engine.update(0.1)
    expect(engine.getSnapshot().explodeProgress).toBe(0)
    expect(lever.position.y).toBeCloseTo(0, 5)
    expect(cap.position.z).toBeCloseTo(0, 5)

    engine.setActuationOpen(0)
    expect(ball.rotation.y).toBeCloseTo(Math.PI / 2, 4)
    engine.setActuationOpen(1)
    expect(ball.rotation.y).toBeCloseTo(0, 4)

    engine.setCutaway(1)
    expect(cap.visible).toBe(false)
    engine.setCutaway(0)
    expect(cap.visible).toBe(true)

    const picked = engine.selectPart('Valve_ControlBall')
    expect(picked?.id).toBe('Valve_ControlBall')
    engine.dispose()
  })

  it('maintains clear axial ordering along Y (lever > stem > bonnet) and Z (cap > seal > ball) at t=1', () => {
    const group = buildMockValveGroup()
    const engine = new AssemblyEngine(VALVE_ASSEMBLY_SPECS)
    engine.bindRoot(group)
    engine.setExplodeProgress(1)
    const yLever = group.getObjectByName('Valve_ActuatorWheel')!.position.y
    const yStem = group.getObjectByName('Valve_ControlStem')!.position.y
    const yBonnet = group.getObjectByName('Valve_BonnetGland')!.position.y
    expect(yLever).toBeGreaterThan(yStem)
    expect(yStem).toBeGreaterThan(yBonnet)

    const zCap = group.getObjectByName('Valve_CutawayCap')!.position.z
    const zSeal = group.getObjectByName('Valve_SeatSeal')!.position.z
    const zBall = group.getObjectByName('Valve_ControlBall')!.position.z
    expect(zCap).toBeGreaterThan(zSeal)
    expect(zSeal).toBeGreaterThan(zBall)
    engine.dispose()
  })
})
