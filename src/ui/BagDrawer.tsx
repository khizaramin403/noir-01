import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { FREE_SHIPPING } from '../lib/constants'
import { accessoryById } from '../lib/products'
import { useApp } from '../store/app'
import { cartCount, cartTotal, useCart } from '../store/cart'
import { TLink } from './TLink'
import { BagIcon, lockScroll } from './Nav'
import { audio } from '../lib/audio'

/** Slide-over bag. State lives in localStorage on this device only. */
export function BagDrawer() {
  const open = useApp((s) => s.bagOpen)
  const setOpen = useApp((s) => s.setBagOpen)
  const lines = useCart((s) => s.lines)
  const setQty = useCart((s) => s.setQty)
  const remove = useCart((s) => s.remove)
  const root = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  const total = cartTotal(lines)
  const count = cartCount(lines)
  const toFree = Math.max(0, FREE_SHIPPING - total)

  useEffect(() => {
    const r = root.current
    const p = panel.current
    if (!r || !p) return
    // Cancel whatever is mid-flight so a late "close" can never hide a freshly opened drawer.
    gsap.killTweensOf([r, r.firstElementChild, p])
    lockScroll(open)
    if (open) {
      gsap.set(r, { display: 'block' })
      gsap.fromTo(r.firstElementChild, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 })
      gsap.fromTo(p, { xPercent: 100 }, { xPercent: 0, duration: 0.8, ease: 'expo.out' })
      p.focus()
    } else {
      gsap.to(r.firstElementChild, { autoAlpha: 0, duration: 0.3 })
      gsap.to(p, { xPercent: 100, duration: 0.5, ease: 'expo.in', onComplete: () => void gsap.set(r, { display: 'none' }) })
    }
  }, [open])

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [setOpen])

  return (
    <div ref={root} className="fixed inset-0 z-[60] hidden">
      <div className="absolute inset-0 bg-ink/60 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
      <aside
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        data-lenis-prevent
        className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col border-l border-line bg-ink-2 outline-none"
      >
        <div className="flex items-center justify-between px-6 pb-4 pt-6">
          <p className="display text-[28px]">
            Your <span className="serif italic">bag</span>
            <span className="ml-2 align-middle text-[14px] text-mute">{count}</span>
          </p>
          <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost h-9 px-4 text-[12px]">
            Close
          </button>
        </div>

        <div className="px-6">
          <div className="h-1 overflow-hidden rounded-full bg-paper/10">
            <div className="h-full rounded-full bg-accent transition-[width] duration-700" style={{ width: `${Math.min(100, (total / FREE_SHIPPING) * 100)}%` }} />
          </div>
          <p className="mt-2 text-[12px] text-mute">
            {toFree > 0 ? `$${toFree} away from free shipping` : 'Shipping is on us'}
          </p>
        </div>

        <ul className="no-scrollbar mt-4 flex-1 overflow-y-auto px-6">
          {lines.length === 0 && (
            <li className="flex flex-col items-center gap-4 py-16 text-center">
              <BagIcon className="h-8 w-8 text-mute" />
              <p className="text-[15px] text-paper/80">Nothing in here yet.</p>
              <TLink to="/shop" onNavigate={() => setOpen(false)} className="btn btn-ghost">
                Browse accessories
              </TLink>
            </li>
          )}
          {lines.map((line) => {
            const item = accessoryById(line.id)
            const variant = item.variants.find((v) => v.id === line.variant) ?? item.variants[0]
            return (
              <li key={line.key} className="flex items-center gap-4 border-t border-line py-4">
                <span
                  className="h-14 w-14 shrink-0 rounded-2xl ring-1 ring-white/10"
                  style={{ background: `radial-gradient(circle at 35% 30%, ${variant.hex}, #0d0d0f 85%)` }}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium">{item.name}</p>
                  <p className="text-[12px] text-mute">{variant.label}</p>
                  <div className="mt-2 flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`One fewer ${item.name}`}
                      onClick={() => setQty(line.key, line.qty - 1)}
                      className="grid h-7 w-7 place-items-center rounded-full border border-line text-[14px] hover:border-paper/40"
                    >
                      −
                    </button>
                    <span className="w-7 text-center text-[13px] tabular-nums" aria-live="polite">
                      {line.qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`One more ${item.name}`}
                      onClick={() => {
                        setQty(line.key, line.qty + 1)
                        audio.blip(1400)
                      }}
                      className="grid h-7 w-7 place-items-center rounded-full border border-line text-[14px] hover:border-paper/40"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="text-[14px] tabular-nums">${item.price * line.qty}</span>
                  <button type="button" onClick={() => remove(line.key)} className="text-[12px] text-mute underline-offset-4 hover:text-paper hover:underline">
                    Remove
                  </button>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="border-t border-line px-6 pb-6 pt-4">
          <div className="mb-4 flex justify-between text-[14px]">
            <span className="text-mute">Subtotal</span>
            <span className="tabular-nums">${total}</span>
          </div>
          <TLink
            to="/preorder"
            onNavigate={() => setOpen(false)}
            className={`btn btn-primary w-full justify-between ${lines.length ? '' : 'pointer-events-none opacity-40'}`}
            aria-disabled={!lines.length}
          >
            <span>Check out</span>
            <span className="tabular-nums">${total}</span>
          </TLink>
          <p className="mt-3 text-center text-[11px] text-mute">A demo bag. It lives in this browser and nothing is charged.</p>
        </div>
      </aside>
    </div>
  )
}
