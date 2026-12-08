import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { TLink } from './TLink'
import { SoundToggle } from './SoundToggle'
import { MENU, ROUTES } from '../lib/constants'
import { getLenis, gsap } from '../lib/gsap'
import { useApp } from '../store/app'
import { cartCount, useCart } from '../store/cart'
import { useMagnetic } from '../hooks/useMagnetic'

/** Pause page scroll while an overlay is open; resume only if the page scrolls at all. */
export function lockScroll(locked: boolean) {
  const lenis = getLenis()
  if (locked) lenis?.stop()
  else if (document.documentElement.style.overflow !== 'hidden') lenis?.start()
}

export function BagIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </svg>
  )
}

export function Nav() {
  const { pathname } = useLocation()
  const loaded = useApp((s) => s.loaded)
  const open = useApp((s) => s.menuOpen)
  const setOpen = useApp((s) => s.setMenuOpen)
  const setBagOpen = useApp((s) => s.setBagOpen)
  const count = useCart((s) => cartCount(s.lines))
  const header = useRef<HTMLElement>(null)
  const cta = useMagnetic<HTMLDivElement>()
  const badge = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!loaded || !header.current) return
    gsap.fromTo(header.current, { yPercent: -100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.2, ease: 'expo.out', delay: 0.6 })
  }, [loaded])

  // Little bump on the bag when something is added.
  useEffect(() => {
    if (count && badge.current) gsap.fromTo(badge.current, { scale: 1.6 }, { scale: 1, duration: 0.6, ease: 'expo.out' })
  }, [count])

  return (
    <>
      <header ref={header} className="gutter fixed inset-x-0 top-0 z-50 flex h-20 items-center justify-between" style={{ visibility: 'hidden' }}>
        <TLink to="/" className="display text-[22px] tracking-[-0.04em]" aria-label="SONA home" onNavigate={() => setOpen(false)}>
          SONA<sup className="ml-0.5 text-[10px] font-medium tracking-normal text-mute">®</sup>
        </TLink>

        <nav aria-label="Primary" className="glass absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full p-1 lg:flex">
          {ROUTES.map((r) => {
            const active = pathname === r.to
            return (
              <TLink
                key={r.to}
                to={r.to}
                aria-current={active ? 'page' : undefined}
                className={`rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-300 ${
                  active ? 'bg-paper text-ink' : 'text-paper/70 hover:text-paper'
                }`}
              >
                {r.label}
              </TLink>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <SoundToggle />
          </div>
          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="btn btn-ghost relative h-10 w-10 justify-center px-0"
            aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}`}
          >
            <BagIcon className="h-[18px] w-[18px]" />
            {count > 0 && (
              <span ref={badge} className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-ink">
                {count}
              </span>
            )}
          </button>
          <div ref={cta} className="hidden md:block">
            <TLink to="/preorder" className="btn btn-primary h-10 px-5 text-[13px]">
              Pre-order
            </TLink>
          </div>
          <button
            type="button"
            className="btn btn-ghost h-10 gap-2.5 px-4 text-[12px]"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen(!open)}
          >
            <span className="relative block h-2.5 w-4" aria-hidden="true">
              <span className={`absolute left-0 h-px w-4 bg-paper transition-transform duration-500 ${open ? 'top-1 rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 h-px w-4 bg-paper transition-transform duration-500 ${open ? 'top-1 -rotate-45' : 'top-2.5'}`} />
            </span>
            <span className="hidden sm:inline">{open ? 'Close' : 'Menu'}</span>
          </button>
        </div>
      </header>

      <MenuOverlay />
    </>
  )
}

function MenuOverlay() {
  const open = useApp((s) => s.menuOpen)
  const setOpen = useApp((s) => s.setMenuOpen)
  const { pathname } = useLocation()
  const el = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = el.current
    if (!node) return
    gsap.killTweensOf(node)
    lockScroll(open)
    if (open) {
      gsap.set(node, { display: 'block' })
      gsap.fromTo(node, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'expo.inOut' })
      gsap.fromTo(node.querySelectorAll('[data-item]'), { yPercent: 110 }, { yPercent: 0, stagger: 0.03, duration: 1, ease: 'expo.out', delay: 0.3 })
      gsap.fromTo(node.querySelectorAll('[data-fade]'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.8, ease: 'expo.out', delay: 0.45 })
    } else {
      gsap.to(node, { clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: 'expo.inOut', onComplete: () => void gsap.set(node, { display: 'none' }) })
    }
  }, [open])

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [setOpen])

  return (
    <div
      ref={el}
      id="site-menu"
      data-lenis-prevent
      className="fixed inset-0 z-40 hidden overflow-y-auto bg-ink-2"
      style={{ clipPath: 'inset(0 0 100% 0)' }}
    >
      <div className="gutter grid min-h-full gap-12 pb-12 pt-28 md:grid-cols-12">
        <nav aria-label="Site" className="grid gap-10 sm:grid-cols-3 md:col-span-8">
          {MENU.map((group) => (
            <div key={group.title}>
              <p data-fade className="eyebrow mb-4">
                {group.title}
              </p>
              <ul className="space-y-1">
                {group.links.map((l) => (
                  <li key={l.to} className="overflow-hidden">
                    <div data-item>
                      <TLink
                        to={l.to}
                        onNavigate={() => setOpen(false)}
                        aria-current={pathname === l.to ? 'page' : undefined}
                        className={`display block whitespace-nowrap text-[clamp(30px,3.3vw,56px)] leading-[1.02] transition-colors ${pathname === l.to ? 'text-accent' : 'hover:text-paper/60'}`}
                      >
                        {l.label}
                      </TLink>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <aside className="flex flex-col gap-6 md:col-span-4 md:border-l md:border-line md:pl-10">
          <TLink
            to="/shop"
            onNavigate={() => setOpen(false)}
            data-fade
            className="glass group block overflow-hidden rounded-3xl p-6"
          >
            <p className="eyebrow text-accent">New</p>
            <p className="display mt-3 text-[32px]">
              Travel <span className="serif italic">Case</span>
            </p>
            <p className="mt-2 text-[14px] text-paper/70">A soft shell that keeps its shape in a full bag. $59.</p>
            <p className="mt-6 text-[13px] text-paper underline decoration-line underline-offset-8 transition-colors group-hover:decoration-paper">
              See accessories →
            </p>
          </TLink>
          <div data-fade className="text-[14px] text-paper/70">
            <p className="eyebrow mb-3">Need a hand?</p>
            <p>
              Real people, usually within a day.{' '}
              <TLink to="/support" onNavigate={() => setOpen(false)} className="text-paper underline underline-offset-4">
                Visit support
              </TLink>
            </p>
          </div>
          <div data-fade className="mt-auto flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-mute">
            <TLink to="/legal" onNavigate={() => setOpen(false)} className="hover:text-paper">
              Privacy &amp; terms
            </TLink>
            <TLink to="/credits" onNavigate={() => setOpen(false)} className="hover:text-paper">
              Credits
            </TLink>
            <span>SONA is a fictional brand</span>
          </div>
          <div data-fade className="sm:hidden">
            <SoundToggle />
          </div>
        </aside>
      </div>
    </div>
  )
}
