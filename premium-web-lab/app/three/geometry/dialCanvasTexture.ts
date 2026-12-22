import * as THREE from 'three'

function drawSlottedScrew(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.fillStyle = '#adb4bf'
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#474e59'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x - r * 0.68, y - r * 0.28)
  ctx.lineTo(x + r * 0.68, y + r * 0.28)
  ctx.stroke()
}

/**
 * Renders a crisp high-resolution technical calibration dial CanvasTexture
 * in matte archival paper (#e4e2da) to avoid HDR bloom blowout.
 */
export function createCalibrationDialTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null

  const size = 1024
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const cx = size / 2
  const cy = size / 2
  const radius = size * 0.45

  ctx.fillStyle = '#e4e2da'
  ctx.fillRect(0, 0, size, size)

  ctx.strokeStyle = '#181c24'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.arc(cx, cy, radius * 0.92, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = '#5c6472'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(cx, cy, radius * 0.64, 0, Math.PI * 2)
  ctx.stroke()

  const startAngle = Math.PI * 0.75
  const sweep = Math.PI * 1.5
  const majorCount = 10
  const subDivisions = 5
  const totalTicks = majorCount * subDivisions

  for (let i = 0; i <= totalTicks; i++) {
    const frac = i / totalTicks
    const angle = startAngle + frac * sweep
    const isMajor = i % subDivisions === 0
    const rOuter = radius * 0.87
    const rInner = radius * (isMajor ? 0.755 : 0.815)

    ctx.strokeStyle = isMajor ? '#0e1117' : '#3d4552'
    ctx.lineWidth = isMajor ? 6 : 2.8
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner)
    ctx.lineTo(cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter)
    ctx.stroke()

    if (isMajor) {
      const value = i / subDivisions
      const rText = radius * 0.64
      ctx.fillStyle = '#0e1117'
      ctx.font = '700 46px monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(value), cx + Math.cos(angle) * rText, cy + Math.sin(angle) * rText)
    }
  }

  ctx.strokeStyle = '#b63b2e'
  ctx.lineWidth = 10
  ctx.beginPath()
  ctx.arc(cx, cy, radius * 0.9, startAngle + sweep * 0.8, startAngle + sweep)
  ctx.stroke()

  drawSlottedScrew(ctx, cx - radius * 0.14, cy + radius * 0.16, 12)
  drawSlottedScrew(ctx, cx + radius * 0.14, cy + radius * 0.16, 12)

  ctx.fillStyle = '#151922'
  ctx.font = '700 32px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('bar • ILUSTRATIVO', cx, cy - radius * 0.25)

  ctx.fillStyle = '#434b59'
  ctx.font = '600 22px monospace'
  ctx.fillText('CORPO G-01 • NÃO COMERCIAL', cx, cy + radius * 0.34)
  ctx.fillText('ESCALA PROCEDURAL 0-10', cx, cy + radius * 0.43)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}
