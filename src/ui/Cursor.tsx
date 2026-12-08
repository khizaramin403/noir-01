import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { onCursor } from './cursorBus'

/**
 * Dot + ring cursor.
 * - The dot IS the pointer: placed exactly at the mouse position on every event, no smoothing.
 * - The ring follows with a very short, frame-rate-independent ease, so it settles the
 *   moment the mouse stops instead of gliding on past the target.
 */
const RING_FOLLOW = 30 // higher = tighter; 30 ≈ 95 % caught up within 100 ms at any frame rate

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const d = dot.current
    const r = ring.current
    const lbl = label.current
    if (!d || !r || !lbl) return
    document.documentElement.classList.add('has-cursor')

    const pos = { x: -100, y: -100 }
    const ringPos = { x: -100, y: -100 }
    let seen = false
    let domState: string | null = null
    let canvasLabel: string | null = null

    const render = () => {
      const state = domState ? 'link' : canvasLabel ? 'label' : 'default'
      r.dataset.state = state
      lbl.textContent = state === 'label' ? canvasLabel : ''
    }
    const place = (el: HTMLElement, x: number, y: number) => {
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }

    const move = (e: PointerEvent) => {
      pos.x = e.clientX
      pos.y = e.clientY
      if (!seen) {
        // First event after entering the window: snap into place, don't fly in from a corner.
        seen = true
        ringPos.x = pos.x
        ringPos.y = pos.y
        d.style.opacity = '1'
        r.style.opacity = '1'
      }
      place(d, pos.x, pos.y)
    }
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest?.('a, button, [data-cursor], input, select, label')
      domState = t ? 'link' : null
      render()
    }
    const leave = () => {
      seen = false
      d.style.opacity = '0'
      r.style.opacity = '0'
    }
    const tick = (_time: number, deltaMs: number) => {
      if (!seen) return
      const k = 1 - Math.exp((-Math.min(deltaMs, 64) / 1000) * RING_FOLLOW)
      ringPos.x += (pos.x - ringPos.x) * k
      ringPos.y += (pos.y - ringPos.y) * k
      // Kill the sub-pixel tail so the ring is perfectly still when the mouse is.
      if (Math.abs(pos.x - ringPos.x) < 0.2) ringPos.x = pos.x
      if (Math.abs(pos.y - ringPos.y) < 0.2) ringPos.y = pos.y
      place(r, ringPos.x, ringPos.y)
    }
    const off = onCursor((l) => {
      canvasLabel = l
      render()
    })
    // Press feedback without any springy overshoot.
    const down = () => gsap.to(r, { scale: 0.85, duration: 0.12, overwrite: true })
    const up = () => gsap.to(r, { scale: 1, duration: 0.2, ease: 'power2.out', overwrite: true })

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerover', over, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.documentElement.addEventListener('pointerleave', leave)
    gsap.ticker.add(tick)
    return () => {
      off()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.documentElement.removeEventListener('pointerleave', leave)
      gsap.ticker.remove(tick)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])

  return (
    <div aria-hidden="true" className="hidden [@media(pointer:fine)]:block">
      <div ref={ring} className="cursor-ring" style={{ opacity: 0 }}>
        <span ref={label} />
      </div>
      <div ref={dot} className="cursor-dot" style={{ opacity: 0 }} />
    </div>
  )
}
