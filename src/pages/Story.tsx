import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { scrollState } from '../lib/scrollState'
import { useFadeUp, useSplitReveal } from '../hooks/useReveal'
import { Footer } from '../ui/Footer'
import { SoundBars, toggleSound } from '../ui/SoundToggle'
import { useApp } from '../store/app'
import { TLink } from '../ui/TLink'

export default function Story() {
  const track = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const st = ScrollTrigger.create({
      trigger: track.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (s) => {
        scrollState.story = s.progress
      },
    })
    return () => {
      st.kill()
      scrollState.story = 0
    }
  }, [])

  return (
    <main className="page">
      <div ref={track}>
        <Chapter index="01" eyebrow="Sound you can see" align="left">
          <Title>
            Watch the music <span className="serif italic">breathe.</span>
          </Title>
          <Body>
            Twenty-two thousand points of light, listening along with you. Low notes push the ring outward. High ones make it shiver.
          </Body>
          <SoundCta />
        </Chapter>

        <Chapter index="02" eyebrow="Inside the cup" align="right">
          <Title>
            Open it up. <span className="serif italic">Nothing rattles.</span>
          </Title>
          <Body>
            Behind the cushion, a small sealed chamber tuned so the bass lands whole. The driver floats on its own mount, far from the electronics. Nothing buzzes. Nothing leaks.
          </Body>
        </Chapter>

        <Chapter index="03" eyebrow="Noise cancelling" align="left">
          <Title>
            The world is loud. <span className="serif italic">We turn it down.</span>
          </Title>
          <Body>
            Eight microphones listen to the room and answer every sound with its exact opposite. Engine hum and office chatter fold into one quiet line. Watch it happen.
          </Body>
          <CountUp value={38} prefix="−" suffix=" dB" label="Taken off a plane cabin's drone" />
        </Chapter>

        <Chapter index="04" eyebrow="The fine print" align="right">
          <Title>
            For the <span className="serif italic">curious.</span>
          </Title>
          <SpecTable />
          <div className="mt-8">
            <TLink to="/studio" className="btn btn-primary">
              Build your pair
            </TLink>
          </div>
        </Chapter>
      </div>
      <Footer />
    </main>
  )
}

function Chapter({ index, eyebrow, align, children }: { index: string; eyebrow: string; align: 'left' | 'right'; children: ReactNode }) {
  const label = useFadeUp<HTMLParagraphElement>()
  return (
    <section className={`gutter relative flex min-h-[170vh] ${align === 'right' ? 'md:justify-end' : ''}`}>
      <div className="sticky top-0 flex h-[100svh] w-full max-w-[500px] items-center">
        <div className="w-full rounded-3xl bg-ink/50 p-6 backdrop-blur-md md:bg-transparent md:p-0 md:backdrop-blur-none">
          <p ref={label} className="eyebrow mb-6">
            <span className="text-accent">{index}</span> — {eyebrow}
          </p>
          {children}
        </div>
      </div>
    </section>
  )
}

function Title({ children }: { children: ReactNode }) {
  const ref = useSplitReveal<HTMLHeadingElement>()
  return (
    <h2 ref={ref} className="display text-[clamp(40px,5vw,80px)]">
      {children}
    </h2>
  )
}

function Body({ children }: { children: ReactNode }) {
  const ref = useFadeUp<HTMLParagraphElement>({ delay: 0.15 })
  return (
    <p ref={ref} className="lead mt-6">
      {children}
    </p>
  )
}

function SoundCta() {
  const on = useApp((s) => s.soundOn)
  const ref = useFadeUp<HTMLDivElement>({ delay: 0.3 })
  return (
    <div ref={ref} className="mt-8 flex flex-wrap items-center gap-4">
      <button type="button" onClick={toggleSound} className={`btn ${on ? 'btn-ghost' : 'btn-primary'}`} aria-pressed={on}>
        <SoundBars on={on} />
        {on ? 'Pause the music' : 'Press play'}
      </button>
      <span className="text-[12px] text-mute">
        {on ? 'Listening to a score composed as you watch' : 'Sound off. Moving to a quiet 96 BPM pulse'}
      </span>
    </div>
  )
}

function CountUp({ value, prefix = '', suffix = '', label }: { value: number; prefix?: string; suffix?: string; label: string }) {
  const num = useRef<HTMLSpanElement>(null)
  const wrap = useFadeUp<HTMLDivElement>({ delay: 0.25 })
  useLayoutEffect(() => {
    const o = { v: 0 }
    const ctx = gsap.context(() => {
      gsap.to(o, {
        v: value,
        duration: 2,
        ease: 'expo.out',
        scrollTrigger: { trigger: num.current, start: 'top 85%', toggleActions: 'play none none reset' },
        onUpdate: () => {
          if (num.current) num.current.textContent = `${prefix}${Math.round(o.v)}${suffix}`
        },
      })
    })
    return () => ctx.revert()
  }, [value, prefix, suffix])
  return (
    <div ref={wrap} className="mt-10 border-t border-line pt-6">
      <span ref={num} className="display text-[clamp(56px,7vw,110px)] tabular-nums text-accent">
        {prefix}0{suffix}
      </span>
      <p className="mt-2 text-[13px] text-mute">{label}</p>
    </div>
  )
}

const SPECS: [string, string][] = [
  ['Driver', '40 mm dynamic, beryllium-coated'],
  ['Range', '4 Hz – 40 kHz'],
  ['Noise cancelling', 'Adaptive, 8 mics, up to −38 dB'],
  ['Battery life', '40 h, noise cancelling on · 60 h off'],
  ['Charging', 'USB-C. 5 minutes gives 4 hours'],
  ['Connection', 'Bluetooth 6.0 LE Audio, two devices at once'],
  ['Codecs', 'LC3, AAC, aptX Lossless'],
  ['Weight', '212 g'],
]

function SpecTable() {
  const ref = useFadeUp<HTMLDListElement>({ delay: 0.2, stagger: 0.05 })
  return (
    <dl ref={ref} data-stagger className="mt-8 text-[14px]">
      {SPECS.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[1fr_1.4fr] gap-4 border-t border-line py-3">
          <dt className="text-mute">{k}</dt>
          <dd className="text-paper/90">{v}</dd>
        </div>
      ))}
    </dl>
  )
}
