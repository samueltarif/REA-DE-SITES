export interface WebGLProbeResult {
  supported: boolean
  webgl2: boolean
  reason?: string
}

/**
 * Probes browser WebGL2/WebGL availability before instantiating Three.js
 * so unsupported environments render a clean accessible fallback.
 */
export function detectWebGLSupport(): WebGLProbeResult {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, webgl2: false, reason: 'SSR sem contexto DOM' }
  }

  try {
    const canvas = document.createElement('canvas')
    const gl2 = canvas.getContext('webgl2', {
      powerPreference: 'high-performance',
      antialias: true
    })
    if (gl2) {
      return { supported: true, webgl2: true }
    }

    const gl1 = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (gl1) {
      return {
        supported: true,
        webgl2: false,
        reason: 'WebGL2 indisponível; usando WebGL1 reduzido'
      }
    }

    return {
      supported: false,
      webgl2: false,
      reason: 'Contexto WebGL2/WebGL desativado ou indisponível neste dispositivo.'
    }
  } catch (err) {
    return {
      supported: false,
      webgl2: false,
      reason: err instanceof Error ? err.message : 'Falha ao inicializar contexto gráfico.'
    }
  }
}
