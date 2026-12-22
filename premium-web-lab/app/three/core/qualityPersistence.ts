import type { QualityMode } from './types'

export const QUALITY_STORAGE_KEY = 'obsidian-studio:quality-mode:v1'

const VALID_MODES = new Set<QualityMode>(['auto', 'economic', 'high', 'ultra'])

/**
 * Type guard validating persisted or DOM-supplied quality mode strings.
 */
export function isValidQualityMode(value: unknown): value is QualityMode {
  return typeof value === 'string' && VALID_MODES.has(value as QualityMode)
}

/**
 * Loads user quality mode from localStorage safely (returns 'auto' on SSR or invalid values).
 */
export function loadPersistedQualityMode(): QualityMode {
  if (typeof localStorage === 'undefined') return 'auto'
  try {
    const raw = localStorage.getItem(QUALITY_STORAGE_KEY)
    return isValidQualityMode(raw) ? raw : 'auto'
  } catch {
    return 'auto'
  }
}

/**
 * Persists explicit user quality selection across route changes and reloads.
 */
export function savePersistedQualityMode(mode: QualityMode): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(QUALITY_STORAGE_KEY, mode)
  } catch {
    // Ignore storage quota or private-mode restrictions safely
  }
}
