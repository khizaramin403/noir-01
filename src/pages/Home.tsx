import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { getLenis, ScrollTrigger } from '../lib/gsap'
import { scrollState } from '../lib/scrollState'
import { useFadeUp, useSplitReveal } from '../hooks/useReveal'
import { useMagnetic } from '../hooks/useMagnetic'
import { TLink } from '../ui/TLink'
import { Footer } from '../ui/Footer'
import { useApp } from '../store/app'
import { COLORS, LOOKS, type LookId } from '../store/configurator'
import { audio } from '../lib/audio'

const CHAPTERS = ['Intro', 'Craft', 'Inside', 'Materials', 'Listen']

export default function Home() {
  const track = useRef<HTMLDivElement>(null)
  const [chapter, setChapter] = useState(0)

  useLayoutEffect(() => {
    const st = ScrollTrigger.create({
      trigger: track.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (s) => {
        scrollState.home = s.progress
        const c = Math.round(s.progress * (CHAPTERS.length - 1))
        setChapter((prev) => (prev === c ? prev : c))
      },
    })
    return () => {
      st.kill()
      scrollState.home = 0
    }
  }, [])

  return (
    <main className="page">
      <ProgressRail active={chapter} onJump={(i) => jumpTo(track.current, i)} />
      <div ref={track}>
        <Hero />
        <Chapter
          side="right"
          index="01"
          eyebrow="Craft"
          title={
            <>
              Milled from a <span className="serif italic">single</span> block.
            </>
          }
          body="Seven hours on the mill for each cap, then brushed by hand in slow circles. Tilt it toward a window and it catches light like a record."
        >
          <Stats
            items={[
              ['0.8', 'mm', 'Thin as a card'],
              ['212', 'g', 'Lighter than it looks'],
              ['7', 'h', 'On the mill, per cup'],
            ]}
          />
        </Chapter>
        <Chapter
          side="left"
          index="02"
          eyebrow="Inside"
          title={
            <>
              Every millimetre <span className="serif italic">earns its place.</span>
            </>
          }
          body="A featherlight dome, a magnet that never strains, and the H2 chip that does the listening. Scroll slowly and each part introduces itself."
        >
          <InsideList />
        </Chapter>
        <Chapter
          side="right"
          index="03"
          eyebrow="Materials"
          title={
            <>
              Soft wherever it meets <span className="serif italic">your skin.</span>
            </>
          }
          body="Nappa leather that warms to your skin and a recycled knit canopy that lets your head breathe. Pick a colourway to try it on."
        >
          <LookPicker />
        </Chapter>
        <Cta />
      </div>
      <SpecStrip />
      <Explore />
      <Footer />
    </main>
  )
}

function Hero() {
  const title = useSplitReveal<HTMLHeadingElement>({ on: 'load', delay: 0.9 })
  const side = useFadeUp<HTMLDivElement>({ on: 'load', delay: 1.4 })
  const top = useFadeUp<HTMLDivElement>({ on: 'load', delay: 1.2 })
  return (
    <section className="gutter relative flex h-[100svh] flex-col justify-between pb-10 pt-28" aria-label="Introduction">
      <div ref={top} data-stagger className="flex justify-between">
       
        
      </div>

      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <h1 ref={title} className="display text-[clamp(64px,12.5vw,220px)]">
          Engineered
          <br />
          <span className="serif italic">silence.</span>
        </h1>
        <div ref={side} data-stagger className="flex max-w-[320px] flex-col gap-6 md:pb-4">
          <p className="lead">
            Put them on and the room steps back. Traffic, chatter, the hum of the fridge: gone before you notice.
          </p>
          <div className="flex items-center gap-3 text-[12px] text-mute">
            <span className="relative block h-10 w-px overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollhint_1.8s_ease-in-out_infinite] bg-paper" />
            </span>
            Scroll to begin
          </div>
        </div>
      </div>
      <style>{`@keyframes scrollhint { 0% { transform: translateY(-100%) } 100% { transform: translateY(200%) } }`}</style>
    </section>
  )
}

