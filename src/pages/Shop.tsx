import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { ACCESSORIES, type Accessory, type AccessoryId } from '../lib/products'
import { audio } from '../lib/audio'
import { useApp } from '../store/app'
import { useCart } from '../store/cart'
import { useSplitReveal } from '../hooks/useReveal'
import { setCursor } from '../ui/cursorBus'
import { TLink } from '../ui/TLink'

/**
 * Accessories. The 3D turntable sits in the stage (right on desktop, top on
 * phones); the list drives which item and colour it shows.
 */
export default function Shop() {
  const setStage = useApp((s) => s.setStudioStage)
  const focus = useApp((s) => s.shopFocus)
  const setFocus = useApp((s) => s.setShopFocus)
  const [variants, setVariants] = useState<Record<AccessoryId, string>>(
    () => Object.fromEntries(ACCESSORIES.map((a) => [a.id, a.variants[0].id])) as Record<AccessoryId, string>,
  )
  const list = useRef<HTMLDivElement>(null)
  const heading = useSplitReveal<HTMLHeadingElement>({ on: 'load', delay: 0.1 })
  const stageRef = useCallback((el: HTMLDivElement | null) => setStage(el), [setStage])

  const hexOf = (a: Accessory, vid: string) => (a.variants.find((v) => v.id === vid) ?? a.variants[0]).hex
  const select = (a: Accessory, vid = variants[a.id]) => {
    setFocus(a.id, hexOf(a, vid))
  }

  useEffect(() => {
    select(ACCESSORIES[0])
    if (list.current) {
      gsap.fromTo(list.current.querySelectorAll('[data-card]'), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.07, duration: 1, ease: 'expo.out', delay: 0.4 })
    }
  }, [])

  // Phones: the card scrolled to the centre of the strip becomes the focused item.
  useEffect(() => {
    const root = list.current
    if (!root || window.matchMedia('(min-width: 1024px)').matches) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const id = (e.target as HTMLElement).dataset.id as AccessoryId
          const a = ACCESSORIES.find((x) => x.id === id)
          if (a) setFocus(a.id, hexOf(a, variants[a.id]))
        }
      },
      { root, threshold: 0.6 },
    )
    root.querySelectorAll('[data-card]').forEach((c) => io.observe(c))
    return () => io.disconnect()
  }, [variants, setFocus])

  return (
    <main className="page fixed inset-0 flex flex-col-reverse lg:flex-row">
      <section className="relative z-10 flex min-h-0 flex-col lg:h-full lg:w-[520px] lg:shrink-0 lg:border-r lg:border-line lg:bg-ink/70 lg:backdrop-blur-md">
        <header className="gutter hidden pt-28 lg:block">
          <p className="eyebrow">
            <span className="text-accent">Shop</span> — Accessories
          </p>
          <h1 ref={heading} className="display mt-4 text-[clamp(40px,4vw,64px)]">
            The small <span className="serif italic">things.</span>
          </h1>
          <p className="lead mt-3">Made in the same materials, by the same people. Everything here fits every SONA One.</p>
        </header>

        <div
          ref={list}
          data-lenis-prevent
          className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-5 lg:mt-8 lg:flex-1 lg:snap-none lg:flex-col lg:overflow-y-auto lg:overflow-x-visible lg:px-[var(--gutter)] lg:pb-10"
        >
          <TLink
            to="/studio"
            data-card
            data-id="sona"
            className="glass flex w-[82vw] shrink-0 snap-center flex-col justify-between rounded-3xl p-5 sm:w-[360px] lg:w-auto"
          >
            <div>
              <p className="eyebrow text-accent">The headphones</p>
              <p className="display mt-2 text-[26px]">
                SONA <span className="serif italic">One</span>
              </p>
              <p className="mt-1 text-[14px] text-paper/70">Eight colourways, or build your own in the Studio.</p>
            </div>
            <p className="mt-4 flex items-center justify-between text-[14px]">
              <span className="tabular-nums">From $349</span>
              <span className="underline decoration-line underline-offset-8">Build yours →</span>
            </p>
          </TLink>

          {ACCESSORIES.map((a) => (
            <Card
              key={a.id}
              item={a}
              active={focus === a.id}
              variant={variants[a.id]}
              onFocus={() => select(a)}
              onVariant={(vid) => {
                setVariants((v) => ({ ...v, [a.id]: vid }))
                select(a, vid)
              }}
            />
          ))}
          <p className="hidden px-1 pt-2 text-[12px] text-mute lg:block">Free shipping over $100. Demo store: nothing is charged.</p>
        </div>
      </section>

      <div
        ref={stageRef}
        className="relative min-h-0 flex-1"
        onPointerEnter={() => setCursor('Look')}
        onPointerLeave={() => setCursor(null)}
      >
        <div className="gutter pointer-events-none absolute inset-x-0 top-24 lg:hidden">
          <p className="eyebrow">
            <span className="text-accent">Shop</span> — Accessories
          </p>
          <p className="display mt-2 text-[34px]">
            The small <span className="serif italic">things.</span>
          </p>
        </div>
      </div>
    </main>
  )
}

function Card({
  item,
  active,
  variant,
  onFocus,
  onVariant,
}: {
  item: Accessory
  active: boolean
  variant: string
  onFocus: () => void
  onVariant: (id: string) => void
}) {
  const add = useCart((s) => s.add)
  const setBagOpen = useApp((s) => s.setBagOpen)
  const [added, setAdded] = useState(false)
  const v = item.variants.find((x) => x.id === variant) ?? item.variants[0]

  return (
    <article
      data-card
      data-id={item.id}
      onPointerEnter={onFocus}
      onFocus={onFocus}
      className={`w-[82vw] shrink-0 snap-center rounded-3xl border p-5 transition-colors duration-300 sm:w-[360px] lg:w-auto ${
        active ? 'border-paper/40 bg-paper/[0.07]' : 'border-line bg-ink-2/60 hover:border-paper/25'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="display text-[24px]">
            {item.name}
            {item.badge && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 align-middle font-sans text-[10px] font-semibold uppercase tracking-[0.12em] text-ink">{item.badge}</span>}
          </h2>
          <p className="mt-1 text-[14px] text-paper/70">{item.line}</p>
        </div>
        <span className="display text-[22px] tabular-nums">${item.price}</span>
      </div>

      <div className={`grid transition-[grid-template-rows] duration-500 ${active ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] max-lg:grid-rows-[1fr]'}`}>
        <ul className="overflow-hidden text-[13px] text-mute">
          {item.details.map((d) => (
            <li key={d} className="mt-2 flex gap-2 first:mt-4">
              <span className="text-accent">·</span>
              {d}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <div role="radiogroup" aria-label={`${item.name} colour`} className="flex gap-2">
          {item.variants.map((x) => (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={x.id === v.id}
              aria-label={x.label}
              title={x.label}
              onClick={() => {
                onVariant(x.id)
                audio.blip(1800)
              }}
              className={`h-7 w-7 rounded-full ring-offset-2 ring-offset-ink transition-transform ${x.id === v.id ? 'ring-2 ring-paper' : 'ring-1 ring-white/15 hover:scale-110'}`}
              style={{ background: x.hex }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            if (added) return setBagOpen(true)
            add(item.id, v.id)
            setAdded(true)
            audio.blip(1320)
            window.setTimeout(() => setAdded(false), 2200)
          }}
          aria-live="polite"
          className={`btn h-10 px-4 text-[13px] ${added ? 'btn-ghost' : 'btn-primary'}`}
        >
          {added ? 'Added · view bag' : 'Add to bag'}
        </button>
      </div>
    </article>
  )
}
