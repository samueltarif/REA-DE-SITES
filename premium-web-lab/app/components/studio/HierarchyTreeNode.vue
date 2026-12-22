<script setup lang="ts">
import type { HierarchyNodeInfo } from '~/three/core/types'

defineProps<{
  node: HierarchyNodeInfo
  selectedId: string | null
  depth?: number
}>()

const emit = defineEmits<{
  select: [id: string]
}>()
</script>

<template>
  <div>
    <button
      type="button"
      class="flex w-full items-center justify-between border-l py-1 pr-2 text-left font-mono text-[11px] transition-colors"
      :style="{ paddingLeft: `${8 + (depth ?? 0) * 12}px` }"
      :class="
        selectedId === node.id
          ? 'border-studio-accent bg-studio-hover text-studio-ink'
          : 'border-studio-border text-studio-muted hover:bg-studio-hover/60 hover:text-studio-ink'
      "
      @click="emit('select', node.id)"
    >
      <span class="truncate">{{ node.name }}</span>
      <span class="ml-2 shrink-0 text-[10px] tabular-nums text-studio-muted">
        {{ node.meshCount }}m
      </span>
    </button>

    <HierarchyTreeNode
      v-for="child in node.children"
      :key="child.id"
      :node="child"
      :selected-id="selectedId"
      :depth="(depth ?? 0) + 1"
      @select="emit('select', $event)"
    />
  </div>
</template>