function Chapter({
  side,
  index,
  eyebrow,
  title,
  body,
  children,
}: {
  side: 'left' | 'right'
  index: string
  eyebrow: string
  title: ReactNode
  body: string
  children?: ReactNode
}) {
  const heading = useSplitReveal<HTMLHeadingElement>()
  const text = useFadeUp<HTMLParagraphElement>({ delay: 0.15 })
  const label = useFadeUp<HTMLParagraphElement>()
  return (
    <section className={`gutter flex min-h-[120vh] items-center ${side === 'right' ? 'md:justify-end' : ''}`}>
      <div className="w-full max-w-[520px] rounded-3xl bg-ink/40 p-6 backdrop-blur-sm md:bg-transparent md:p-0 md:backdrop-blur-none">
        <p ref={label} className="eyebrow mb-6">
          <span className="text-accent">{index}</span> — {eyebrow}
        </p>
        <h2 ref={heading} className="display text-[clamp(40px,5.2vw,84px)]">
          {title}
        </h2>
        <p ref={text} className="lead mt-6">
          {body}
        </p>
        {children}
      </div>
    </section>
  )
}

function InsideList() {
  const ref = useFadeUp<HTMLUListElement>({ delay: 0.25 })
  return (
    <ul ref={ref} data-stagger className="mt-8 space-y-3 text-[14px] text-paper/70">
      {['4 Hz – 40 kHz, past both ends of hearing', '0.03 % distortion. You will not find it.', '8 mics for the room, 2 sensors for your voice'].map((t, i) => (
        <li key={t} className="flex items-center gap-4 border-t border-line pt-3">
          <span className="eyebrow w-6 text-accent">{String(i + 1).padStart(2, '0')}</span>
          {t}
        </li>
      ))}
    </ul>
  )
}

function Stats({ items }: { items: [string, string, string][] }) {
  const ref = useFadeUp<HTMLDivElement>({ delay: 0.25 })
  return (
    <div ref={ref} data-stagger className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-6">
      {items.map(([v, unit, label]) => (
        <div key={label}>
          <div className="display text-[clamp(32px,3.4vw,52px)]">
            {v}
            <span className="ml-1 text-[0.4em] text-mute">{unit}</span>
          </div>
          <div className="mt-1 text-[12px] text-mute">{label}</div>
        </div>
      ))}
    </div>
  )
}

const PICKS: LookId[] = ['graphite', 'bone', 'oxblood', 'midnight', 'sage']

export function LookSwatch({ id, size = 36 }: { id: LookId; size?: number }) {
  const c = LOOKS[id].config
  return (
    <span
      className="block rounded-full ring-1 ring-white/15"
      style={{
        width: size,
        height: size,
        background: `conic-gradient(from 200deg, ${COLORS[c.shell.color].hex} 0 50%, ${COLORS[c.cap.color].hex} 50% 75%, ${COLORS[c.cushion.color].hex} 75% 100%)`,
      }}
    />
  )
}

function LookPicker() {
  const look = useApp((s) => s.homeLook)
  const setLook = useApp((s) => s.setHomeLook)
  const ref = useFadeUp<HTMLDivElement>({ delay: 0.25 })
  return (
    <div ref={ref} className="mt-10">
      <div role="radiogroup" aria-label="Colourway" className="flex flex-wrap gap-2">
        {PICKS.map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={look === id}
            onClick={() => {
              setLook(id)
              audio.blip(1200)
            }}
            className={`flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-4 text-[13px] transition-colors duration-300 ${
              look === id ? 'border-paper/60 bg-paper/10' : 'border-line hover:border-paper/30'
            }`}
          >
            <LookSwatch id={id} size={28} />
            {LOOKS[id].label}
          </button>
        ))}
      </div>
      <TLink to={`/studio?look=${look}`} className="mt-6 inline-flex items-center gap-2 text-[14px] text-paper underline decoration-line underline-offset-8 hover:decoration-paper">
        Or make your own in the Studio →
      </TLink>
    </div>
  )
}

function Cta() {
  const heading = useSplitReveal<HTMLHeadingElement>()
  const row = useFadeUp<HTMLDivElement>({ delay: 0.3 })
  const a = useMagnetic<HTMLDivElement>()
  const b = useMagnetic<HTMLDivElement>()
  return (
    <section className="gutter flex h-[100svh] flex-col items-center justify-end pb-[12vh] text-center">
      <h2 ref={heading} className="display text-[clamp(52px,8vw,140px)]">
        Hear everything.
        <br />
        <span className="serif italic text-paper/80">Nothing else.</span>
      </h2>
      <div ref={row} data-stagger className="mt-10 flex flex-col items-center gap-6">
        <p className="text-[14px] text-mute">From $349 · Arriving early 2027</p>
        <div className="flex flex-wrap justify-center gap-3">
          <div ref={a}>
            <TLink to="/studio" className="btn btn-ghost">
              Make it yours
            </TLink>
          </div>
          <div ref={b}>
            <TLink to="/preorder" className="btn btn-primary">
              Reserve a pair
            </TLink>
          </div>
        </div>
      </div>
    </section>
  )
}

