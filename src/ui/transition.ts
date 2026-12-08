import { getLenis, gsap } from '../lib/gsap'

let curtain: HTMLElement | null = null
let busy = false

export function registerCurtain(el: HTMLElement | null) {
  curtain = el
}

const frames = (n: number) =>
  new Promise<void>((resolve) => {
    const step = (i: number) => (i <= 0 ? resolve() : requestAnimationFrame(() => step(i - 1)))
    step(n)
  })

/** Curtain wipes up, route + scene swap underneath, curtain wipes away. */
export async function playTransition(go: () => void, label = '') {
  if (!curtain || busy) {
    go()
    return
  }
  busy = true
  getLenis()?.stop() // no scrolling under the curtain; RouteSync restarts it for scroll pages
  const text = curtain.querySelector<HTMLElement>('[data-curtain-label]')
  if (text) text.textContent = label
  await gsap
    .timeline()
    .set(curtain, { visibility: 'visible', yPercent: 100 })
    .to(curtain, { yPercent: 0, duration: 0.75, ease: 'expo.inOut' })
    .fromTo(text, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }, '-=0.25')
  go()
  window.scrollTo(0, 0)
  // Let the new scene mount and compile its shaders behind the curtain.
  await frames(6)
  await new Promise((r) => setTimeout(r, 180))
  await gsap
    .timeline()
    .to(text, { yPercent: -100, opacity: 0, duration: 0.4, ease: 'expo.in' })
    .to(curtain, { yPercent: -100, duration: 0.85, ease: 'expo.inOut' }, '-=0.1')
    .set(curtain, { visibility: 'hidden' })
  busy = false
}
