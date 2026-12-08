import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { gsap } from '../lib/gsap'
import { HDRIS, type EnvId } from '../lib/constants'
import { audio } from '../lib/audio'
import { useApp } from '../store/app'
import {
  COLORS,
  configFromSearch,
  configToSearch,
  LOOK_IDS,
  LOOKS,
  MATERIALS,
  matchLook,
  PART_ORDER,
  PARTS,
  priceOf,
  useConfigurator,
} from '../store/configurator'
import { TLink } from '../ui/TLink'
import { LookSwatch } from './Home'
import { setCursor } from '../ui/cursorBus'

export default function Studio() {
  const location = useLocation()
  const setStage = useApp((s) => s.setStudioStage)
  const setConfig = useConfigurator((s) => s.setConfig)
  const config = useConfigurator((s) => s.config)

  // URL → config on entry, config → URL afterwards (shareable builds)
  useEffect(() => {
    const fromUrl = configFromSearch(location.search)
    if (fromUrl) setConfig(fromUrl)
    useConfigurator.getState().setFocus('overview')
  }, [])
  useEffect(() => {
    window.history.replaceState(window.history.state, '', `/studio${configToSearch(config)}`)
  }, [config])

  const stageRef = useCallback((el: HTMLDivElement | null) => setStage(el), [setStage])

  return (
    <main className="page fixed inset-0 flex flex-col md:flex-row">
      <h1 className="sr-only">Build your SONA One</h1>
      <div
        ref={stageRef}
        data-lenis-prevent
        className="relative min-h-0 flex-1 touch-none"
        onPointerEnter={() => setCursor('Drag')}
        onPointerLeave={() => setCursor(null)}
      >
        <StageToolbar />
      </div>
      <Panel />
    </main>
  )
}

function StageToolbar() {
  const autoRotate = useConfigurator((s) => s.autoRotate)
  const setAutoRotate = useConfigurator((s) => s.setAutoRotate)
  const setFocus = useConfigurator((s) => s.setFocus)
  const requestCapture = useConfigurator((s) => s.requestCapture)
  const [copied, setCopied] = useState(false)

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.prompt('Copy this link', window.location.href)
    }
  }

  const btn = 'btn btn-ghost h-9 shrink-0 px-3 text-[11px] md:h-10 md:px-4 md:text-[12px]'
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4 md:bottom-8">
      <div className="glass no-scrollbar pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1">
        <button type="button" className={btn} aria-pressed={autoRotate} onClick={() => setAutoRotate(!autoRotate)}>
          <span className={`h-1.5 w-1.5 rounded-full ${autoRotate ? 'bg-accent' : 'bg-paper/30'}`} />
          Turntable
        </button>
        <button type="button" className={btn} onClick={() => setFocus('overview')}>
          Reset view
        </button>
        <button type="button" className={btn} onClick={requestCapture}>
          Save a photo
        </button>
        <button type="button" className={btn} onClick={share} aria-live="polite">
          {copied ? 'Link copied' : 'Share your pair'}
        </button>
      </div>
    </div>
  )
}

function Price({ value }: { value: number }) {
  const el = useRef<HTMLSpanElement>(null)
  const shown = useRef({ v: value })
  useEffect(() => {
    gsap.to(shown.current, {
      v: value,
      duration: 0.8,
      ease: 'power3.out',
      onUpdate: () => {
        if (el.current) el.current.textContent = `$${Math.round(shown.current.v)}`
      },
    })
  }, [value])
  return (
    <span ref={el} className="tabular-nums">
      ${value}
    </span>
  )
}

