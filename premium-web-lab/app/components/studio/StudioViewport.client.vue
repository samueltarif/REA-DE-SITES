<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { CameraViewPreset } from '~/three/core/types'

const props = withDefaults(
  defineProps<{
    hudLabel?: string
    webglSupported?: boolean
    webglError?: string | null
    contextLost?: boolean
    showCameraBar?: boolean
    overlaySrc?: string | null
    overlayOpacity?: number
  }>(),
  {
    hudLabel: 'VIEWPORT 3D // WEBGL2',
    webglSupported: true,
    webglError: null,
    contextLost: false,
    showCameraBar: false,
    overlaySrc: null,
    overlayOpacity: 0.45
  }
)

const emit = defineEmits<{
  ready: [canvas: HTMLCanvasElement]
  cameraPreset: [preset: CameraViewPreset]
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)

const cameraButtons: Array<{ id: CameraViewPreset; label: string }> = [
  { id: 'iso', label: 'Iso' },
  { id: 'front', label: 'Frente' },
  { id: 'side', label: 'Lateral' },
  { id: 'top', label: 'Topo' },
  { id: 'macro', label: 'Macro' }
]

onMounted(() => {
  if (canvasRef.value) {
    emit('ready', canvasRef.value)
  }
})
</script>

<template>
  <div class="relative h-full w-full overflow-hidden bg-studio-bg">
    <canvas
      v-if="props.webglSupported"
      ref="canvasRef"
      data-testid="studio-canvas"
      class="block h-full w-full touch-none outline-none"
      aria-label="Viewport interativo 3D"
    />

    <div
      v-else
      data-testid="webgl-fallback"
      role="alert"
      class="flex h-full w-full flex-col items-center justify-center border border-studio-border bg-studio-panel p-8 text-center"
    >
      <p class="font-mono text-xs uppercase tracking-[0.16em] text-studio-accent">
        Fallback Acessível — WebGL Indisponível
      </p>
      <h2 class="mt-2 text-lg font-medium text-studio-ink">
        Renderização WebGL2 não suportada neste ambiente
      </h2>
      <p class="mt-2 max-w-md text-sm text-studio-muted">
        {{ props.webglError || 'Ative a aceleração por hardware ou utilize navegador compatível com WebGL2.' }}
      </p>
    </div>

    <img
      v-if="props.overlaySrc"
      :src="props.overlaySrc"
      alt="Sobreposição de desenho técnico"
      class="pointer-events-none absolute inset-0 m-auto max-h-[84%] max-w-[84%] object-contain"
      :style="{ opacity: props.overlayOpacity }"
    />

    <div
      v-if="props.contextLost"
      data-testid="context-lost-banner"
      role="status"
      class="absolute inset-x-4 top-14 border border-studio-accent bg-studio-panel/95 px-4 py-2 text-xs text-studio-ink"
    >
      Contexto WebGL perdido temporariamente. Aguardando restauração da GPU...
    </div>

    <div
      class="pointer-events-none absolute left-3 top-3 border border-studio-border bg-studio-panel/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-studio-muted"
    >
      {{ props.hudLabel }}
    </div>

    <div
      v-if="props.showCameraBar && props.webglSupported"
      class="absolute bottom-3 left-3 flex flex-wrap gap-1 border border-studio-border bg-studio-panel/90 p-1"
    >
      <button
        v-for="cam in cameraButtons"
        :key="cam.id"
        type="button"
        :data-testid="`cam-${cam.id}`"
        class="border border-transparent px-2.5 py-1 font-mono text-[11px] text-studio-muted transition-colors hover:border-studio-border hover:bg-studio-hover hover:text-studio-ink"
        @click="emit('cameraPreset', cam.id)"
      >
        {{ cam.label }}
      </button>
    </div>
  </div>
</template>
