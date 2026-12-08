import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { CARD_GAP, lookbookState } from '../lib/lookbookState'
import { COLORS, LOOK_IDS, LOOKS, MATERIALS, PART_ORDER, PARTS, priceOf, type LookId, type ProductConfig } from '../store/configurator'
import { setCursor } from '../ui/cursorBus'
import { TLink } from '../ui/TLink'
import { useFadeUp, useSplitReveal } from '../hooks/useReveal'

export default function Lookbook() {
  const [selected, setSelected] = useState<LookId | null>(null)
  const [center, setCenter] = useState(0)
  const nameRef = useRef<HTMLDivElement>(null)

  // Wheel, drag and keyboard drive a virtual scroll the WebGL carousel reads.
  useEffect(() => {
    const s = lookbookState
    s.modalOpen = !!selected
    s.onSelect = (id) => setSelected(id)
    setCursor('Drag')
    let startX = 0
    let startTarget = 0
    const wheel = (e: WheelEvent) => {
      if (selected) return
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      s.target += d * 0.0045
    }
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('[data-ui]')) return
      s.dragging = true
      s.moved = 0
      startX = e.clientX
      startTarget = s.target
    }
    const move = (e: PointerEvent) => {
      if (!s.dragging) return
      const dx = e.clientX - startX
      s.moved = Math.max(s.moved, Math.abs(dx))
      s.target = startTarget - dx * 0.012
    }
    const up = () => {
      if (!s.dragging) return
      s.dragging = false
      s.target = Math.round(s.target / CARD_GAP) * CARD_GAP // snap
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') s.target = (Math.round(s.target / CARD_GAP) + 1) * CARD_GAP
      if (e.key === 'ArrowLeft') s.target = (Math.round(s.target / CARD_GAP) - 1) * CARD_GAP
      if (e.key === 'Escape') setSelected(null)
      if (e.key === 'Enter') setSelected(LOOK_IDS[lookbookState.centerIndex])
    }
    let snapTimer = 0
    const wheelSnap = () => {
      window.clearTimeout(snapTimer)
      snapTimer = window.setTimeout(() => {
        if (!s.dragging) s.target = Math.round(s.target / CARD_GAP) * CARD_GAP
      }, 180)
    }
    window.addEventListener('wheel', wheel, { passive: true })
    window.addEventListener('wheel', wheelSnap, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', up)
    window.addEventListener('keydown', key)
    const poll = () => setCenter((c) => (c === s.centerIndex ? c : s.centerIndex))
    gsap.ticker.add(poll)
    return () => {
      s.onSelect = null
      s.modalOpen = false
      setCursor(null)
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('wheel', wheelSnap)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('keydown', key)
      gsap.ticker.remove(poll)
    }
  }, [selected])

  useEffect(() => {
    if (!nameRef.current) return
    gsap.fromTo(nameRef.current.children, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.8, ease: 'expo.out', stagger: 0.05 })
  }, [center])

  const id = LOOK_IDS[center]
  const heading = useSplitReveal<HTMLHeadingElement>({ on: 'load', delay: 0.2 })
  const hint = useFadeUp<HTMLParagraphElement>({ on: 'load', delay: 0.6 })

  return (
    <main className="page fixed inset-0 select-none">
      <div className="gutter pointer-events-none absolute inset-x-0 top-24 flex items-start justify-between">
        <h1 ref={heading} className="display text-[clamp(40px,6vw,96px)]">
          Look<span className="serif italic">book</span>
        </h1>
        <p ref={hint} className="eyebrow mt-3 hidden max-w-[220px] text-right sm:block">
          Each card is live, not a photo. Drag, scroll or use ← →
        </p>
      </div>

      <div className="gutter pointer-events-none absolute inset-x-0 bottom-8 flex items-end justify-between gap-6">
        <div ref={nameRef} className="overflow-hidden">
          <p className="eyebrow">
            {String(center + 1).padStart(2, '0')} / {String(LOOK_IDS.length).padStart(2, '0')}
          </p>
          <p className="display mt-2 text-[clamp(36px,5vw,72px)]">{LOOKS[id].label}</p>
          <p className="text-[14px] text-mute">{LOOKS[id].blurb}</p>
        </div>
        <button
          data-ui
          type="button"
          className="btn btn-ghost pointer-events-auto"
          onClick={() => setSelected(id)}
        >
          Look closer
        </button>
      </div>

      <Detail id={selected} onClose={() => setSelected(null)} />
    </main>
  )
}

function Detail({ id, onClose }: { id: LookId | null; onClose: () => void }) {
  const el = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState<LookId | null>(null)

  useEffect(() => {
    const node = el.current
    if (!node) return
    gsap.killTweensOf(node)
    if (id) {
      setShown(id)
      gsap.set(node, { display: 'flex' })
      gsap.fromTo(node, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 })
      gsap.fromTo(node.querySelector('[data-card]'), { xPercent: 12, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.9, ease: 'expo.out' })
    } else {
      gsap.to(node, { autoAlpha: 0, duration: 0.35, onComplete: () => void gsap.set(node, { display: 'none' }) })
    }
  }, [id])

  const look = shown ? LOOKS[shown] : null
  return (
    <div
      ref={el}
      data-ui
      role="dialog"
      aria-modal="true"
      aria-label={look ? `${look.label} colourway` : 'Colourway'}
      className="fixed inset-0 z-40 hidden items-stretch justify-end bg-ink/40 p-3 backdrop-blur-[2px] md:p-6"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {look && shown && (
        <div data-card className="glass flex w-full max-w-[440px] flex-col overflow-y-auto rounded-3xl p-7">
          <div className="flex items-start justify-between">
            <p className="eyebrow">Colourway</p>
            <button type="button" onClick={onClose} className="btn btn-ghost h-9 px-4 text-[12px]">
              Close
            </button>
          </div>
          <h2 className="display mt-6 text-[56px]">{look.label}</h2>
          <p className="lead mt-2">{look.blurb}</p>
          <dl className="mt-8 text-[14px]">
            {PART_ORDER.map((p) => {
              const c = (look.config as ProductConfig)[p]
              return (
                <div key={p} className="flex items-center justify-between gap-4 border-t border-line py-3">
                  <dt className="text-mute">{PARTS[p].label}</dt>
                  <dd className="flex items-center gap-2 text-right">
                    <span>
                      {COLORS[c.color].label} {MATERIALS[c.material].label.toLowerCase()}
                    </span>
                    <span className="h-3 w-3 rounded-full ring-1 ring-white/20" style={{ background: COLORS[c.color].hex }} />
                  </dd>
                </div>
              )
            })}
          </dl>
          <div className="mt-auto flex flex-col gap-2 pt-8">
            <TLink to={`/studio?look=${shown}`} className="btn btn-primary justify-between">
              <span>Start from this look</span>
              <span className="tabular-nums">${priceOf(look.config as ProductConfig)}</span>
            </TLink>
            <TLink to="/preorder" className="btn btn-ghost justify-center">
              Pre-order
            </TLink>
          </div>
        </div>
      )}
    </div>
  )
}
