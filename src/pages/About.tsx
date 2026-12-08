import { useFadeUp, useSplitReveal } from '../hooks/useReveal'
import { Footer } from '../ui/Footer'
import { TLink } from '../ui/TLink'

const PRINCIPLES = [
  ['Quiet first', 'We start every decision by asking what it does to the silence. A feature that adds noise, of any kind, does not ship.'],
  ['Made to be opened', 'Cushions, canopy and battery all come out without tools. Headphones should age like a good jacket, not a phone.'],
  ['One thing, well', 'We make one pair of headphones. Every hour we are not spending on a second product goes into the first.'],
  ['Honest numbers', 'We measure the way you listen, on a real head, at real volumes. If a number only looks good in a lab, we leave it out.'],
]

const NUMBERS = [
  ['1,400', 'Prototypes built and taken apart'],
  ['41', 'Foams tested for the cushions'],
  ['7 h', 'On the mill for every cap'],
  ['5 yrs', 'Of free battery service'],
]

const TIMELINE = [
  ['2021', 'Three friends, one former print shop in Lisbon, and a shared dislike of headphones that feel like tech.'],
  ['2022', 'The first prototype. A shoebox, two drivers and a lot of tape. It sounded better than it looked.'],
  ['2023', 'Otto arrives: a silicone test head who has since worn every pair we have made, for about 9,000 hours.'],
  ['2024', 'Our own noise-cancelling tuning, built around comfort instead of the biggest number.'],
  ['2025', 'Tooling for the milled cap, and a tannery in Porto that could hold our leather coating even.'],
  ['2026', 'SONA One is announced. Pre-orders open.'],
  ['2027', 'The first pairs leave the studio.'],
]

export default function About() {
  const heading = useSplitReveal<HTMLHeadingElement>({ on: 'load', delay: 0.1 })
  const lead = useFadeUp<HTMLParagraphElement>({ on: 'load', delay: 0.45 })

  return (
    <main className="page">
      <section className="gutter flex min-h-[100svh] items-end pb-20 pt-36">
        <div className="max-w-[640px]">
          <p className="eyebrow mb-5">
            <span className="text-accent">About</span> — SONA
          </p>
          <h1 ref={heading} className="display text-[clamp(56px,8vw,140px)]">
            We make <span className="serif italic">one thing.</span>
          </h1>
          <p ref={lead} className="lead mt-6 max-w-[40ch]">
            SONA is a small studio in Lisbon. For five years we have been making a single pair of headphones, and taking our time about it.
          </p>
        </div>
      </section>

      <Story />
      <Principles />
      <Numbers />
      <Timeline />

      <section className="gutter flex flex-col items-start justify-between gap-6 border-t border-line bg-ink py-24 md:flex-row md:items-end">
        <h2 className="display max-w-[14ch] text-[clamp(40px,5vw,76px)]">
          Come and <span className="serif italic">have a listen.</span>
        </h2>
        <div className="flex flex-wrap gap-3">
          <TLink to="/journal" className="btn btn-ghost">
            Read the journal
          </TLink>
          <TLink to="/studio" className="btn btn-primary">
            Build your pair
          </TLink>
        </div>
      </section>
      <Footer />
    </main>
  )
}

function Story() {
  const ref = useFadeUp<HTMLDivElement>({ stagger: 0.12 })
  return (
    <section className="gutter border-t border-line bg-ink/85 py-24 backdrop-blur-sm">
      <div ref={ref} data-stagger className="grid gap-10 md:grid-cols-12">
        <p className="serif text-[clamp(30px,3.4vw,52px)] italic leading-[1.1] md:col-span-6">
          Most headphones are designed to be replaced in two years. We wanted a pair you would still reach for in ten.
        </p>
        <div className="space-y-5 text-[17px] leading-relaxed text-paper/80 md:col-span-5 md:col-start-8">
          <p>We started with the things that wear out first: the cushions, the headband and the battery. Each one comes out and goes back in without tools.</p>
          <p>Then we built everything else around the silence. The cap is milled so it does not ring. The chamber is sealed so the bass lands whole. The noise cancelling stops short of the pressure some people feel.</p>
          <p>None of that makes for a loud launch. We are fine with that.</p>
        </div>
      </div>
    </section>
  )
}

function Principles() {
  const heading = useSplitReveal<HTMLHeadingElement>()
  const grid = useFadeUp<HTMLDivElement>({ stagger: 0.08 })
  return (
    <section className="gutter border-t border-line bg-ink py-24">
      <h2 ref={heading} className="display text-[clamp(40px,5vw,76px)]">
        What we <span className="serif italic">hold to.</span>
      </h2>
      <div ref={grid} data-stagger className="mt-14 grid gap-4 md:grid-cols-2">
        {PRINCIPLES.map(([t, d], i) => (
          <div key={t} className="glass rounded-3xl p-8">
            <p className="eyebrow text-accent">{String(i + 1).padStart(2, '0')}</p>
            <p className="display mt-8 text-[34px]">{t}</p>
            <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-paper/70">{d}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function Numbers() {
  const ref = useFadeUp<HTMLDivElement>({ stagger: 0.1 })
  return (
    <section className="gutter border-t border-line bg-ink py-20">
      <div ref={ref} data-stagger className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4">
        {NUMBERS.map(([v, l]) => (
          <div key={l} className="border-t border-line pt-6">
            <div className="display text-[clamp(44px,5vw,80px)]">{v}</div>
            <div className="mt-2 text-[13px] text-mute">{l}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Timeline() {
  const heading = useSplitReveal<HTMLHeadingElement>()
  const list = useFadeUp<HTMLOListElement>({ stagger: 0.07 })
  return (
    <section className="gutter border-t border-line bg-ink py-24">
      <h2 ref={heading} className="display text-[clamp(40px,5vw,76px)]">
        Five years, <span className="serif italic">one pair.</span>
      </h2>
      <ol ref={list} data-stagger className="mt-14">
        {TIMELINE.map(([y, d]) => (
          <li key={y} className="grid gap-2 border-t border-line py-6 md:grid-cols-12">
            <span className="display text-[28px] text-accent md:col-span-2">{y}</span>
            <span className="max-w-[60ch] text-[16px] leading-relaxed text-paper/80 md:col-span-8">{d}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
