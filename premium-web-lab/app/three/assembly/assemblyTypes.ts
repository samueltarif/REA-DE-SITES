import type * as THREE from 'three'

export interface AssemblyPartSpec {
  id: string
  label: string
  materialNote: string
  role: string
  explodeOffset: [number, number, number]
  stageWindow: [number, number]
  actuationAxis?: 'y'
  actuationMaxRad?: number
}

export interface AssemblyPartInfo extends AssemblyPartSpec {
  bound: boolean
}

export type AssemblyPlayMode = 'paused' | 'forward' | 'reverse'

export interface AssemblySnapshot {
  explodeProgress: number
  openRatio: number
  cutawayRatio: number
  playMode: AssemblyPlayMode
  selectedPartId: string | null
}
