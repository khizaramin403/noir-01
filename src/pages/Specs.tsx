import type { ReactNode } from 'react'
import { useApp, type SpecsView } from '../store/app'
import { useFadeUp, useSplitReveal } from '../hooks/useReveal'
import { Footer } from '../ui/Footer'
import { TLink } from '../ui/TLink'

const VIEWS: { id: SpecsView; label: string }[] = [
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'spin', label: 'Turntable' },
]

const GROUPS: { title: string; rows: [string, string][] }[] = [
  {
    title: 'Sound',
    rows: [
      ['Driver', '40 mm dynamic, beryllium-coated dome'],
      ['Range', '4 Hz – 40 kHz'],
      ['Impedance', '32 Ω'],
      ['Sensitivity', '102 dB SPL / mW'],
      ['Spatial audio', 'Head tracking, per-ear tuning'],
    ],
  },
  {
    title: 'Noise control',
    rows: [
      ['Noise cancelling', 'Adaptive, up to −38 dB'],
      ['Microphones', '8 total: 6 outside, 2 inside'],
      ['Transparency', 'Natural, with voice lift'],
      ['Calls', 'Beam-forming voice pickup, wind reduction'],
    ],
  },
  {
    title: 'Battery',
    rows: [
      ['Listening', '40 h with noise cancelling · 60 h without'],
      ['Quick charge', '5 minutes gives 4 hours'],
      ['Full charge', 'About 2 hours over USB-C'],
      ['Battery service', 'Replaced by us for 5 years'],
    ],
  },
  {
    title: 'Connection',
    rows: [
      ['Bluetooth', '6.0, LE Audio'],
      ['Multipoint', 'Two devices at once'],
      ['Codecs', 'LC3, AAC, aptX Lossless'],
      ['Wired', 'USB-C digital audio, 24-bit / 96 kHz'],
    ],
  },
  {
    title: 'Controls',
    rows: [
      ['Right cap', 'Touch to play, swipe for volume'],
      ['Button', 'Noise cancelling, transparency, off'],
      ['Wear sensors', 'Pauses when you lift a cup'],
    ],
  },
  {
    title: 'Build',
    rows: [
      ['Weight', '212 g'],
      ['Size', '188 × 185 × 83 mm'],
      ['Materials', 'Aluminium, nappa leather, recycled knit'],
      ['Sweat and rain', 'IPX4'],
      ['Recycled content', '70 % of the aluminium, 100 % of the knit'],
    ],
  },
]

const BOX: [string, ReactNode][] = [
  ['SONA One', <path key="a" d="M5 14a7 7 0 0 1 14 0M4 14h3v5H5a1 1 0 0 1-1-1v-4Zm13 0h3v4a1 1 0 0 1-1 1h-2v-5Z" />],
  ['Travel case', <ellipse key="b" cx="12" cy="12" rx="8.5" ry="5" />],
  ['USB-C cable, 1.5 m', <path key="c" d="M5 7h3v4H5zM16 13h3v4h-3zM6.5 11c0 5 11 1 11 2" />],
  ['A paper quick-start card', <path key="d" d="M7 4h10v16H7zM9.5 8h5M9.5 11h5M9.5 14h3" />],
]

export default function Specs() {
  const view = useApp((s) => s.specsView)
  const setView = useApp((s) => s.setSpecsView)
  const heading = useSplitReveal<HTMLHeadingElement>({ on: 'load', delay: 0.1 })
  const controls = useFadeUp<HTMLDivElement>({ on: 'load', delay: 0.5 })

  return (
    <main className="page">
      <section className="gutter relative flex h-[100svh] flex-col justify-between pb-10 pt-28">
        <div>
          <p className="eyebrow mb-5">
            <span className="text-accent">Specs</span> — SONA One
          </p>
          <h1 ref={heading} className="display max-w-[12ch] text-[clamp(44px,6vw,96px)]">
            Every detail, <span className="serif italic">measured.</span>
          </h1>
        </div>
        <div ref={controls} className="flex flex-col items-center gap-3">
          <div role="radiogroup" aria-label="View" className="glass flex gap-1 rounded-full p-1">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={view === v.id}
                onClick={() => setView(v.id)}
                className={`rounded-full px-5 py-2.5 text-[13px] font-medium transition-colors ${
                  view === v.id ? 'bg-paper text-ink' : 'text-paper/70 hover:text-paper'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <p className="text-[12px] text-mute">Shown in Arctic. Scroll for the full sheet.</p>
        </div>
      </section>

      <section className="relative border-t border-line bg-ink">
        <div className="gutter grid gap-x-10 gap-y-14 py-24 md:grid-cols-2 xl:grid-cols-3">
          {GROUPS.map((g) => (
            <Group key={g.title} title={g.title} rows={g.rows} />
          ))}
        </div>

        <InTheBox />

        <div className="gutter flex flex-col items-start justify-between gap-6 border-t border-line py-20 md:flex-row md:items-end">
          <h2 className="display max-w-[14ch] text-[clamp(40px,5vw,72px)]">
            Numbers are one thing. <span className="serif italic">Try them on.</span>
          </h2>
          <div className="flex flex-wrap gap-3">
            <TLink to="/listen" className="btn btn-ghost">
              Hear the quiet
            </TLink>
            <TLink to="/studio" className="btn btn-primary">
              Build your pair
            </TLink>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}

function Group({ title, rows }: { title: string; rows: [string, string][] }) {
  const ref = useFadeUp<HTMLDivElement>({ stagger: 0.05 })
  return (
    <div>
      <h2 className="eyebrow mb-4 text-accent">{title}</h2>
      <div ref={ref} data-stagger>
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[1fr_1.5fr] gap-4 border-t border-line py-3 text-[14px]">
            <span className="text-mute">{k}</span>
            <span className="text-paper/90">{v}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function InTheBox() {
  const heading = useSplitReveal<HTMLHeadingElement>()
  const list = useFadeUp<HTMLUListElement>({ stagger: 0.08 })
  return (
    <div className="gutter border-t border-line py-24">
      <h2 ref={heading} className="display text-[clamp(36px,4vw,60px)]">
        In the <span className="serif italic">box.</span>
      </h2>
      <p className="lead mt-4">No plastic anywhere in the packaging. The tray is moulded from the same recycled felt as the case.</p>
      <ul ref={list} data-stagger className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {BOX.map(([label, icon]) => (
          <li key={label} className="glass flex flex-col gap-6 rounded-3xl p-6">
            <svg viewBox="0 0 24 24" className="h-10 w-10 text-paper/80" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {icon}
            </svg>
            <span className="text-[14px]">{label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
