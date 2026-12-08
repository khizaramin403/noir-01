import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { gsap } from '../lib/gsap'
import { useApp } from '../store/app'

const MIN_TIME = 1600

/** Real asset progress (drei's loading manager), eased so it never jumps. */
export function Preloader() {
  const { progress } = useProgress()
  const setLoaded = useApp((s) => s.setLoaded)
  const [ready, setReady] = useState(false)
  const [gone, setGone] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const counter = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const shown = useRef({ v: 0 })
  const start = useRef(performance.now())
  const leaving = useRef(false)

  useEffect(() => {
    const on = () => setReady(true)
    window.addEventListener('sona:ready', on)
    return () => window.removeEventListener('sona:ready', on)
  }, [])

  useEffect(() => {
    const target = ready ? 100 : Math.min(progress, 96)
    gsap.to(shown.current, {
      v: target,
      duration: ready ? 1.1 : 0.8,
      ease: 'power2.out',
      overwrite: true,
      onUpdate: () => {
        const v = Math.round(shown.current.v)
        if (counter.current) counter.current.textContent = String(v).padStart(3, '0')
        if (bar.current) bar.current.style.transform = `scaleX(${shown.current.v / 100})`
      },
      onComplete: () => {
        if (!ready || leaving.current) return
        leaving.current = true
        const wait = Math.max(0, MIN_TIME - (performance.now() - start.current))
        gsap
          .timeline({ delay: wait / 1000 })
          .to('[data-pre-fade]', { yPercent: -100, autoAlpha: 0, duration: 0.8, ease: 'expo.in', stagger: 0.04 })
          .add(() => setLoaded(), '-=0.1')
          .to(root.current, { clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'expo.inOut' }, '-=0.2')
          .add(() => setGone(true))
      },
    })
  }, [progress, ready, setLoaded])

  if (gone) return null
  return (
    <div
      ref={root}
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className="gutter fixed inset-0 z-[100] flex flex-col justify-between bg-ink py-8"
      style={{ clipPath: 'inset(0 0 0% 0)' }}
    >
      <div className="flex items-start justify-between overflow-hidden">
        <span data-pre-fade className="display text-[22px] tracking-[-0.06em]">
          SONA
        </span>
        <span data-pre-fade className="eyebrow">
          Portfolio project · 2026
        </span>
      </div>

      <div className="overflow-hidden">
        <div data-pre-fade className="flex items-end justify-between gap-6">
          <p className="serif max-w-[16ch] text-[clamp(28px,4vw,56px)] italic leading-[1] text-paper/80">
            Tuning the silence.
          </p>
          <span ref={counter} className="display tabular-nums text-[clamp(96px,18vw,280px)] leading-[0.8]">
            000
          </span>
        </div>
      </div>

      <div className="overflow-hidden">
        <div data-pre-fade>
          <div className="h-px w-full bg-line">
            <div ref={bar} className="h-px w-full origin-left bg-paper" style={{ transform: 'scaleX(0)' }} />
          </div>
          <div className="mt-3 flex justify-between">
            <span className="eyebrow">Setting the lights and the leather</span>
            <span className="eyebrow hidden sm:inline">Best with headphones</span>
          </div>
        </div>
      </div>
    </div>
  )
}
