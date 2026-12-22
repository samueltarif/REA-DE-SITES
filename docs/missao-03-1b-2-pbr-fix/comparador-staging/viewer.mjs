import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'

const URLS = {
  'valve-demo': {
    before: '/assets/backups/library-glb/valve-demo.glb',
    after: '/assets/staging/valve-demo/valve-demo.glb',
  },
  'flange-demo': {
    before: '/assets/backups/library-glb/flange-demo.glb',
    after: '/assets/staging/flange-demo/flange-demo.glb',
  },
  'valve-demo-blender-ref': {
    before: '/assets/backups/library-glb/valve-demo-blender-ref.glb',
    after: '/assets/staging/valve-demo-blender-ref/valve-demo-blender-ref.glb',
  },
}

const host = document.getElementById('canvas-host')
const hud = document.getElementById('hud')
const modelSelect = document.getElementById('modelSelect')
const variantSelect = document.getElementById('variantSelect')

const params = new URLSearchParams(location.search)
if (params.get('model') && URLS[params.get('model')]) modelSelect.value = params.get('model')
if (params.get('variant') && ['before', 'after'].includes(params.get('variant'))) variantSelect.value = params.get('variant')

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.0
renderer.outputColorSpace = THREE.SRGBColorSpace
host.appendChild(renderer.domElement)

const scene = new THREE.Scene()
scene.background = new THREE.Color('#0a0d13')
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.01, 50)
const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true

const keyLight = new THREE.DirectionalLight('#fff6eb', 1.8)
keyLight.position.set(1.4, 2.0, 1.3)
const rimLight = new THREE.DirectionalLight('#cde4ff', 1.6)
rimLight.position.set(-1.3, 1.2, -1.3)
scene.add(keyLight, rimLight, new THREE.AmbientLight('#b8c4d8', 0.25))

const gl = renderer.getContext()
const dbg = gl.getExtension('WEBGL_debug_renderer_info')
const gpuRenderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)

const pmrem = new THREE.PMREMGenerator(renderer)
let envTex = null
let activeGroup = null
let loadSeq = 0

function disposeObject(obj) {
  obj.traverse((child) => {
    if (!child.isMesh) return
    child.geometry?.dispose()
    const mats = Array.isArray(child.material) ? child.material : [child.material]
    for (const m of mats) {
      if (!m) continue
      for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) m[k]?.dispose?.()
      m.dispose()
    }
  })
}

async function ensureEnv() {
  if (envTex) return envTex
  const hdr = await new HDRLoader().loadAsync('/hdri/studio_small_09_2k.hdr')
  envTex = pmrem.fromEquirectangular(hdr).texture
  hdr.dispose()
  scene.environment = envTex
  return envTex
}

async function loadCurrent() {
  const token = ++loadSeq
  window.__STAGING_VIEWER_READY = false
  if (activeGroup) { scene.remove(activeGroup); disposeObject(activeGroup); activeGroup = null }

  const model = modelSelect.value
  const variant = variantSelect.value
  hud.textContent = `Carregando ${model} (${variant})...`
  await ensureEnv()
  const t0 = performance.now()
  const gltf = await new GLTFLoader().loadAsync(URLS[model][variant])
  if (token !== loadSeq) return disposeObject(gltf.scene)

  activeGroup = gltf.scene
  scene.add(activeGroup)
  const box = new THREE.Box3().setFromObject(activeGroup)
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const radius = Math.max(0.05, size.length() * 0.5)
  controls.target.copy(center)
  camera.position.copy(center).add(new THREE.Vector3(radius * 1.9, radius * 1.15, radius * 2.05))
  controls.update()
  renderer.render(scene, camera)

  const metrics = {
    model, variant,
    loadMs: Math.round(performance.now() - t0),
    triangles: renderer.info.render.triangles,
    drawCalls: renderer.info.render.calls,
    gpuRenderer,
    isSwiftShader: /SwiftShader/i.test(gpuRenderer),
  }
  hud.textContent = `Modelo: ${model} | Versão: ${variant}\nTris: ${metrics.triangles} | Draws: ${metrics.drawCalls} | Carga: ${metrics.loadMs} ms\nRenderer: ${gpuRenderer}`
  window.__STAGING_METRICS = metrics
  window.__STAGING_VIEWER_READY = true
}

modelSelect.addEventListener('change', loadCurrent)
variantSelect.addEventListener('change', loadCurrent)
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})
function tick() { requestAnimationFrame(tick); controls.update(); renderer.render(scene, camera) }
tick()
loadCurrent().catch((e) => { hud.textContent = `ERRO: ${e.message}` })
