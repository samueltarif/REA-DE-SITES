import * as THREE from 'three'

export type StudioEnvMode = 'light' | 'dark' | 'neutral'

export interface StudioEnvPair {
  artistic: THREE.Texture
  neutral: THREE.Texture
}

function addSoftbox(
  scene: THREE.Scene,
  colorHex: number,
  intensity: number,
  position: [number, number, number],
  scale: [number, number, number]
): void {
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(colorHex).multiplyScalar(intensity),
    side: THREE.DoubleSide
  })
  const geo = new THREE.PlaneGeometry(1, 1)
  const mesh = new THREE.Mesh(geo, mat)
  mesh.position.set(...position)
  mesh.scale.set(...scale)
  mesh.lookAt(0, 0, 0)
  scene.add(mesh)
}

function addGradientDome(
  scene: THREE.Scene,
  bottomHex: number,
  horizonHex: number,
  topHex: number
): void {
  const geo = new THREE.SphereGeometry(14, 32, 24)
  const pos = geo.attributes.position
  if (pos) {
    const colors = new Float32Array(pos.count * 3)
    const cBottom = new THREE.Color(bottomHex)
    const cHorizon = new THREE.Color(horizonHex)
    const cTop = new THREE.Color(topHex)
    const tmp = new THREE.Color()

    for (let i = 0; i < pos.count; i++) {
      const yNorm = pos.getY(i) / 14
      if (yNorm >= 0) {
        tmp.lerpColors(cHorizon, cTop, Math.pow(yNorm, 0.75))
      } else {
        tmp.lerpColors(cHorizon, cBottom, Math.pow(-yNorm, 0.75))
      }
      colors[i * 3] = tmp.r
      colors[i * 3 + 1] = tmp.g
      colors[i * 3 + 2] = tmp.b
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  }

  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.BackSide
  })
  scene.add(new THREE.Mesh(geo, mat))
}

function disposeMiniScene(scene: THREE.Scene): void {
  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (mesh.geometry) mesh.geometry.dispose()
    if (mesh.material instanceof THREE.Material) mesh.material.dispose()
  })
}

function buildRigScene(mode: StudioEnvMode): THREE.Scene {
  const boxScene = new THREE.Scene()

  if (mode === 'neutral') {
    addGradientDome(boxScene, 0x2a2f38, 0x626a78, 0xb8c0cc)
    addSoftbox(boxScene, 0xffffff, 4.2, [0, 7.5, 2], [11, 11, 1])
    addSoftbox(boxScene, 0xf7f9fc, 3.0, [6.5, 2.2, 4.5], [7, 7, 1])
    addSoftbox(boxScene, 0xf2f5f9, 2.8, [-6.5, 2.2, 4.5], [7, 7, 1])
    addSoftbox(boxScene, 0xe8ecf2, 2.0, [0, -5.5, 2.5], [10, 10, 1])
    return boxScene
  }

  if (mode === 'light') {
    addGradientDome(boxScene, 0x6c7585, 0xbcc5d2, 0xe8edf4)
    addSoftbox(boxScene, 0xfff8ef, 3.2, [5.5, 6.2, 4.8], [8.5, 9.0, 1])
    addSoftbox(boxScene, 0xe8f1fc, 2.5, [-6.2, 3.4, 3.4], [8.5, 9.0, 1])
    addSoftbox(boxScene, 0xffffff, 2.8, [0, 8.2, -2.0], [10, 7.5, 1])
    addSoftbox(boxScene, 0xcbd4e0, 1.5, [0, -6.0, 2.0], [11, 11, 1])
    return boxScene
  }

  // dark cinematic studio: balanced satin softboxes preventing blown-out chrome & crushed blacks
  addGradientDome(boxScene, 0x1a202c, 0x343f52, 0x5d6b80)
  addSoftbox(boxScene, 0xfff3e2, 3.1, [5.4, 5.6, 4.5], [5.8, 8.8, 1])
  addSoftbox(boxScene, 0xc2d8ff, 2.5, [-5.8, 3.4, -3.2], [4.8, 8.2, 1])
  addSoftbox(boxScene, 0xf4f8ff, 2.6, [0, 7.8, 1.4], [9.5, 4.8, 1])
  addSoftbox(boxScene, 0xffe2ba, 1.8, [1.8, -5.0, 4.2], [6.5, 4.0, 1])
  addSoftbox(boxScene, 0x51617a, 1.4, [-5.0, 1.5, 5.2], [7.2, 6.8, 1])
  return boxScene
}

/**
 * Generates a single procedural PMREM environment texture without external HDRI fetches.
 */
export function buildSingleStudioEnv(
  renderer: THREE.WebGLRenderer,
  mode: StudioEnvMode
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileCubemapShader()
  const rigScene = buildRigScene(mode)
  const target = pmrem.fromScene(rigScene, mode === 'dark' ? 0.036 : 0.04)
  disposeMiniScene(rigScene)
  pmrem.dispose()
  return target.texture
}
