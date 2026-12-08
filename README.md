# SONA One — immersive 3D product site

A launch microsite for a fictional pair of premium headphones, built as a portfolio piece.
One persistent WebGL canvas, six routes, a scroll-driven cinematic landing page, a real-time configurator, an audio-reactive story page, a live-rendered lookbook and a physics 404.

![SONA One](public/og.jpg)

## Run it

```bash
npm install
```

```bash
npm run dev
```

The HDRIs, textures and fonts are committed, so the site runs straight after install. `npm run assets` re-downloads the Poly Haven files and converts the textures to WebP, and `npm run fonts` re-downloads the Fontshare fonts. `npm run build` type-checks and produces `dist/`, which deploys as a static SPA (a `vercel.json` rewrite is included).

## Pages

| Route | What it shows |
|---|---|
| `/` | Five-chapter scroll story. The camera flies a Catmull-Rom spline, the product explodes into labelled parts, colourways swap live. |
| `/studio` | Configurator: 8 curated looks, 6 parts, 6 materials, 10 colours, 4 HDRI lighting setups. Click a part on the model to edit it. The build is encoded in the URL and can be shared or saved as a PNG render. |
| `/story` | 22k-particle ring driven by live FFT data from a generative Web Audio score, a clipping-plane cutaway of the cups, and a "noise cancelling" sequence where chaos collapses into order. |
| `/lookbook` | Eight cards, each a tiny photo studio rendered once into a texture, shown through a custom distortion shader. Drag, scroll or use the arrow keys. |
| `/listen` | A noise-cancelling lab. Pick a plane, train, café or street, synthesised live with Web Audio, then switch between Off, Transparency and Noise cancelling. The particle field collapses from chaos into a clean ring and the dB meters update. |
| `/specs` | Technical-drawing view with animated dimension lines (front, side, turntable) over a blueprint grid, then the full spec sheet and what is in the box. |
| `/shop` | Accessories on a 3D turntable: travel case, cushions, braided cable, a stand with the headphones resting on it, and the knit canopy. Every item is modelled in code. Colour variants, add to bag, and a slide-over bag with a free-shipping bar, saved in localStorage. |
| `/journal`, `/journal/:slug` | Editorial index with category filters and three full articles, with drop caps, pull quotes, figures and a reading-progress bar. |
| `/support` | Searchable, filterable FAQ with accordions, a quick-start guide, repairs, and a contact form. |
| `/about` | Brand story, principles, numbers and a timeline over a slowly breathing exploded model. |
| `/legal` | Privacy, terms and cookies in plain language, and honest about the demo. |
| `/preorder` | Frosted-glass form over a live scene with a refractive transmission ring. Includes anything in the bag. Client-side validation only; nothing is sent. |
| `*` | 404 with Rapier physics. Click to toss everything. |

## How it works

- **One canvas for the whole app.** Fourteen routes share a single `<Canvas>` that never unmounts. A Zustand store tells it which scene to show, so route changes never recreate the WebGL context or re-upload textures. A curtain transition hides the swap while shaders compile.
- **Scroll without jitter.** Lenis is driven by GSAP's ticker (one RAF loop). ScrollTrigger writes progress into a plain mutable object that scenes read inside `useFrame`, so scrolling never causes a React re-render. Cameras use frame-rate-independent damping.
- **A procedural model.** The headphones are built in code: lathed cups and caps, a superellipse cross-section swept along an elliptical arch for the headband, tube-geometry yokes, and internal driver parts for the exploded view. Every part has a clean name, which makes the configurator and exploded view trivial.
- **Realism from lighting, not polygons.** Poly Haven studio HDRIs plus art-directed Lightformers baked into the same environment map, `MeshPhysicalMaterial` with clearcoat, sheen and anisotropy, a reflective floor that dissolves into the background, contact shadows, N8AO ambient occlusion, mipmap bloom and AgX tone mapping.
- **Material swaps feel physical.** Each part owns one material; changes tween colour, roughness, metalness and sheen with GSAP instead of swapping materials.
- **Audio without assets.** The soundtrack is synthesised live (pad, sub, kick, hats at 96 BPM), and so are the Listen page's environments: brown-noise engine drone, rail clacks, café murmur with cup clinks, and passing cars. Noise-cancelling mode is a gain drop plus a rising high-pass, the way real ANC removes lows first. An `AnalyserNode` feeds bass, mid and high bands into shader uniforms. With sound off, a synthetic pulse keeps the visuals alive.
- **Accessories modelled in code.** A pebble case with a zip seam, a braided cable coiled along a Catmull-Rom path, a milled stand with the headphones resting on it. Flat items sway instead of spinning, so they never turn edge-on.
- **Performance tiers.** The GPU name picks a starting tier (integrated GPUs start on `mid`), and drei's `PerformanceMonitor` steps down at runtime. Tiers control DPR, MSAA, ambient occlusion, bloom resolution, reflector resolution, particle count and the transmission ring. Force one with `?tier=high|mid|low`.
- **Accessible by default.** All copy is real DOM text. The canvas is `aria-hidden`. Configurator controls are radio groups and tabs. `prefers-reduced-motion` disables smooth scroll, idle motion and the camera intro. The custom cursor only appears on fine pointers.

## Numbers

| Item | Size |
|---|---|
| Main JS bundle | ~567 kB gzip |
| Rapier physics (404 only, lazy) | ~851 kB gzip |
| HDRIs (4 × 1k, one loaded up front) | 1.4–1.6 MB each |
| Textures (4 × 1k WebP) | 0.79 MB total, down from 2.8 MB JPG |
| 3D model | 0 bytes: generated at runtime |

## Stack

React 19, three.js r186, React Three Fiber 9, drei 10, @react-three/postprocessing 3, @react-three/rapier 2, GSAP 3 (ScrollTrigger, SplitText), Lenis, Zustand, React Router, Tailwind CSS 4, Vite, TypeScript.

## Project layout

```
src/
  app/        router shell and route → scene sync
  canvas/     Experience (the one Canvas), scenes, model, materials, effects, lighting
  pages/      DOM for each route
  ui/         nav, cursor, preloader, curtain transition, footer
  hooks/      SplitText reveals, magnetic buttons
  lib/        GSAP + Lenis setup, audio engine, shared scroll state
  store/      app state and configurator (with URL serialisation)
scripts/      asset download + WebP conversion, OG image
```

## Credits

- HDRIs `studio_small_09`, `wooden_studio_16`, `monochrome_studio_02`, `white_studio_04` and textures `leather_white`, `cotton_jersey` by [Poly Haven](https://polyhaven.com), CC0.
- Clash Grotesk (display), Boska (serif accents) and Switzer (text) by Indian Type Foundry via [Fontshare](https://www.fontshare.com), free for commercial use under the ITF Free Font License. Self-hosted; re-download with `npm run fonts`.
- SONA is a fictional brand. Product specifications are invented.

## Ideas for next steps

- Swap in a scanned or modelled GLB (the part names in `SonaOne.tsx` are the only contract).
- WebGPU renderer with TSL post-processing and a WebGL fallback.
- KTX2 textures and a compressed HDRI for faster first load.
- A real pre-order backend.
