import { useFadeUp, useSplitReveal } from '../hooks/useReveal'
import { Footer } from '../ui/Footer'

const ASSETS: [string, string, string][] = [
  ['Studio HDRIs', 'studio_small_09, wooden_studio_16, monochrome_studio_02, white_studio_04 by Poly Haven', 'CC0'],
  ['Leather texture', 'leather_white by Poly Haven', 'CC0'],
  ['Knit texture', 'cotton_jersey by Poly Haven', 'CC0'],
  ['Headphone model', 'Modelled procedurally in code (lathe, sweep and tube geometry)', 'Original'],
  ['Soundtrack', 'Generative score synthesised live with the Web Audio API', 'Original'],
  ['Typefaces', 'Clash Grotesk, Boska and Switzer by Indian Type Foundry via Fontshare', 'ITF FFL'],
]

const STACK: [string, string][] = [
  ['Rendering', 'three.js r186, React Three Fiber 9, drei'],
  ['Post-processing', 'N8AO ambient occlusion, mipmap bloom, AgX tone mapping, film grain'],
  ['Motion', 'GSAP ScrollTrigger + SplitText, Lenis smooth scroll on one shared ticker'],
  ['Physics', 'Rapier (WASM), lazy-loaded on the 404 page only'],
  ['State', 'Zustand, with configurator state serialised to the URL'],
  ['Shaders', 'Custom GLSL for the audio ring, lookbook distortion and glow'],
]

export default function Credits() {
  const heading = useSplitReveal<HTMLHeadingElement>({ on: 'load', delay: 0.1 })
  const a = useFadeUp<HTMLDListElement>({ on: 'load', delay: 0.4, stagger: 0.05 })
  const b = useFadeUp<HTMLDListElement>({ delay: 0.1, stagger: 0.05 })
  return (
    <main className="page">
      <section className="gutter min-h-[100svh] max-w-[860px] pb-24 pt-36">
        <p className="eyebrow mb-6">Credits &amp; thanks</p>
        <h1 ref={heading} className="display text-[clamp(48px,7vw,112px)]">
          Built on the <span className="serif italic">generosity</span> of others.
        </h1>

        <h2 className="eyebrow mb-4 mt-16">Assets</h2>
        <dl ref={a} data-stagger>
          {ASSETS.map(([k, v, l]) => (
            <div key={k} className="grid gap-1 border-t border-line py-4 md:grid-cols-[180px_1fr_80px] md:gap-6">
              <dt className="text-[14px] font-medium">{k}</dt>
              <dd className="text-[14px] text-paper/70">{v}</dd>
              <dd className="text-[12px] text-accent md:text-right">{l}</dd>
            </div>
          ))}
        </dl>

        <h2 className="eyebrow mb-4 mt-16">Stack</h2>
        <dl ref={b} data-stagger>
          {STACK.map(([k, v]) => (
            <div key={k} className="grid gap-1 border-t border-line py-4 md:grid-cols-[180px_1fr] md:gap-6">
              <dt className="text-[14px] font-medium">{k}</dt>
              <dd className="text-[14px] text-paper/70">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-10 text-[13px] text-mute">
          SONA doesn't exist. It is a fictional brand made for a portfolio, and every product claim and spec here is invented. The work behind the site is real.
        </p>
      </section>
      <Footer />
    </main>
  )
}
