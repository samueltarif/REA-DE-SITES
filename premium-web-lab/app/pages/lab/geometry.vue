<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import * as THREE from 'three'
import ControlSlider from '~/components/studio/ControlSlider.vue'
import HierarchyTreeNode from '~/components/studio/HierarchyTreeNode.vue'
import StudioTopBar from '~/components/studio/StudioTopBar.vue'
import StudioViewport from '~/components/studio/StudioViewport.client.vue'
import { useLabEngine } from '~/composables/useLabEngine'
import { disposeSubtree } from '~/three/core/resourceRegistry'
import type { StudioEngine } from '~/three/core/studioEngine'
import type {
  BoundsMm,
  CameraViewPreset,
  HierarchyNodeInfo,
  InspectionMode,
  MaterialPresetId,
  StudioPresetId
} from '~/three/core/types'
import {
  extractHierarchy,
  InspectionController,
  measureBoundsMm
} from '~/three/geometry/inspectionModes'
import {
  buildInstrumentCalibrationBody,
  type InstrumentBodyHandle
} from '~/three/geometry/instrumentTestBody'
import { importLocalGlbFile } from '~/three/loaders/glbImporter'
import {
  applyMaterialToRootMeshes,
  buildNamedPresetMaterial,
  describePrimaryMaterial
} from '~/three/materials/materialDebug'
import { MaterialFactory } from '~/three/materials/materialFactory'
import { cloneMaterialPreset, MATERIAL_PRESET_LIST } from '~/three/materials/materialPresets'

const {
  engine,
  telemetry,
  webglSupported,
  webglError,
  contextLost,
  qualityMode,
  activeStudio,
  mountCanvas,
  setQualityMode,
  setStudioPreset
} = useLabEngine('technical-neutral')

const modelLabel = ref('Corpo de Calibração G-01 (Não Comercial)')
const boundsMm = ref<BoundsMm>({ width: 0, height: 0, depth: 0 })
const hierarchy = ref<HierarchyNodeInfo[]>([])
const selectedNodeId = ref<string | null>(null)
const inspectionMode = ref<InspectionMode>('pbr')
const materialOverrideId = ref<'original' | MaterialPresetId>('original')
const pressureBar = ref(4.2)
const overlaySrc = ref<string | null>(null)
const overlayOpacity = ref(0.42)
const importError = ref<string | null>(null)
const isExternalGlb = ref(false)
const materialDebug = ref('Montagem Original')

const inspector = new InspectionController()
const externalOriginals = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>()
const ignoredDebugMeshes = new Set(['Dial_CalibrationFace', 'Window_OpticalGlass', '__BlueprintEdgeLine'])
let bodyHandle: InstrumentBodyHandle | null = null
let factory: MaterialFactory | null = null
let overrideMat: THREE.MeshPhysicalMaterial | null = null

function clearSubject(instance: StudioEngine): void {
  const root = instance.getSubjectRoot()
  inspector.dispose(root)
  while (root.children.length > 0) {
    const child = root.children[0]
    if (!child) break
    root.remove(child)
    disposeSubtree(child)
  }
  bodyHandle?.dispose()
  bodyHandle = null
}

function refreshMetrics(instance: StudioEngine): void {
  const root = instance.getSubjectRoot()
  boundsMm.value = measureBoundsMm(root)
  hierarchy.value = extractHierarchy(root)
  inspector.captureOriginals(root, true)
  inspector.applyMode(root, inspectionMode.value, selectedNodeId.value)
  materialDebug.value = describePrimaryMaterial(root, ignoredDebugMeshes)
}

function loadDefaultSpecimen(instance: StudioEngine): void {
  clearSubject(instance)
  if (!factory) factory = new MaterialFactory(instance.registry)
  bodyHandle = buildInstrumentCalibrationBody(factory, instance.lighting.getEnvironmentPair())
  bodyHandle.setIllustrativePressure(pressureBar.value)
  instance.getSubjectRoot().add(bodyHandle.group)
  isExternalGlb.value = false
  modelLabel.value = 'Corpo de Calibração G-01 (Não Comercial)'
  selectedNodeId.value = null
  materialOverrideId.value = 'original'
  refreshMetrics(instance)
  instance.focusSubject(true)
}

function handleReady(canvas: HTMLCanvasElement): void {
  mountCanvas(canvas, (instance) => {
    loadDefaultSpecimen(instance)
  })
}

async function onGlbSelected(event: Event): Promise<void> {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file || !engine.value) return
  importError.value = null
  try {
    const imported = await importLocalGlbFile(file)
    clearSubject(engine.value)
    externalOriginals.clear()
    imported.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) externalOriginals.set(obj, obj.material)
    })
    engine.value.getSubjectRoot().add(imported.group)
    isExternalGlb.value = true
    modelLabel.value = `${imported.fileName} (${imported.meshCount} malhas, ${imported.triangleCount} tris)`
    selectedNodeId.value = null
    refreshMetrics(engine.value)
    engine.value.focusSubject(true)
  } catch (err) {
    importError.value = err instanceof Error ? err.message : 'Falha ao importar arquivo GLB/GLTF.'
  }
}

