import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'

const MODELS = {
  exp1: { label: 'Exp 1: Camera_01 (CC0)', url: '/lib/modelos/experimentais/exp1-camera-01.glb', hdr: '/lib/iluminacao/hdri/studio_small_09_2k.hdr', rotRad: 0.61 },
  exp2: { label: 'Exp 2: Generant 4GDR-500B', url: '/lib/modelos/experimentais/exp2-generant-4gdr500b.glb', hdr: '/lib/iluminacao/hdri/studio_small_08_2k.hdr', rotRad: 0.84 },
  exp3: { label: 'Exp 3: Válvula V-08 Upgrade', url: '/lib/modelos/experimentais/exp3-valve-upgraded.glb', hdr: '/lib/iluminacao/hdri/studio_small_09_2k.hdr', rotRad: 0.70 },
}

const params = new URLSearchParams(window.location.search)
let activeModel = MODELS[params.get('model')] ? params.get('model') : 'exp1'
let activeMode = ['raw', 'lit', 'optimized'].includes(params.get('mode')) ? params.get('mode') : 'optimized'

const viewport = document.getElementById('viewport')
const hud = document.getElementById('hud')
const modelSel = document.getElementById('model-select')
const modeSel = document.getElementById('mode-select')
modelSel.value = activeModel
modeSel.value = activeMode

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
renderer.setSize(viewport.clientWidth, viewport.clientHeight)
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
viewport.appendChild(renderer.domElement)

const gl = renderer.getContext()
const dbgInfo = gl.getExtension('WEBGL_debug_renderer_info')
const gpuRenderer = dbgInfo ? gl.getParameter(dbgInfo.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(36, viewport.clientWidth / viewport.clientHeight, 0.005, 50)
const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true

const pmrem = new THREE.PMREMGenerator(renderer)
pmrem.compileEquirectangularShader()
const gltfLoader = new GLTFLoader()
const hdrLoader = new HDRLoader()

let currentGroup = null
let currentEnv = null
let activeLights = []

function clearSceneObjects() {
  if (currentGroup) {
    scene.remove(currentGroup)
    currentGroup.traverse((o) => {
      if (o.isMesh) {
        o.geometry?.dispose()
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        mats.forEach((m) => m?.dispose())
      }
    })
    currentGroup = null
  }
  activeLights.forEach((l) => scene.remove(l))
  activeLights = []
  if (currentEnv) {
    currentEnv.dispose()
    currentEnv = null
  }
  scene.environment = null
}

function addLight(l) {
  scene.add(l)
  activeLights.push(l)
  return l
}

async function loadState(modelKey, modeKey) {
  window.__COMPARE_READY = false
  clearSceneObjects()
  const cfg = MODELS[modelKey]
  const t0 = performance.now()

  scene.background = new THREE.Color(modeKey === 'raw' ? '#202228' : '#0b0e14')
  if (modeKey === 'raw') {
    renderer.toneMapping = THREE.NoToneMapping
    renderer.toneMappingExposure = 1.0
    addLight(new THREE.AmbientLight('#ffffff', 0.65))
    const dl = addLight(new THREE.DirectionalLight('#ffffff', 1.5))
    dl.position.set(1.5, 2.0, 1.5)
  } else {
    renderer.toneMapping = modeKey === 'optimized' ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = modeKey === 'optimized' ? 1.08 : 1.0
    const hdrTex = await hdrLoader.loadAsync(cfg.hdr)
    currentEnv = pmrem.fromEquirectangular(hdrTex).texture
    hdrTex.dispose()
    scene.environment = currentEnv
    scene.environmentIntensity = modeKey === 'optimized' ? 0.92 : 1.0
    if (scene.environmentRotation) scene.environmentRotation.y = cfg.rotRad

    const key = addLight(new THREE.DirectionalLight('#fff6ea', 2.2))
    key.position.set(1.8, 2.1, 1.7)
    key.castShadow = true
    key.shadow.mapSize.set(2048, 2048)
    const rim = addLight(new THREE.DirectionalLight('#d4e5ff', 1.6))
    rim.position.set(-1.6, 1.2, -1.5)
  }

  const gltf = await gltfLoader.loadAsync(cfg.url)
  currentGroup = gltf.scene
  let tris = 0
  currentGroup.traverse((o) => {
    if (!o.isMesh) return
    o.castShadow = true
    o.receiveShadow = true
    tris += o.geometry.index ? Math.floor(o.geometry.index.count / 3) : Math.floor(o.geometry.attributes.position.count / 3)
    const mats = Array.isArray(o.material) ? o.material : [o.material]
    for (const m of mats) {
      if (!m) continue
      if (modeKey === 'optimized') {
        m.envMapIntensity = m.metalness > 0.5 ? 1.05 : 0.65
        if ('anisotropy' in m && m.metalness > 0.5) m.anisotropy = Math.max(m.anisotropy || 0, 0.35)
        for (const mapKey of ['map', 'roughnessMap', 'metalnessMap', 'normalMap']) {
          if (m[mapKey]) m[mapKey].anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
        }
      }
      m.needsUpdate = true
    }
  })

  const box = new THREE.Box3().setFromObject(currentGroup)
  const center = new THREE.Vector3()
  const size = new THREE.Vector3()
  box.getCenter(center)
  box.getSize(size)
  currentGroup.position.sub(center)
  scene.add(currentGroup)

  const radius = Math.max(0.05, size.length() * 0.5)
  const dist = (radius / Math.sin(THREE.MathUtils.degToRad(18))) * 1.15
  camera.position.set(dist * 0.65, dist * 0.34, dist * 0.85)
  controls.target.set(0, 0, 0)
  controls.update()
  renderer.render(scene, camera)

  const loadMs = Math.round(performance.now() - t0)
  const metrics = {
    model: modelKey,
    mode: modeKey,
    label: cfg.label,
    loadMs,
    triangles: tris,
    drawCalls: renderer.info.render.calls,
    gpuRenderer,
    isSwiftShader: String(gpuRenderer).toLowerCase().includes('swiftshader'),
  }
  hud.innerText = `${cfg.label} | Modo: ${modeKey.toUpperCase()}\nTris: ${tris.toLocaleString('pt-BR')} · Draws: ${metrics.drawCalls} · Load: ${loadMs} ms\nRenderer: ${gpuRenderer}`
  window.__COMPARE_METRICS = metrics
  window.__COMPARE_READY = true
}

function animate() {
  requestAnimationFrame(animate)
  controls.update()
  renderer.render(scene, camera)
}

modelSel.addEventListener('change', () => { activeModel = modelSel.value; loadState(activeModel, activeMode) })
modeSel.addEventListener('change', () => { activeMode = modeSel.value; loadState(activeModel, activeMode) })
window.addEventListener('resize', () => {
  camera.aspect = viewport.clientWidth / viewport.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(viewport.clientWidth, viewport.clientHeight)
})

loadState(activeModel, activeMode).then(() => animate())
