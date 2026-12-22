<script setup lang="ts">
import type { AssemblyPartInfo, AssemblyPlayMode } from '~/three/assembly/assemblyTypes'

defineProps<{
  explodeProgress: number
  openRatio: number
  cutawayRatio: number
  playMode: AssemblyPlayMode
  waterEnabled: boolean
  gasEnabled: boolean
  vaporEnabled: boolean
  gasDensity: number
  parts: AssemblyPartInfo[]
  selectedPartId: string | null
  scrollSyncEnabled: boolean
}>()

const emit = defineEmits<{
  'update:explode': [v: number]
  'update:openRatio': [v: number]
  'update:cutaway': [v: number]
  'update:gasDensity': [v: number]
  play: [mode: AssemblyPlayMode]
  toggleWater: []
  toggleGas: []
  toggleVapor: []
  toggleScrollSync: []
  selectPart: [id: string | null]
}>()
</script>

<template>
  <div class="space-y-3 border border-[#2a2f3d] bg-[#0c0f16]/92 p-3.5 text-xs backdrop-blur-md">
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#222633] pb-2.5">
      <div class="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          data-testid="exp-play-explode"
          class="border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors"
          :class="playMode === 'forward' ? 'border-[#d6b685] bg-[#d6b685]/15 text-[#f4e6cf]' : 'border-[#2c3242] text-[#a7afbe] hover:text-white'"
          @click="emit('play', playMode === 'forward' ? 'paused' : 'forward')"
        >
          {{ playMode === 'forward' ? 'Pausar' : 'Desmontar' }}
        </button>
        <button
          type="button"
          data-testid="exp-play-assemble"
          class="border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors"
          :class="playMode === 'reverse' ? 'border-[#d6b685] bg-[#d6b685]/15 text-[#f4e6cf]' : 'border-[#2c3242] text-[#a7afbe] hover:text-white'"
          @click="emit('play', playMode === 'reverse' ? 'paused' : 'reverse')"
        >
          Montar
        </button>
        <button
          type="button"
          data-testid="exp-toggle-cutaway"
          class="border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors"
          :class="cutawayRatio > 0.5 ? 'border-[#d6b685] bg-[#d6b685]/15 text-[#f4e6cf]' : 'border-[#2c3242] text-[#a7afbe] hover:text-white'"
          @click="emit('update:cutaway', cutawayRatio > 0.5 ? 0 : 1)"
        >
          Corte Interno
        </button>
      </div>

      <button
        type="button"
        data-testid="exp-toggle-scroll"
        class="border px-2 py-1 font-mono text-[10px]"
        :class="scrollSyncEnabled ? 'border-[#d6b685] text-[#d6b685]' : 'border-[#2c3242] text-[#98a0b0]'"
        @click="emit('toggleScrollSync')"
      >
        {{ scrollSyncEnabled ? 'Scroll Guiado: ON' : 'Controle Livre' }}
      </button>
    </div>

    <div class="grid gap-3 sm:grid-cols-3">
      <label class="block space-y-1 font-mono text-[10px] text-[#a7afbe]">
        <span class="flex justify-between">
          <span>EXPLOSÃO</span>
          <strong class="text-white">{{ Math.round(explodeProgress * 100) }}%</strong>
        </span>
        <input
          data-testid="exp-slider-explode"
          type="range"
          min="0"
          max="1"
          step="0.01"
          :value="explodeProgress"
          class="w-full accent-[#d6b685]"
          @input="emit('update:explode', Number(($event.target as HTMLInputElement).value))"
        />
      </label>

      <label class="block space-y-1 font-mono text-[10px] text-[#a7afbe]">
        <span class="flex justify-between">
          <span>ABERTURA VÁLVULA</span>
          <strong class="text-white">{{ Math.round(openRatio * 100) }}%</strong>
        </span>
        <input
          data-testid="exp-slider-open"
          type="range"
          min="0"
          max="1"
          step="0.01"
          :value="openRatio"
          class="w-full accent-[#d6b685]"
          @input="emit('update:openRatio', Number(($event.target as HTMLInputElement).value))"
        />
      </label>

      <label class="block space-y-1 font-mono text-[10px] text-[#a7afbe]">
        <span class="flex justify-between">
          <span>DENSIDADE GÁS</span>
          <strong class="text-white">{{ Math.round(gasDensity * 100) }}%</strong>
        </span>
        <input
          data-testid="exp-slider-gas-density"
          type="range"
          min="0.1"
          max="1"
          step="0.05"
          :value="gasDensity"
          class="w-full accent-[#6bd8b5]"
          @input="emit('update:gasDensity', Number(($event.target as HTMLInputElement).value))"
        />
      </label>
    </div>

    <div class="flex flex-wrap items-center gap-1.5 border-t border-[#222633] pt-2.5">
      <span class="mr-1 font-mono text-[10px] text-[#8c94a5]">VFX:</span>
      <button
        type="button"
        data-testid="vfx-toggle-water"
        class="border px-2.5 py-1 font-mono text-[10px] transition-colors"
        :class="waterEnabled ? 'border-[#58b8e8] bg-[#58b8e8]/15 text-[#c8f0ff]' : 'border-[#2c3242] text-[#a7afbe]'"
        @click="emit('toggleWater')"
      >
        Água (Shader)
      </button>
      <button
        type="button"
        data-testid="vfx-toggle-gas"
        class="border px-2.5 py-1 font-mono text-[10px] transition-colors"
        :class="gasEnabled ? 'border-[#6bd8b5] bg-[#6bd8b5]/15 text-[#d4fff0]' : 'border-[#2c3242] text-[#a7afbe]'"
        @click="emit('toggleGas')"
      >
        Gás (Ilustrativo)
      </button>
      <button
        type="button"
        data-testid="vfx-toggle-vapor"
        class="border px-2.5 py-1 font-mono text-[10px] transition-colors"
        :class="vaporEnabled ? 'border-[#b9c6da] bg-[#b9c6da]/15 text-white' : 'border-[#2c3242] text-[#a7afbe]'"
        @click="emit('toggleVapor')"
      >
        Vapor / Névoa
      </button>
    </div>

    <div class="flex flex-wrap gap-1 border-t border-[#222633] pt-2">
      <button
        v-for="part in parts"
        :key="part.id"
        type="button"
        :data-testid="`part-chip-${part.id}`"
        class="border px-2 py-0.5 font-mono text-[10px] transition-colors"
        :class="selectedPartId === part.id ? 'border-[#d6b685] bg-[#d6b685]/20 text-[#f4e6cf]' : 'border-[#252a38] text-[#8d95a6] hover:text-white'"
        @click="emit('selectPart', selectedPartId === part.id ? null : part.id)"
      >
        {{ part.label }}
      </button>
    </div>
  </div>
</template>