function SpecStrip() {
  const ref = useFadeUp<HTMLDivElement>({ stagger: 0.1 })
  const specs: [string, string][] = [
    ['40 h', 'A full work week of quiet'],
    ['−38 dB', 'Of the world, turned down'],
    ['5 min', 'Of charging buys you 4 hours'],
    ['LE Audio', 'Bluetooth 6.0, phone and laptop at once'],
  ]
  return (
    <section className="page border-t border-line bg-gradient-to-b from-ink/0 via-ink/90 to-ink pt-24">
      <div ref={ref} data-stagger className="gutter grid grid-cols-2 gap-x-6 gap-y-12 pb-24 md:grid-cols-4">
        {specs.map(([v, l]) => (
          <div key={l} className="border-t border-line pt-6">
            <div className="display text-[clamp(40px,5vw,76px)]">{v}</div>
            <div className="mt-2 text-[13px] text-mute">{l}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

/** Scroll so the track progress lands exactly on chapter i's camera keyframe. */
function jumpTo(track: HTMLElement | null, i: number) {
  if (!track) return
  const top = track.getBoundingClientRect().top + window.scrollY
  const distance = track.offsetHeight - window.innerHeight
  const y = top + (distance * i) / (CHAPTERS.length - 1)
  getLenis()?.scrollTo(y, { duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 4) })
}

const EXPLORE: { to: string; eyebrow: string; title: string; accent: string; line: string }[] = [
  { to: '/listen', eyebrow: 'Listen', title: 'Try the', accent: 'quiet', line: 'A plane, a train, a café. Turn each one down.' },
  { to: '/specs', eyebrow: 'Specs', title: 'Every detail,', accent: 'measured', line: 'Dimensions, battery, codecs and what is in the box.' },
  { to: '/shop', eyebrow: 'Shop', title: 'The small', accent: 'things', line: 'A travel case, fresh cushions, a stand that looks intentional.' },
  { to: '/journal', eyebrow: 'Journal', title: 'How it gets', accent: 'made', line: 'Seven hours on the mill, and other stories from the bench.' },
]

function Explore() {
  const heading = useSplitReveal<HTMLHeadingElement>()
  const grid = useFadeUp<HTMLDivElement>({ stagger: 0.08 })
  return (
    <section className="page gutter bg-ink pb-28 pt-10">
      <h2 ref={heading} className="display text-[clamp(40px,5vw,76px)]">
        Keep <span className="serif italic">exploring.</span>
      </h2>
      <div ref={grid} data-stagger className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {EXPLORE.map((e) => (
          <TLink key={e.to} to={e.to} className="glass group flex min-h-[260px] flex-col justify-between rounded-3xl p-7 transition-colors hover:border-paper/30">
            <p className="eyebrow text-accent">{e.eyebrow}</p>
            <div>
              <p className="display text-[34px]">
                {e.title} <span className="serif italic">{e.accent}</span>
              </p>
              <p className="mt-2 text-[14px] text-paper/70">{e.line}</p>
              <p className="mt-6 text-[13px] underline decoration-line underline-offset-8 transition-colors group-hover:decoration-paper">Go →</p>
            </div>
          </TLink>
        ))}
      </div>
    </section>
  )
}

function ProgressRail({ active, onJump }: { active: number; onJump: (i: number) => void }) {
  return (
    <nav aria-label="Chapters" className="group fixed right-[var(--gutter)] top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-1 lg:flex">
      {CHAPTERS.map((c, i) => (
        <button
          key={c}
          type="button"
          onClick={() => onJump(i)}
          aria-current={active === i ? 'step' : undefined}
          aria-label={`Go to ${c}`}
          className="flex items-center justify-end gap-3 py-1.5"
        >
          <span
            className={`text-[11px] font-medium uppercase tracking-[0.16em] transition-all duration-500 ${
              active === i ? 'text-paper opacity-100' : 'translate-x-2 text-paper/60 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
            }`}
          >
            {c}
          </span>
          <span className={`block h-px transition-all duration-500 ${active === i ? 'w-8 bg-paper' : 'w-4 bg-paper/30'}`} />
        </button>
      ))}
    </nav>
  )
}
