import { useLocation, useNavigate } from 'react-router'
import { useFadeUp, useSplitReveal } from '../hooks/useReveal'
import { Footer } from '../ui/Footer'

type Tab = 'privacy' | 'terms' | 'cookies'

const CONTENT: Record<Tab, { title: string; updated: string; sections: [string, string][] }> = {
  privacy: {
    title: 'Privacy',
    updated: 'Updated September 2026',
    sections: [
      ['The short version', 'This website collects nothing about you. There are no analytics, no trackers and no accounts. SONA is a fictional brand, and this site is a portfolio project.'],
      ['Forms', 'The pre-order, newsletter and support forms check what you type so the page can respond, then stop there. Nothing is sent to a server, stored, or shared.'],
      ['Your bag', 'Items you add to the bag are saved in your own browser (localStorage) so they are still there when you come back. They never leave your device. Clearing your browser data removes them.'],
      ['Sound', 'The Listen page makes sound in your browser with the Web Audio API. It never asks for, or uses, your microphone.'],
      ['Fonts and assets', 'Fonts, images and 3D lighting files are served from this site itself, so loading a page does not tell a third party you visited.'],
    ],
  },
  terms: {
    title: 'Terms',
    updated: 'Updated September 2026',
    sections: [
      ['Nothing is for sale', 'SONA and SONA One do not exist. Prices, specifications and shipping dates are part of the design, not an offer. No order you place here is real, and no payment is ever taken.'],
      ['Using this site', 'You are welcome to look around, take screenshots and share links. The code is public on GitHub for anyone who wants to see how it was made.'],
      ['Third-party work', 'Studio lighting and textures come from Poly Haven under CC0. Typefaces come from Fontshare under the ITF Free Font License. Full details are on the credits page.'],
    ],
  },
  cookies: {
    title: 'Cookies',
    updated: 'Updated September 2026',
    sections: [
      ['None', 'This site sets no cookies. That is why you did not see a banner asking you to accept any.'],
      ['Local storage', 'The only thing stored is your bag, in your browser, as described in the privacy notes.'],
    ],
  },
}

export default function Legal() {
  const { search } = useLocation()
  const navigate = useNavigate()
  const param = new URLSearchParams(search).get('tab') as Tab | null
  const tab: Tab = param && param in CONTENT ? param : 'privacy'
  const heading = useSplitReveal<HTMLHeadingElement>({ on: 'load', delay: 0.1 })
  const body = useFadeUp<HTMLDivElement>({ on: 'load', delay: 0.35 })
  const doc = CONTENT[tab]

  return (
    <main className="page">
      <section className="gutter mx-auto max-w-[900px] pb-28 pt-36">
        <p className="eyebrow mb-5">
          <span className="text-accent">Legal</span> — In plain words
        </p>
        <h1 ref={heading} className="display text-[clamp(48px,7vw,104px)]">
          The small <span className="serif italic">print.</span>
        </h1>

        <div ref={body}>
          <div role="tablist" aria-label="Document" className="glass mt-10 inline-flex gap-1 rounded-full p-1">
            {(Object.keys(CONTENT) as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => navigate(t === 'privacy' ? '/legal' : `/legal?tab=${t}`, { replace: true })}
                className={`rounded-full px-5 py-2.5 text-[13px] font-medium transition-colors ${tab === t ? 'bg-paper text-ink' : 'text-paper/70 hover:text-paper'}`}
              >
                {CONTENT[t].title}
              </button>
            ))}
          </div>

          <article className="mt-12" role="tabpanel" aria-label={doc.title}>
            <p className="text-[12px] text-mute">{doc.updated}</p>
            {doc.sections.map(([h, p]) => (
              <div key={h} className="grid gap-3 border-t border-line py-8 md:grid-cols-[220px_1fr] md:gap-10">
                <h2 className="text-[16px] font-medium">{h}</h2>
                <p className="text-[16px] leading-relaxed text-paper/80">{p}</p>
              </div>
            ))}
          </article>
        </div>
      </section>
      <Footer />
    </main>
  )
}
