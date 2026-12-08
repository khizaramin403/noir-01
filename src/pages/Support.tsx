import { useId, useMemo, useState, type FormEvent } from 'react'
import { useFadeUp, useSplitReveal } from '../hooks/useReveal'
import { Footer } from '../ui/Footer'
import { TLink } from '../ui/TLink'

type Topic = 'Getting started' | 'Battery & charging' | 'Noise cancelling' | 'Care & repairs' | 'Orders & shipping'

const FAQ: { topic: Topic; q: string; a: string }[] = [
  { topic: 'Getting started', q: 'How do I pair SONA One for the first time?', a: 'Lift them out of the case and they switch on, ready to pair. Choose SONA One in your phone’s Bluetooth list. To pair another device later, hold the button on the left cup for three seconds until the light pulses white.' },
  { topic: 'Getting started', q: 'Can they connect to two devices at once?', a: 'Yes. SONA One stays connected to two devices, like your phone and laptop. Sound follows whichever one starts playing.' },
  { topic: 'Getting started', q: 'How do the touch controls work?', a: 'Tap the right cap to play or pause. Swipe up or down to change the volume, forward or back to skip. Hold for your voice assistant.' },
  { topic: 'Battery & charging', q: 'How long does the battery last?', a: 'About 40 hours with noise cancelling on, and 60 hours with it off. That is roughly a working week of commutes and calls.' },
  { topic: 'Battery & charging', q: 'Can I listen while it charges?', a: 'Yes. Over the USB-C cable you can listen, charge and get lossless audio all at once.' },
  { topic: 'Battery & charging', q: 'What happens when the battery wears out?', a: 'For five years we will replace it for you, free. After that it is a small fixed price. The headphones should outlast several batteries.' },
  { topic: 'Noise cancelling', q: 'Why can I still hear voices with noise cancelling on?', a: 'Steady, low sounds like engines are the easiest to cancel. Voices change too quickly, so the cushions do most of that work. You will hear people as a soft murmur rather than words.' },
  { topic: 'Noise cancelling', q: 'My ears feel pressure with some headphones. Will these?', a: 'We tuned SONA One to stop just short of the point where most people feel that pressure. If you are sensitive to it, lower the strength in the app.' },
  { topic: 'Noise cancelling', q: 'What does Transparency mode do?', a: 'It plays the room back to you through the outside microphones, so you can talk to someone or hear an announcement without taking them off.' },
  { topic: 'Care & repairs', q: 'How do I clean the cushions?', a: 'Wipe the leather with a soft, slightly damp cloth. The knit canopy cover can go in a washing bag on a cool cycle. Let everything dry before you wear them.' },
  { topic: 'Care & repairs', q: 'How do I replace the cushions?', a: 'Pull the old cushion straight off; it is held by magnets. Line up the new one and let it click into place. Send the old pair back and we will recycle the foam.' },
  { topic: 'Care & repairs', q: 'What does the warranty cover?', a: 'Two years for anything that goes wrong on its own. The battery has its own five-year service promise.' },
  { topic: 'Orders & shipping', q: 'When will pre-orders ship?', a: 'Early 2027, in the order reservations were made. We will write before your pair leaves the studio.' },
  { topic: 'Orders & shipping', q: 'Can I return them?', a: 'You have 30 days to decide. If they are not right, send them back in the case and we will refund you in full.' },
]

const TOPICS: Topic[] = ['Getting started', 'Battery & charging', 'Noise cancelling', 'Care & repairs', 'Orders & shipping']

