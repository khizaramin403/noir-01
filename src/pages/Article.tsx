import { useLayoutEffect, useRef } from 'react'
import { useParams } from 'react-router'
import { ScrollTrigger } from '../lib/gsap'
import { ARTICLES, articleBySlug, type Block } from '../lib/journal'
import { useFadeUp, useSplitReveal } from '../hooks/useReveal'
import { Footer } from '../ui/Footer'
import { TLink } from '../ui/TLink'
import { Cover } from './Journal'
import NotFound from './NotFound'

export default function Article() {
  const { slug = '' } = useParams()
  const a = articleBySlug(slug)
  if (!a) return <NotFound />
  return <ArticleView key={a.slug} slug={a.slug} />
}

function ArticleView({ slug }: { slug: string }) {
  const a = articleBySlug(slug)!
  const idx = ARTICLES.findIndex((x) => x.slug === slug)
  const next = ARTICLES[(idx + 1) % ARTICLES.length]
  const bar = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const heading = useSplitReveal<HTMLHeadingElement>({ on: 'load', delay: 0.1 })
  const intro = useFadeUp<HTMLDivElement>({ on: 'load', delay: 0.45, stagger: 0.08 })

  // Reading progress across the article body.
  useLayoutEffect(() => {
    const st = ScrollTrigger.create({
      trigger: body.current,
      start: 'top 60%',
      end: 'bottom 60%',
      onUpdate: (s) => {
        if (bar.current) bar.current.style.transform = `scaleX(${s.progress})`
      },
    })
    return () => st.kill()
  }, [])

  return (
    <main className="page">
      <div className="fixed inset-x-0 top-0 z-[55] h-[2px] bg-transparent" aria-hidden="true">
        <div ref={bar} className="h-full origin-left bg-accent" style={{ transform: 'scaleX(0)' }} />
      </div>

      <header className="gutter mx-auto max-w-[1100px] pb-12 pt-36">
        <TLink to="/journal" className="eyebrow hover:text-paper">
          ← Journal
        </TLink>
        <h1 ref={heading} className="display mt-8 text-[clamp(48px,7vw,112px)]">
          {a.title} <span className="serif italic">{a.accent}</span>
        </h1>
        <div ref={intro} data-stagger className="mt-8 grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <p className="max-w-[46ch] text-[clamp(18px,1.6vw,22px)] leading-snug text-paper/80">{a.dek}</p>
          <p className="text-[12px] text-mute">
            {a.category} · {a.date} · {a.read}
          </p>
        </div>
      </header>

      <div className="gutter mx-auto max-w-[1100px]">
        <Cover a={a} big />
      </div>

      <article ref={body} className="gutter mx-auto max-w-[760px] py-20">
        {a.body.map((b, i) => (
          <BlockView key={i} b={b} first={i === 0} />
        ))}
      </article>

      <section className="gutter mx-auto max-w-[1100px] border-t border-line pb-28 pt-12">
        <p className="eyebrow mb-6">Next story</p>
        <TLink to={`/journal/${next.slug}`} className="group grid gap-6 md:grid-cols-2 md:items-center">
          <Cover a={next} />
          <div>
            <h2 className="display text-[clamp(32px,3.6vw,56px)] transition-colors group-hover:text-paper/75">
              {next.title} <span className="serif italic">{next.accent}</span>
            </h2>
            <p className="mt-3 text-[15px] text-paper/70">{next.dek}</p>
          </div>
        </TLink>
      </section>
      <Footer />
    </main>
  )
}

function BlockView({ b, first }: { b: Block; first: boolean }) {
  const ref = useFadeUp<HTMLDivElement>()
  switch (b.type) {
    case 'p':
      return (
        <div ref={ref}>
          <p className={`mb-6 text-[18px] leading-[1.7] text-paper/85 ${first ? 'first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-[72px] first-letter:italic first-letter:leading-[0.8] first-letter:text-accent' : ''}`}>
            {b.text}
          </p>
        </div>
      )
    case 'h':
      return (
        <div ref={ref}>
          <h2 className="display mb-5 mt-14 text-[clamp(28px,3vw,40px)]">{b.text}</h2>
        </div>
      )
    case 'quote':
      return (
        <div ref={ref}>
          <blockquote className="my-14 border-l-2 border-accent pl-6">
            <p className="serif text-[clamp(28px,3.2vw,44px)] italic leading-[1.15]">“{b.text}”</p>
            {b.by && <footer className="mt-4 text-[13px] text-mute">{b.by}</footer>}
          </blockquote>
        </div>
      )
    case 'figure':
      return (
        <div ref={ref}>
          <figure className="glass my-14 rounded-3xl p-8">
            <p className="display text-[clamp(56px,8vw,120px)] text-accent">{b.number}</p>
            <figcaption className="mt-3 max-w-[40ch] text-[14px] text-paper/70">{b.caption}</figcaption>
          </figure>
        </div>
      )
    case 'list':
      return (
        <div ref={ref}>
          <ul className="mb-8 space-y-3">
            {b.items.map((it) => (
              <li key={it} className="flex gap-4 border-t border-line pt-3 text-[16px] text-paper/85">
                <span className="text-accent">—</span>
                {it}
              </li>
            ))}
          </ul>
        </div>
      )
  }
}
