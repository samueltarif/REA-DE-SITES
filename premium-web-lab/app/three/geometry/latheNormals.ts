import * as THREE from 'three'

/**
 * Welds vertex normals across the radial seam (phi=0 and phi=segments) of a
 * Three.js LatheGeometry while keeping distinct u=0 and u=1 UV coordinates intact.
 */
export function weldLatheSeamNormals(
  geometry: THREE.LatheGeometry,
  radialSegments: number,
  profilePointCount: number
): void {
  geometry.computeVertexNormals()
  const normals = geometry.attributes.normal
  if (!normals) return

  const stride = profilePointCount
  const lastRingOffset = radialSegments * stride
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()

  for (let row = 0; row < stride; row++) {
    const i0 = row
    const i1 = lastRingOffset + row
    if (i1 >= normals.count) break

    a.fromBufferAttribute(normals, i0)
    b.fromBufferAttribute(normals, i1)
    a.add(b)
    if (a.lengthSq() > 1e-10) {
      a.normalize()
      normals.setXYZ(i0, a.x, a.y, a.z)
      normals.setXYZ(i1, a.x, a.y, a.z)
    }
  }
  normals.needsUpdate = true
}