export default function Support() {
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState<Topic | 'All'>('All')
  const heading = useSplitReveal<HTMLHeadingElement>({ on: 'load', delay: 0.1 })
  const intro = useFadeUp<HTMLDivElement>({ on: 'load', delay: 0.4 })

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return FAQ.filter((f) => (topic === 'All' || f.topic === topic) && (!q || `${f.q} ${f.a}`.toLowerCase().includes(q)))
  }, [query, topic])

  return (
    <main className="page">
      <section className="gutter pb-16 pt-36">
        <p className="eyebrow mb-5">
          <span className="text-accent">Support</span> — We are here
        </p>
        <h1 ref={heading} className="display max-w-[12ch] text-[clamp(48px,7vw,112px)]">
          How can we <span className="serif italic">help?</span>
        </h1>
        <div ref={intro} className="mt-10 max-w-[720px]">
          <label htmlFor="support-search" className="sr-only">
            Search help articles
          </label>
          <div className="relative">
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4 4" strokeLinecap="round" />
            </svg>
            <input
              id="support-search"
              type="search"
              placeholder="Try “battery” or “pairing”"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="field h-16 rounded-full pl-14 text-[17px]"
            />
          </div>
          <div role="tablist" aria-label="Topic" className="mt-4 flex flex-wrap gap-2">
            {(['All', ...TOPICS] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={topic === t}
                onClick={() => setTopic(t)}
                className={`rounded-full border px-4 py-2 text-[13px] transition-colors ${topic === t ? 'border-paper/60 bg-paper/10' : 'border-line text-paper/70 hover:border-paper/30'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="gutter grid gap-12 border-t border-line bg-ink/80 py-20 backdrop-blur-sm lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="eyebrow mb-4">
            {results.length} {results.length === 1 ? 'answer' : 'answers'}
            {query && ` for “${query}”`}
          </h2>
          <div>
            {results.map((f) => (
              <Accordion key={f.q} q={f.q} a={f.a} topic={f.topic} />
            ))}
            {results.length === 0 && (
              <p className="border-t border-line py-8 text-[15px] text-paper/70">Nothing matched that. Try a simpler word, or write to us below.</p>
            )}
          </div>
        </div>
        <aside className="space-y-4 lg:col-span-5">
          <QuickStart />
          <div className="glass rounded-3xl p-7">
            <p className="eyebrow text-accent">Repairs</p>
            <p className="display mt-4 text-[28px]">
              Made to be <span className="serif italic">opened.</span>
            </p>
            <p className="mt-3 text-[14px] text-paper/70">Cushions, canopy and battery all come out. Replacements live in the shop, and the battery is on us for five years.</p>
            <TLink to="/shop" className="btn btn-ghost mt-6">
              Replacement parts
            </TLink>
          </div>
        </aside>
      </section>

      <Contact />
      <Footer />
    </main>
  )
}

function Accordion({ q, a, topic }: { q: string; a: string; topic: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="border-t border-line">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex w-full items-start justify-between gap-6 py-5 text-left">
          <span>
            <span className="block text-[11px] uppercase tracking-[0.14em] text-mute">{topic}</span>
            <span className="mt-1 block text-[17px] font-medium">{q}</span>
          </span>
          <span className={`mt-4 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line transition-transform duration-500 ${open ? 'rotate-45' : ''}`} aria-hidden="true">
            +
          </span>
        </button>
      </h3>
      <div id={id} role="region" className={`grid transition-[grid-template-rows] duration-500 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <p className="overflow-hidden pr-12 text-[15px] leading-relaxed text-paper/75">
          <span className="block pb-6">{a}</span>
        </p>
      </div>
    </div>
  )
}

function QuickStart() {
  const steps = [
    ['Wake', 'Lift them out of the case. They switch on by themselves.'],
    ['Pair', 'Choose SONA One in your Bluetooth list.'],
    ['Wear', 'Put them on. Noise cancelling starts by itself.'],
  ]
  return (
    <div className="glass rounded-3xl p-7">
      <p className="eyebrow text-accent">Quick start</p>
      <ol className="mt-5 space-y-4">
        {steps.map(([t, d], i) => (
          <li key={t} className="flex gap-4">
            <span className="display grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-[15px]">{i + 1}</span>
            <span>
              <span className="block text-[15px] font-medium">{t}</span>
              <span className="block text-[14px] text-paper/70">{d}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Contact() {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const heading = useSplitReveal<HTMLHeadingElement>()
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const email = String(data.get('email') ?? '')
    const message = String(data.get('message') ?? '')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError('That email looks a little off.')
    if (message.trim().length < 10) return setError('Tell us a little more, so we can actually help.')
    setError('')
    setSent(true)
  }
  return (
    <section className="gutter grid gap-12 border-t border-line bg-ink py-24 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <h2 ref={heading} className="display text-[clamp(40px,5vw,72px)]">
          Still stuck? <span className="serif italic">Write to us.</span>
        </h2>
        <p className="lead mt-5">A real person reads every message. Most get an answer within a day.</p>
      </div>
      <div className="lg:col-span-6 lg:col-start-7">
        {sent ? (
          <div role="status" className="glass rounded-3xl p-8">
            <p className="eyebrow text-accent">Received</p>
            <p className="display mt-4 text-[32px]">Thank you.</p>
            <p className="mt-3 text-[15px] text-paper/75">This is a demo form, so the message stayed on this page. In a real world, someone would already be reading it.</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="c-name" className="mb-2 block text-[12px] text-mute">
                  Your name
                </label>
                <input id="c-name" name="name" autoComplete="name" className="field" />
              </div>
              <div>
                <label htmlFor="c-email" className="mb-2 block text-[12px] text-mute">
                  Email
                </label>
                <input id="c-email" name="email" type="email" autoComplete="email" className="field" />
              </div>
            </div>
            <div>
              <label htmlFor="c-topic" className="mb-2 block text-[12px] text-mute">
                What is it about?
              </label>
              <select id="c-topic" name="topic" className="field appearance-none">
                {TOPICS.map((t) => (
                  <option key={t} className="bg-ink-2">
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="c-message" className="mb-2 block text-[12px] text-mute">
                Message
              </label>
              <textarea id="c-message" name="message" rows={5} className="field h-auto py-4" />
            </div>
            {error && (
              <p role="alert" className="text-[13px] text-[#ff8b8b]">
                {error}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-[12px] text-mute">Demo form: nothing you type leaves this page.</p>
              <button type="submit" className="btn btn-primary">
                Send message
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
