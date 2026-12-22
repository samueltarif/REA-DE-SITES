import * as THREE from 'three'
import { weldLatheSeamNormals } from './latheNormals'

/**
 * Builds a high-precision CNC threaded lower stub with 8 V-profile threads (60 deg),
 * undercut relief neck and 45-deg lead-in chamfer in physical meters.
 */
export function buildThreadedStubGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.0085),
    new THREE.Vector2(0.0066, -0.0085),
    new THREE.Vector2(0.0082, -0.0069),
    new THREE.Vector2(0.0082, -0.0061)
  ]

  const threadCount = 8
  const startY = -0.006
  const pitch = 0.00145
  const rootR = 0.0079
  const crestR = 0.00945

  for (let i = 0; i < threadCount; i++) {
    const y0 = startY + i * pitch
    pts.push(new THREE.Vector2(rootR, y0))
    pts.push(new THREE.Vector2(crestR, y0 + pitch * 0.42))
    pts.push(new THREE.Vector2(crestR, y0 + pitch * 0.56))
    pts.push(new THREE.Vector2(rootR, y0 + pitch * 0.96))
  }

  const neckBottom = startY + threadCount * pitch
  pts.push(new THREE.Vector2(0.0073, neckBottom + 0.0005))
  pts.push(new THREE.Vector2(0.0073, 0.0078))
  pts.push(new THREE.Vector2(0.0086, 0.0085))
  pts.push(new THREE.Vector2(0.0, 0.0085))

  const segments = 96
  const geo = new THREE.LatheGeometry(pts, segments, 0, Math.PI * 2)
  weldLatheSeamNormals(geo, segments, pts.length)
  return geo
}

/**
 * Builds a chamfered hexagonal wrench boss via ExtrudeGeometry with real multi-segment bevels.
 */
export function buildChamferedHexBossGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  const radius = 0.0136
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3
    const x = radius * Math.cos(angle)
    const y = radius * Math.sin(angle)
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.0124,
    bevelEnabled: true,
    bevelThickness: 0.0014,
    bevelSize: 0.0011,
    bevelSegments: 3
  })
  geo.rotateX(Math.PI / 2)
  geo.translate(0, 0.0062, 0)
  geo.computeVertexNormals()
  return geo
}