function onDrawingSelected(event: Event): void {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (overlaySrc.value) URL.revokeObjectURL(overlaySrc.value)
  overlaySrc.value = URL.createObjectURL(file)
}

function setMode(mode: InspectionMode): void {
  inspectionMode.value = mode
  if (engine.value) {
    inspector.applyMode(engine.value.getSubjectRoot(), mode, selectedNodeId.value)
  }
}

function selectNode(id: string): void {
  selectedNodeId.value = selectedNodeId.value === id ? null : id
  if (engine.value && inspectionMode.value === 'pbr') {
    inspector.applyMode(engine.value.getSubjectRoot(), 'pbr', selectedNodeId.value)
  }
}

function applyMaterialOverride(choice: 'original' | MaterialPresetId): void {
  materialOverrideId.value = choice
  if (!engine.value || !factory) return
  const root = engine.value.getSubjectRoot()
  inspector.applyMode(root, 'pbr', null)
  if (choice === 'original') {
    if (isExternalGlb.value) applyMaterialToRootMeshes(root, externalOriginals)
    else bodyHandle?.applyOverrideMaterial(null)
  } else {
    overrideMat?.dispose()
    overrideMat = buildNamedPresetMaterial(factory, choice, engine.value.lighting.getEnvironmentPair())
    if (isExternalGlb.value) applyMaterialToRootMeshes(root, overrideMat)
    else bodyHandle?.applyOverrideMaterial(overrideMat)
  }
  inspector.captureOriginals(root, true)
  inspector.applyMode(root, inspectionMode.value, selectedNodeId.value)
  materialDebug.value = describePrimaryMaterial(root, ignoredDebugMeshes)
}

function updatePressure(val: number): void {
  pressureBar.value = val
  bodyHandle?.setIllustrativePressure(val)
}

function switchStudio(id: StudioPresetId): void {
  setStudioPreset(id)
  if (engine.value && materialOverrideId.value !== 'original' && overrideMat && factory) {
    factory.applySpec(overrideMat, cloneMaterialPreset(materialOverrideId.value), engine.value.lighting.getEnvironmentPair())
  }
}

function setCamera(preset: CameraViewPreset): void {
  engine.value?.setCameraPreset(preset)
}

onBeforeUnmount(() => {
  if (engine.value) inspector.dispose(engine.value.getSubjectRoot())
  bodyHandle?.dispose()
  overrideMat?.dispose()
  if (overlaySrc.value) URL.revokeObjectURL(overlaySrc.value)
})
</script>

