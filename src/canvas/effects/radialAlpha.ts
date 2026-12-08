import * as THREE from 'three'

let tex: THREE.CanvasTexture | null = null

/** White centre fading to black: used as an alphaMap so floors dissolve into the background. */
export function radialAlpha() {
  if (tex) return tex
  const size = 256
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.35, '#fff')
  g.addColorStop(1, '#000')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  tex = new THREE.CanvasTexture(c)
  return tex
}
