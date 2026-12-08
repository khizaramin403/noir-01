import { useState, type FormEvent } from 'react'
import { TLink } from './TLink'
import { MENU } from '../lib/constants'

export function Footer() {
  return (
    <footer className="page relative overflow-hidden border-t border-line bg-ink">
      <div className="overflow-hidden py-10" aria-hidden="true">
        <div className="marquee-track flex w-max whitespace-nowrap">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex items-center">
              {['Engineered silence', 'Hear everything', 'Nothing else', 'SONA One'].map((t) => (
                <span key={t} className="flex items-center">
                  <span className="display px-8 text-[clamp(56px,9vw,150px)]">{t}</span>
                  <span className="serif text-[clamp(56px,9vw,150px)] italic text-accent">✳</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="gutter grid gap-14 border-t border-line py-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="serif text-[clamp(28px,3vw,44px)] italic leading-[1.05] text-paper/85">A fictional headphone, made with very real care.</p>
          <Newsletter />
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-7">
          {MENU.map((group) => (
            <div key={group.title}>
              <p className="eyebrow mb-4">{group.title}</p>
              <ul className="space-y-2 text-[15px]">
                {group.links.map((l) => (
                  <li key={l.to}>
                    <TLink to={l.to} className="text-paper/70 transition-colors hover:text-paper">
                      {l.label}
                    </TLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="eyebrow mb-4">Small print</p>
            <ul className="space-y-2 text-[15px]">
              <li>
                <TLink to="/legal" className="text-paper/70 transition-colors hover:text-paper">
                  Privacy
                </TLink>
              </li>
              <li>
                <TLink to="/legal?tab=terms" className="text-paper/70 transition-colors hover:text-paper">
                  Terms
                </TLink>
              </li>
              <li>
                <TLink to="/credits" className="text-paper/70 transition-colors hover:text-paper">
                  Credits
                </TLink>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div className="gutter flex flex-col justify-between gap-2 border-t border-line py-6 text-[12px] text-mute sm:flex-row">
        <span>© 2026 SONA is fictional. A portfolio project, so nothing here is for sale.</span>
        <span>Built with React Three Fiber, GSAP and Lenis · Lighting &amp; textures: Poly Haven (CC0)</span>
      </div>
    </footer>
  )
}

function Newsletter() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'done'>('idle')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setState('error')
    setState('done')
  }
  return (
    <form onSubmit={submit} noValidate className="mt-10 max-w-[440px]">
      <label htmlFor="newsletter" className="eyebrow mb-3 block">
        Letters from the studio
      </label>
      {state === 'done' ? (
        <p role="status" className="text-[15px] text-paper/80">
          Thank you. In a real world, the first letter would already be on its way.
        </p>
      ) : (
        <>
          <div className="flex gap-2">
            <input
              id="newsletter"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (state === 'error') setState('idle')
              }}
              aria-invalid={state === 'error'}
              aria-describedby="newsletter-help"
              className="field h-12"
            />
            <button type="submit" className="btn btn-primary shrink-0">
              Sign up
            </button>
          </div>
          <p id="newsletter-help" className={`mt-2 text-[12px] ${state === 'error' ? 'text-[#ff8b8b]' : 'text-mute'}`}>
            {state === 'error' ? 'That email looks a little off.' : 'One letter a month, never more. Demo form: nothing is sent.'}
          </p>
        </>
      )}
    </form>
  )
}
