import { useState } from 'react'
import { ARTICLES, type Article } from '../lib/journal'
import { useFadeUp, useSplitReveal } from '../hooks/useReveal'
import { Footer } from '../ui/Footer'
import { TLink } from '../ui/TLink'

const CATEGORIES = ['All', 'Design', 'Sound', 'Studio notes'] as const

export default function Journal() {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('All')
  const heading = useSplitReveal<HTMLHeadingElement>({ on: 'load', delay: 0.1 })
  const intro = useFadeUp<HTMLDivElement>({ on: 'load', delay: 0.4 })
  const list = cat === 'All' ? ARTICLES : ARTICLES.filter((a) => a.category === cat)
  const [lead, ...rest] = list

  return (
    <main className="page">
      <section className="gutter pb-16 pt-36">
        <p className="eyebrow mb-5">
          <span className="text-accent">Journal</span> — Notes from the studio
        </p>
        <h1 ref={heading} className="display max-w-[14ch] text-[clamp(48px,7vw,112px)]">
          How it gets <span className="serif italic">made.</span>
        </h1>
        <div ref={intro} className="mt-10 flex flex-wrap items-center justify-between gap-6">
          <p className="lead">Long reads on materials, sound and the people at the bench. Written when there is something worth saying.</p>
          <div role="tablist" aria-label="Category" className="glass flex flex-wrap gap-1 rounded-full p-1">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={cat === c}
                onClick={() => setCat(c)}
                className={`rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${cat === c ? 'bg-paper text-ink' : 'text-paper/70 hover:text-paper'}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="gutter pb-28">
        {lead && <Feature a={lead} />}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {rest.map((a) => (
            <Card key={a.slug} a={a} />
          ))}
        </div>
      </section>
      <Footer />
    </main>
  )
}

export function Cover({ a, big = false }: { a: Article; big?: boolean }) {
  const figure = a.body.find((b) => b.type === 'figure')
  return (
    <div
      className={`relative overflow-hidden rounded-[28px] ${big ? 'aspect-[16/9] md:aspect-[21/9]' : 'aspect-[16/10]'}`}
      style={{ background: `radial-gradient(120% 90% at 70% 20%, ${a.tint} 0%, #0d0d0f 70%)` }}
      aria-hidden="true"
    >
      <div className="absolute inset-0 opacity-[0.045]" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #fff 0 1px, transparent 1px 64px), repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 64px)' }} />
      {figure?.type === 'figure' && (
        <span className={`display absolute bottom-[8%] right-[6%] text-paper/90 ${big ? 'text-[clamp(64px,12vw,200px)]' : 'text-[clamp(48px,7vw,110px)]'}`}>{figure.number}</span>
      )}
      <span className="eyebrow absolute left-6 top-6">{a.category}</span>
    </div>
  )
}

function Meta({ a }: { a: Article }) {
  return (
    <p className="text-[12px] text-mute">
      {a.date} · {a.read}
    </p>
  )
}

function Feature({ a }: { a: Article }) {
  const ref = useFadeUp<HTMLDivElement>({ delay: 0.1 })
  return (
    <div ref={ref}>
    <TLink to={`/journal/${a.slug}`} className="group block">
      <Cover a={a} big />
      <div className="mt-6 grid gap-4 md:grid-cols-2 md:items-end">
        <h2 className="display text-[clamp(36px,4.4vw,68px)] transition-colors group-hover:text-paper/75">
          {a.title} <span className="serif italic">{a.accent}</span>
        </h2>
        <div className="md:pb-2">
          <p className="text-[16px] leading-relaxed text-paper/75">{a.dek}</p>
          <div className="mt-3 flex items-center justify-between">
            <Meta a={a} />
            <span className="text-[13px] underline decoration-line underline-offset-8 group-hover:decoration-paper">Read the story →</span>
          </div>
        </div>
      </div>
    </TLink>
    </div>
  )
}

function Card({ a }: { a: Article }) {
  const ref = useFadeUp<HTMLDivElement>({ delay: 0.1 })
  return (
    <div ref={ref}>
    <TLink to={`/journal/${a.slug}`} className="group glass block rounded-[32px] p-3 pb-6">
      <Cover a={a} />
      <div className="px-3 pt-5">
        <Meta a={a} />
        <h2 className="display mt-2 text-[clamp(28px,2.6vw,40px)] transition-colors group-hover:text-paper/75">
          {a.title} <span className="serif italic">{a.accent}</span>
        </h2>
        <p className="mt-2 text-[15px] text-paper/70">{a.dek}</p>
      </div>
    </TLink>
    </div>
  )
}