function Panel() {
  const config = useConfigurator((s) => s.config)
  const env = useConfigurator((s) => s.env)
  const activePart = useConfigurator((s) => s.activePart)
  const setActivePart = useConfigurator((s) => s.setActivePart)
  const setPart = useConfigurator((s) => s.setPart)
  const setLook = useConfigurator((s) => s.setLook)
  const setEnv = useConfigurator((s) => s.setEnv)
  const panel = useRef<HTMLElement>(null)
  const partSection = useRef<HTMLDivElement>(null)
  const current = config[activePart]
  const look = matchLook(config)
  const def = PARTS[activePart]

  useEffect(() => {
    if (!panel.current) return
    gsap.fromTo(
      panel.current.querySelectorAll('[data-panel-item]'),
      { autoAlpha: 0, y: 24 },
      { autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.9, ease: 'expo.out', delay: 0.5 },
    )
  }, [])

  useEffect(() => {
    if (!partSection.current) return
    gsap.fromTo(partSection.current.children, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, stagger: 0.04, duration: 0.5, ease: 'power3.out' })
  }, [activePart])

  const click = (f: () => void, freq = 1200) => () => {
    f()
    audio.blip(freq)
  }

  return (
    <aside
      ref={panel}
      data-lenis-prevent
      aria-label="Configuration"
      className="no-scrollbar glass relative z-10 h-[46svh] w-full shrink-0 overflow-y-auto rounded-t-3xl border-b-0 px-5 pb-8 pt-5 md:h-full md:w-[420px] md:rounded-none md:border-y-0 md:border-r-0 md:px-8 md:pt-28"
    >
      <div data-panel-item className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Studio</p>
          <h2 className="display mt-2 text-[34px] md:text-[40px]">
            SONA <span className="serif italic">One</span>
          </h2>
        </div>
        <div className="text-right">
          <p className="eyebrow">{look ? LOOKS[look].label : 'Your own'}</p>
          <p className="display mt-2 text-[28px]">
            <Price value={priceOf(config)} />
          </p>
        </div>
      </div>

      {/* Curated looks */}
      <section data-panel-item className="mt-8">
        <h3 className="eyebrow mb-3">Colourways</h3>
        <div role="radiogroup" aria-label="Colourway" className="grid grid-cols-4 gap-2">
          {LOOK_IDS.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={look === id}
              onClick={click(() => setLook(id))}
              className={`flex flex-col items-center gap-2 rounded-2xl border p-2.5 text-[11px] transition-colors ${
                look === id ? 'border-paper/60 bg-paper/10' : 'border-line hover:border-paper/30'
              }`}
            >
              <LookSwatch id={id} size={30} />
              {LOOKS[id].label}
            </button>
          ))}
        </div>
      </section>

      {/* Part tabs */}
      <section data-panel-item className="mt-8">
        <h3 className="eyebrow mb-3">Piece by piece</h3>
        <div role="tablist" aria-label="Parts" className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
          {PART_ORDER.map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={activePart === p}
              onClick={click(() => setActivePart(p), 1500)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-[12px] font-medium transition-colors ${
                activePart === p ? 'bg-paper text-ink' : 'bg-paper/5 text-paper/70 hover:text-paper'
              }`}
            >
              {PARTS[p].label}
            </button>
          ))}
        </div>

        <div ref={partSection} role="tabpanel" aria-label={def.label} className="mt-5 space-y-5">
          <div role="radiogroup" aria-label={`${def.label} material`} className="grid gap-2">
            {def.materials.map((m) => {
              const premium = def.premium[m]
              const active = current.material === m
              return (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={click(() => setPart(activePart, { material: m }))}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition-colors ${
                    active ? 'border-paper/60 bg-paper/10' : 'border-line hover:border-paper/30'
                  }`}
                >
                  <span>
                    <span className="block text-[14px] font-medium">{MATERIALS[m].label}</span>
                    <span className="block text-[12px] text-mute">{MATERIALS[m].note}</span>
                  </span>
                  <span className="text-[12px] text-mute">{premium ? `+$${premium}` : 'Included'}</span>
                </button>
              )
            })}
          </div>

          <div>
            <p className="mb-3 text-[12px] text-mute">
              Colour · <span className="text-paper">{COLORS[current.color].label}</span>
            </p>
            <div role="radiogroup" aria-label={`${def.label} colour`} className="flex flex-wrap gap-2.5">
              {def.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={current.color === c}
                  aria-label={COLORS[c].label}
                  title={COLORS[c].label}
                  onClick={click(() => setPart(activePart, { color: c }), 1800)}
                  className={`h-9 w-9 rounded-full ring-offset-2 ring-offset-ink transition-all duration-300 ${
                    current.color === c ? 'scale-110 ring-2 ring-paper' : 'ring-1 ring-white/15 hover:scale-105'
                  }`}
                  style={{ background: COLORS[c].hex }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Lighting */}
      <section data-panel-item className="mt-8">
        <h3 className="eyebrow mb-3">Lighting</h3>
        <div role="radiogroup" aria-label="Lighting environment" className="grid grid-cols-2 gap-2">
          {(Object.keys(HDRIS) as EnvId[]).map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={env === id}
              onClick={click(() => setEnv(id), 900)}
              className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-[12px] transition-colors ${
                env === id ? 'border-paper/60 bg-paper/10' : 'border-line hover:border-paper/30'
              }`}
            >
              <span className="h-5 w-5 rounded-full ring-1 ring-white/20" style={{ background: HDRIS[id].background }} />
              {HDRIS[id].label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-mute">Tap any part of the headphones to change it. Studio lighting by Poly Haven (CC0).</p>
      </section>

      <div data-panel-item className="sticky bottom-0 -mx-5 mt-8 bg-gradient-to-t from-ink-2 via-ink-2/90 to-transparent px-5 pb-1 pt-6 md:-mx-8 md:px-8">
        <TLink to="/preorder" className="btn btn-primary w-full justify-between">
          <span>Reserve this pair</span>
          <span className="tabular-nums">${priceOf(config)}</span>
        </TLink>
      </div>
    </aside>
  )
}
