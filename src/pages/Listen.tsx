import { useEffect, useRef, useState, type ReactNode } from 'react'
import { audio } from '../lib/audio'
import { gsap } from '../lib/gsap'
import { useApp, type ListenEnv, type ListenMode } from '../store/app'
import { useFadeUp, useSplitReveal } from '../hooks/useReveal'
import { Footer } from '../ui/Footer'
import { TLink } from '../ui/TLink'

const ENVS: Record<ListenEnv, { label: string; place: string; db: number; icon: ReactNode }> = {
  plane: {
    label: 'Plane',
    place: 'Row 23, over the wing',
    db: 82,
    icon: <path d="M3 13.5 21 8l-2.2 4.3L9 15.5l-1.5 4-1.8-.4.4-4L3 13.5Zm7.2-3.6L7 6.8l2-.6 5 2.2" />,
  },
  train: {
    label: 'Train',
    place: 'Carriage four, rush hour',
    db: 76,
    icon: <path d="M7 4h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Zm-3 8h16M8 18l-2 3m10-3 2 3M8 15h.01M16 15h.01" />,
  },
  cafe: {
    label: 'Café',
    place: 'Saturday, by the espresso machine',
    db: 68,
    icon: <path d="M4 9h13v4a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6V9Zm13 1h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3m4-3v3" />,
  },
  street: {
    label: 'Street',
    place: 'A crossing in the city centre',
    db: 74,
    icon: <path d="M5 16h14l-1.5-5.5a2 2 0 0 0-2-1.5h-7a2 2 0 0 0-2 1.5L5 16Zm0 0v3h2v-3m10 0v3h2v-3M7 13h.01M17 13h.01" />,
  },
}

/** How many decibels reach your ear in each mode (passive seal + ANC). */
const REDUCTION: Record<ListenEnv, Record<ListenMode, number>> = {
  plane: { off: 14, transparency: 2, anc: 38 },
  train: { off: 13, transparency: 2, anc: 35 },
  cafe: { off: 12, transparency: 1, anc: 26 },
  street: { off: 12, transparency: 1, anc: 31 },
}

const MODES: { id: ListenMode; label: string; line: string }[] = [
  { id: 'off', label: 'Off', line: 'Just the cushions. They already take the edge off.' },
  { id: 'transparency', label: 'Transparency', line: 'The room comes back in, as if you were not wearing them.' },
  { id: 'anc', label: 'Noise cancelling', line: 'The low roar goes first. Then you forget it was there.' },
]