<template>
  <div class="flex h-screen flex-col overflow-hidden bg-studio-bg text-studio-ink">
    <StudioTopBar
      :telemetry="telemetry"
      :quality-mode="qualityMode"
      @update:quality-mode="setQualityMode"
    />

    <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-[260px_1fr_300px]">
      <aside class="flex min-h-0 flex-col gap-3 overflow-y-auto border-b border-studio-border bg-studio-panel p-3 lg:border-b-0 lg:border-r">
        <div>
          <p class="font-mono text-[10px] uppercase tracking-[0.15em] text-studio-accent">
            Importação Local GLB / GLTF
          </p>
          <input
            type="file"
            accept=".glb,.gltf"
            data-testid="glb-file-input"
            class="mt-2 block w-full text-[11px] text-studio-muted file:mr-2 file:border file:border-studio-border file:bg-studio-bg file:px-2 file:py-1 file:font-mono file:text-[10px] file:text-studio-ink"
            @change="onGlbSelected"
          />
          <button
            v-if="isExternalGlb"
            type="button"
            class="mt-2 w-full border border-studio-border px-2 py-1 font-mono text-[10px] text-studio-muted hover:text-studio-ink"
            @click="engine && loadDefaultSpecimen(engine)"
          >
            Restaurar Corpo G-01
          </button>
          <p v-if="importError" class="mt-1 font-mono text-[10px] text-red-400">{{ importError }}</p>
        </div>

        <div class="border-t border-studio-border pt-3">
          <p class="font-mono text-[10px] uppercase tracking-[0.14em] text-studio-muted">
            Dimensões (Bounding Box)
          </p>
          <div data-testid="bounds-mm" class="mt-1.5 grid grid-cols-3 gap-1 font-mono text-[11px] tabular-nums">
            <div class="border border-studio-border bg-studio-bg p-1.5">
              <span class="block text-[9px] text-studio-muted">LARGURA</span>
              <span>{{ boundsMm.width }} mm</span>
            </div>
            <div class="border border-studio-border bg-studio-bg p-1.5">
              <span class="block text-[9px] text-studio-muted">ALTURA</span>
              <span>{{ boundsMm.height }} mm</span>
            </div>
            <div class="border border-studio-border bg-studio-bg p-1.5">
              <span class="block text-[9px] text-studio-muted">PROF.</span>
              <span>{{ boundsMm.depth }} mm</span>
            </div>
          </div>
        </div>

        <div class="flex-1 overflow-y-auto border-t border-studio-border pt-3">
          <p class="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-studio-muted">
            Hierarquia de Peças
          </p>
          <HierarchyTreeNode
            v-for="node in hierarchy"
            :key="node.id"
            :node="node"
            :selected-id="selectedNodeId"
            @select="selectNode"
          />
        </div>
      </aside>

      <div class="relative h-full min-h-[320px] w-full overflow-hidden bg-studio-bg">
        <ClientOnly>
          <StudioViewport
            :hud-label="`GEOMETRY LAB // ${modelLabel.toUpperCase()}`"
            :webgl-supported="webglSupported"
            :webgl-error="webglError"
            :context-lost="contextLost"
            :overlay-src="overlaySrc"
            :overlay-opacity="overlayOpacity"
            show-camera-bar
            @ready="handleReady"
            @camera-preset="setCamera"
          />
          <template #fallback>
            <div class="h-full w-full bg-studio-bg" />
          </template>
        </ClientOnly>
      </div>

      <aside class="flex flex-col gap-3.5 overflow-y-auto border-t border-studio-border bg-studio-panel p-4 lg:border-l lg:border-t-0">
        <div>
          <p class="font-mono text-[10px] uppercase tracking-[0.15em] text-studio-accent">
            Modo de Inspeção
          </p>
          <div class="mt-2 grid grid-cols-2 gap-1">
            <button
              v-for="mode in ([
                { id: 'pbr', label: 'PBR Real' },
                { id: 'wireframe', label: 'Wireframe' },
                { id: 'blueprint', label: 'Blueprint' },
                { id: 'normals', label: 'Normais' }
              ] as const)"
              :key="mode.id"
              type="button"
              :data-testid="`inspect-${mode.id}`"
              class="border px-2 py-1.5 font-mono text-[11px]"
              :class="inspectionMode === mode.id ? 'border-studio-accent bg-studio-hover text-studio-ink' : 'border-studio-border text-studio-muted'"
              @click="setMode(mode.id)"
            >
              {{ mode.label }}
            </button>
          </div>
        </div>

        <div class="border-t border-studio-border pt-3">
          <p class="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-studio-muted">
            Estúdio de Iluminação
          </p>
          <div class="grid grid-cols-3 gap-1">
            <button
              v-for="st in ([
                { id: 'industrial-light', label: 'Claro' },
                { id: 'industrial-dark', label: 'Escuro' },
                { id: 'technical-neutral', label: 'Neutro' }
              ] as const)"
              :key="st.id"
              type="button"
              class="border px-2 py-1 font-mono text-[10px]"
              :class="activeStudio === st.id ? 'border-studio-accent text-studio-ink' : 'border-studio-border text-studio-muted'"
              @click="switchStudio(st.id)"
            >
              {{ st.label }}
            </button>
          </div>
        </div>

        <div class="space-y-3 border-t border-studio-border pt-3">
          <label class="block text-[11px] text-studio-muted">
            Material Aplicado
            <select
              data-testid="geometry-material-select"
              :value="materialOverrideId"
              class="mt-1 w-full border border-studio-border bg-studio-bg px-2 py-1.5 font-mono text-[11px] text-studio-ink"
              @change="applyMaterialOverride(($event.target as HTMLSelectElement).value as 'original' | MaterialPresetId)"
            >
              <option value="original">Montagem Original</option>
              <option v-for="m in MATERIAL_PRESET_LIST" :key="m.id" :value="m.id">
                {{ m.label }}
              </option>
            </select>
          </label>
          <p data-testid="geometry-material-debug" class="font-mono text-[10px] text-studio-muted">
            {{ materialDebug }}
          </p>

          <ControlSlider
            v-if="!isExternalGlb"
            label="Ponteiro Ilustrativo"
            :model-value="pressureBar"
            :min="0"
            :max="10"
            :step="0.1"
            unit=" bar"
            @update:model-value="updatePressure"
          />
        </div>

        <div class="space-y-2.5 border-t border-studio-border pt-3">
          <p class="font-mono text-[10px] uppercase tracking-[0.14em] text-studio-muted">
            Desenho Técnico (Sobreposição 2D)
          </p>
          <input
            type="file"
            accept="image/png,image/svg+xml,image/webp"
            class="block w-full text-[11px] text-studio-muted file:mr-2 file:border file:border-studio-border file:bg-studio-bg file:px-2 file:py-1 file:font-mono file:text-[10px] file:text-studio-ink"
            @change="onDrawingSelected"
          />
          <ControlSlider
            v-if="overlaySrc"
            label="Opacidade do Desenho"
            :model-value="overlayOpacity"
            :min="0.05"
            :max="0.95"
            :step="0.05"
            @update:model-value="overlayOpacity = $event"
          />
        </div>
      </aside>
    </div>
  </div>
</template>
