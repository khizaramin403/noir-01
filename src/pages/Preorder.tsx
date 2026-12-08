import { useRef, useState, type FormEvent } from 'react'
import { gsap } from '../lib/gsap'
import { useApp } from '../store/app'
import { LOOK_IDS, LOOKS, matchLook, priceOf, useConfigurator, type LookId, type ProductConfig } from '../store/configurator'
import { useFadeUp, useSplitReveal } from '../hooks/useReveal'
import { LookSwatch } from './Home'
import { TLink } from '../ui/TLink'
import { audio } from '../lib/audio'
import { cartTotal, useCart } from '../store/cart'
import { accessoryById } from '../lib/products'

type Errors = Partial<Record<'name' | 'email', string>>

export default function Preorder() {
  const config = useConfigurator((s) => s.config)
  const setLook = useConfigurator((s) => s.setLook)
  const celebrate = useApp((s) => s.celebrate)
  const current = matchLook(config)
  const bag = useCart((s) => s.lines)
  const clearBag = useCart((s) => s.clear)
  const total = priceOf(config as ProductConfig) + cartTotal(bag)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const card = useRef<HTMLDivElement>(null)
  const heading = useSplitReveal<HTMLHeadingElement>({ on: 'load', delay: 0.1 })
  const body = useFadeUp<HTMLDivElement>({ on: 'load', delay: 0.35, stagger: 0.06 })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Errors = {}
    if (name.trim().length < 2) next.name = 'We need a name to hold it under.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) next.email = 'That email looks a little off.'
    setErrors(next)
    if (Object.keys(next).length) {
      gsap.fromTo(card.current, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' })
      audio.blip(300)
      return
    }
    setState('sending')
    // Demo only: nothing is sent anywhere.
    window.setTimeout(() => {
      setState('done')
      clearBag()
      celebrate()
      audio.blip(1760)
    }, 900)
  }

  return (
    <main className="page gutter flex min-h-[100svh] items-center pb-12 pt-28">
      <div ref={card} className="glass w-full max-w-[520px] rounded-3xl p-6 md:p-9">
        {state === 'done' ? (
          <div role="status">
            <p className="eyebrow text-accent">Reserved</p>
            <h1 className="display mt-4 text-[clamp(40px,5vw,64px)]">
              You're on the list, <span className="serif italic">{name.trim().split(' ')[0]}.</span>
            </h1>
            <p className="lead mt-4">
              A small note: NOIR-01 is a concept showcase demo, so no email is sent and no payment is taken. If it were real, you'd be first in line.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <TLink to="/" className="btn btn-primary">
                Back to the start
              </TLink>
              <TLink to="/lookbook" className="btn btn-ghost">
                Browse the lookbook
              </TLink>
            </div>
          </div>
        ) : (
          <>
            <h1 ref={heading} className="display text-[clamp(40px,5vw,68px)]">
              Reserve <span className="serif italic">your pair.</span>
            </h1>
            <div ref={body} data-stagger>
              <p className="lead mt-4">Arriving early 2027. Pay nothing now, change your mind any time.</p>

              <form onSubmit={submit} noValidate className="mt-8 space-y-4">
                <div>
                  <label htmlFor="name" className="mb-2 block text-[12px] text-mute">
                    Your name
                  </label>
                  <input
                    id="name"
                    className="field"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? 'name-err' : undefined}
                    placeholder="Ada Lovelace"
                  />
                  {errors.name && (
                    <p id="name-err" className="mt-1.5 text-[12px] text-[#ff8b8b]">
                      {errors.name}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="email" className="mb-2 block text-[12px] text-mute">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    className="field"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'email-err' : undefined}
                    placeholder="ada@example.com"
                  />
                  {errors.email && (
                    <p id="email-err" className="mt-1.5 text-[12px] text-[#ff8b8b]">
                      {errors.email}
                    </p>
                  )}
                </div>

                <fieldset>
                  <legend className="mb-2 block text-[12px] text-mute">Colourway</legend>
                  <div className="grid grid-cols-4 gap-2">
                    {LOOK_IDS.map((id: LookId) => (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={current === id}
                        onClick={() => {
                          setLook(id)
                          audio.blip(1200)
                        }}
                        className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2 text-[11px] transition-colors ${
                          current === id ? 'border-paper/60 bg-paper/10' : 'border-line hover:border-paper/30'
                        }`}
                      >
                        <LookSwatch id={id} size={24} />
                        {LOOKS[id].label}
                      </button>
                    ))}
                  </div>
                  {!current && (
                    <p className="mt-2 text-[12px] text-mute">
                      Using the pair you built in the{' '}
                      <TLink to="/studio" className="text-paper underline underline-offset-4">
                        Studio
                      </TLink>
                      .
                    </p>
                  )}
                </fieldset>

                <div className="rounded-2xl border border-line p-4 text-[13px]">
                  <div className="flex justify-between">
                    <span>NOIR-01 · {current ? LOOKS[current].label : 'your build'}</span>
                    <span className="tabular-nums">${priceOf(config as ProductConfig)}</span>
                  </div>
                  {bag.map((l) => {
                    const item = accessoryById(l.id)
                    const v = item.variants.find((x) => x.id === l.variant) ?? item.variants[0]
                    return (
                      <div key={l.key} className="mt-2 flex justify-between text-paper/75">
                        <span>
                          {item.name} · {v.label}
                          {l.qty > 1 && ` × ${l.qty}`}
                        </span>
                        <span className="tabular-nums">${item.price * l.qty}</span>
                      </div>
                    )
                  })}
                  <div className="mt-3 flex justify-between border-t border-line pt-3 text-mute">
                    <span>Shipping</span>
                    <span>{total >= 100 ? 'Free' : '$9'}</span>
                  </div>
                </div>

                <button type="submit" disabled={state === 'sending'} className="btn btn-primary mt-4 w-full justify-between disabled:opacity-60">
                  <span>{state === 'sending' ? 'Setting it aside…' : 'Reserve my pair'}</span>
                  <span className="tabular-nums">${total}</span>
                </button>
                <p className="text-center text-[11px] text-mute">Just a demo. Nothing you type ever leaves this page.</p>
              </form>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