export default function Listen() {
  const env = useApp((s) => s.listenEnv)
  const mode = useApp((s) => s.listenMode)
  const setEnv = useApp((s) => s.setListenEnv)
  const setMode = useApp((s) => s.setListenMode)
  const setSoundOn = useApp((s) => s.setSoundOn)
  const [running, setRunning] = useState(audio.labRunning)
  const heading = useSplitReveal<HTMLHeadingElement>({ on: 'load', delay: 0.1 })
  const panel = useFadeUp<HTMLDivElement>({ on: 'load', delay: 0.35, stagger: 0.07 })

  const outside = ENVS[env].db
  const inside = outside - REDUCTION[env][mode]

  // Start with the headphones "off" each visit; stop the room noise when leaving.
  useEffect(() => {
    setMode('off')
    return () => audio.stopLab()
  }, [setMode])

  useEffect(() => {
    audio.setLabMode(mode)
  }, [mode])

  const start = async () => {
    await audio.startLab(env)
    setSoundOn(true)
    setRunning(true)
  }
  const stop = () => {
    audio.stopLab()
    setRunning(false)
  }
  const pickEnv = (e: ListenEnv) => {
    setEnv(e)
    audio.blip(1200)
    if (running) audio.startLab(e)
  }

  return (
    <main className="page">
      <section className="gutter relative flex min-h-[100svh] items-center pb-12 pt-28">
        {/* keeps the text readable over the particle field */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-ink/85 via-ink/55 to-transparent md:w-[62%]" aria-hidden="true" />
        <div className="relative w-full max-w-[520px]">
          <p className="eyebrow mb-6">
            <span className="text-accent">Listen</span> — Try the quiet
          </p>
          <h1 ref={heading} className="display text-[clamp(44px,5.6vw,88px)]">
            Pick a place. <span className="serif italic">Then turn it down.</span>
          </h1>

          <div ref={panel} data-stagger className="mt-8 space-y-6">
            <p className="lead">Put on your own headphones for this one. Every sound is made live in your browser, then shaped the way SONA One would shape it.</p>

            <div role="radiogroup" aria-label="Where are you?" className="grid grid-cols-4 gap-2">
              {(Object.keys(ENVS) as ListenEnv[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={env === id}
                  onClick={() => pickEnv(id)}
                  className={`flex flex-col items-center gap-2 rounded-2xl border px-2 py-3 text-[12px] transition-colors ${
                    env === id ? 'border-paper/60 bg-paper/10' : 'border-line hover:border-paper/30'
                  }`}
                >
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {ENVS[id].icon}
                  </svg>
                  {ENVS[id].label}
                </button>
              ))}
            </div>

            <div className="glass rounded-3xl p-5">
              <div role="radiogroup" aria-label="Listening mode" className="grid grid-cols-3 gap-1 rounded-full bg-paper/5 p-1">
                {MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={mode === m.id}
                    onClick={() => {
                      setMode(m.id)
                      audio.blip(m.id === 'anc' ? 660 : 990)
                    }}
                    className={`rounded-full px-2 py-2.5 text-[12px] font-medium transition-colors ${
                      mode === m.id ? 'bg-paper text-ink' : 'text-paper/70 hover:text-paper'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <p className="mt-4 min-h-[2.8em] text-[14px] text-paper/75">{MODES.find((m) => m.id === mode)!.line}</p>

              <Meter label="Around you" value={outside} note={ENVS[env].place} muted />
              <Meter label="In your ears" value={inside} note={`${REDUCTION[env][mode]} dB quieter`} />
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {running ? (
                <button type="button" onClick={stop} className="btn btn-ghost">
                  Take them off
                </button>
              ) : (
                <button type="button" onClick={start} className="btn btn-primary">
                  Put them on
                </button>
              )}
              <span className="text-[12px] text-mute">{running ? `Now playing: ${ENVS[env].label.toLowerCase()} with music` : 'Sound starts when you press the button'}</span>
            </div>
          </div>
        </div>
      </section>

      <HowItWorks />
      <Footer />
    </main>
  )
}

function Meter({ label, value, note, muted }: { label: string; value: number; note: string; muted?: boolean }) {
  const num = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const shown = useRef({ v: value })
  useEffect(() => {
    gsap.to(shown.current, {
      v: value,
      duration: 0.9,
      ease: 'power3.out',
      onUpdate: () => {
        if (num.current) num.current.textContent = String(Math.round(shown.current.v))
        if (bar.current) bar.current.style.transform = `scaleX(${shown.current.v / 100})`
      },
    })
  }, [value])
  return (
    <div className="mt-4 border-t border-line pt-4">
      <div className="flex items-baseline justify-between">
        <span className="text-[12px] text-mute">{label}</span>
        <span className={`display text-[34px] tabular-nums ${muted ? 'text-paper/60' : 'text-accent'}`}>
          <span ref={num}>{value}</span>
          <span className="ml-1 text-[14px] text-mute">dB</span>
        </span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-paper/10">
        <div ref={bar} className={`h-full origin-left rounded-full ${muted ? 'bg-paper/40' : 'bg-accent'}`} style={{ transform: `scaleX(${value / 100})` }} />
      </div>
      <p className="mt-2 text-[12px] text-mute">{note}</p>
    </div>
  )
}

function HowItWorks() {
  const heading = useSplitReveal<HTMLHeadingElement>()
  const cards = useFadeUp<HTMLDivElement>({ stagger: 0.1 })
  const items = [
    ['01', 'Listen', 'Six microphones hear the room before the sound reaches you. Two more listen inside the cup.'],
    ['02', 'Answer', 'The H2 chip plays back the exact opposite of what it hears, thousands of times a second.'],
    ['03', 'Adjust', 'It re-tunes itself to your hair, your glasses and the way they sit today. You never touch a setting.'],
  ]
  return (
    <section className="gutter relative border-t border-line bg-ink/90 py-28 backdrop-blur-sm">
      <h2 ref={heading} className="display max-w-[16ch] text-[clamp(40px,5vw,76px)]">
        What happens when you <span className="serif italic">press it.</span>
      </h2>
      <div ref={cards} data-stagger className="mt-14 grid gap-4 md:grid-cols-3">
        {items.map(([n, t, d]) => (
          <div key={n} className="glass rounded-3xl p-7">
            <p className="eyebrow text-accent">{n}</p>
            <p className="display mt-6 text-[32px]">{t}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-paper/70">{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-12 flex flex-wrap gap-3">
        <TLink to="/journal/how-quiet-is-made" className="btn btn-ghost">
          Read how quiet is made
        </TLink>
        <TLink to="/studio" className="btn btn-primary">
          Build your pair
        </TLink>
      </div>
    </section>
  )
}
