# SONA — Immersive 3D Product Site (Project Plan)

> A fictional premium audio brand. One hero product ("SONA One" headphones), five pages, one persistent WebGL canvas, cinematic scroll-driven 3D, a real-time configurator, and an audio-reactive story page.
> Built with React Three Fiber on top of three.js, animated with GSAP + Lenis, using only free/CC0 assets.
>
> Plan written 2026-09-26. Everything below (versions, licences, asset sources) was verified on that date.

> **Build notes (2026-09-26), where the implementation differs from this plan:**
> - The hero model is procedural (built in code) instead of a Sketchfab download, because Sketchfab requires a signed-in account. A GLB can still be dropped in later.
> - The soundtrack is generated live with the Web Audio API instead of a Pixabay track, so there is no audio file to license.
> - The gallery became a *lookbook* of the product's own colourways rendered live in WebGL, instead of stock photos of other brands.
> - Fonts are Clash Grotesk + Boska + Switzer from Fontshare, self-hosted.
> - Installed versions came in newer than planned: React 19.3, React Router 8, Vite 8, TypeScript 7. All peer ranges are satisfied.

---

## 0. TL;DR — what you will ship

| Page | Route | The "wow" | Core tech |
|---|---|---|---|
| Landing | `/` | Scroll-driven camera flying around the product through 5 chapters; exploded view; text reveals | ScrollTrigger-scrubbed camera path, GSAP SplitText, post-FX |
| Studio (configurator) | `/studio` | Swap materials/colours live, switch lighting environments, share config via URL, download a render | Zustand, MeshPhysicalMaterial, HDRI presets, MeshReflectorMaterial |
| Story (technology) | `/story` | Pinned sections; audio-reactive particle ring driven by a real track; cutaway of the driver | Web Audio AnalyserNode -> shader uniforms, instanced particles, clipping planes |
| Gallery (lookbook) | `/gallery` | WebGL image planes that bend/distort with scroll velocity, infinite loop | drei `Image` + custom GLSL, Lenis velocity |
| Pre-order + 404 | `/preorder`, `*` | Glass form over a live 3D backdrop; playful 404 with physics | MeshTransmissionMaterial, Rapier (optional) |

Cross-cutting: preloader with real progress, custom cursor, page transitions, sound toggle, performance tiers (auto-degrades on weak GPUs), reduced-motion support, mobile-first fallbacks, SEO meta, README case study.

Target timeline: **~22 working days** (4–6 weeks part-time). Phases and definitions of done in §11.

---

## 1. Concept and why it is portfolio-worthy

**Why a product site and not "another 3D portfolio":** Recruiters and creative directors compare you against agency work (Lusion, Active Theory, Immersive Garden, Unseen). Their bread and butter is exactly this format: product launch microsites with scroll storytelling and configurators. Shipping one shows you can do *client-grade* creative dev, not just a demo.

**What makes it "advanced" (the checklist reviewers look for):**

- A single persistent canvas surviving route changes (no re-init flicker). Most tutorials get this wrong.
- Scroll-driven camera that is smooth, damped and never jitters, synced with DOM text.
- Realistic materials: HDRI image-based lighting, clearcoat, anisotropy on brushed metal, reflective floor, screen-space AO, film grain, ACES tone mapping.
- A configurator with URL-shareable state and a "download render" button.
- Custom GLSL (image distortion, particle ring, transition wipe). Proves you can write shaders, not just use presets.
- Real performance engineering: model decimated from ~180–430k triangles to <100k, meshopt-compressed, WebP/KTX2 textures, adaptive DPR, effect tiers. Document the before/after numbers in the README.
- Accessibility and mobile actually handled. Most 3D sites skip this; doing it is a differentiator.

**Brand fiction (rename freely):** SONA, over-ear headphones "SONA One". Tagline ideas: *"Engineered silence."* / *"Hear everything. Nothing else."* Colourways: Graphite, Bone, Oxblood, Midnight Blue.

**Swap-ability:** The whole architecture is model-agnostic. If you later prefer a watch, sneaker, camera or EV, only the model file, part names and the material list change.

---

## 2. Page-by-page experience map

### 2.1 Landing `/`

DOM is a tall page (≈ 5 × 120vh). Canvas is `position: fixed` behind it. Each chapter is a DOM section with headline + body copy (real HTML text = accessible + SEO), and a camera keyframe.

| # | Chapter | What the camera/product does | DOM |
|---|---|---|---|
| 0 | Hero | Product floats centre, slow idle rotation, subtle float, bloom on rim light. Cursor parallax on pointer devices. | Giant wordmark, one-line tagline, "Scroll" hint, nav |
| 1 | Detail | Camera swings to a close-up of the ear cup; DoF focuses on it | "Machined aluminium. 40 mm drivers." |
| 2 | Exploded | Parts separate along local axes (GSAP timeline scrubbed by scroll) | Labels fade in pinned to parts (`drei/Html` with occlusion) |
| 3 | Materials | Parts reassemble; light rig rotates to rake across leather/fabric | Three swatches preview, link to /studio |
| 4 | CTA | Camera pulls back; floor reflection revealed; product settles | "Pre-order — $349", buttons to /studio and /preorder |

Chapter transitions use SplitText line reveals + a subtle blur-in. Section progress dots on the right edge.

### 2.2 Studio `/studio`

Layout: canvas left 65%, control panel right 35% (bottom sheet on mobile).

- Parts: `earcup_L/R`, `headband`, `cushion_L/R`, `yoke_L/R`, `logo`. (Exact names come from the model cleanup step, §5.)
- Material library: Matte Polymer, Anodised Aluminium, Brushed Steel, Nappa Leather, Knit Fabric. Each = MeshPhysicalMaterial preset (color, roughness, metalness, clearcoat, sheen, anisotropy) + optional normal/roughness map from Poly Haven / ambientCG.
- Colourways per part with a tasteful palette (8–10 swatches). Cross-fade materials with a short GSAP tween on `color` and `roughness`.
- Environment presets: Studio Soft (`studio_small_09`), Studio Dark (`wooden_studio_16`), Monochrome (`monochrome_studio_02`), Daylight (`white_studio_04`). Crossfade via a quick fade-to-black or blending two `Environment`s.
- Turntable toggle, auto-rotate, "reset view", OrbitControls with damping and a limited polar angle.
- Price updates per material choice. Config is serialised to the URL (`?cup=aluminium.graphite&band=leather.oxblood…`) so it is shareable.
- "Download render": `gl.domElement.toDataURL()` with `preserveDrawingBuffer` turned on only for the frame of capture, or render to an offscreen target at 2×.

### 2.3 Story `/story`

Pinned, chaptered vertical scroll (ScrollTrigger `pin`).

1. **"Sound, visualised."** Audio-reactive ring of ~20k instanced particles around the product. A CC0 track plays (muted until the user enables sound); `AnalyserNode` FFT bins feed a `Float32` uniform / DataTexture; particles displace on the bass band, bloom on highs.
2. **"Inside the driver."** Clipping plane sweeps through the ear cup (`material.clippingPlanes`), revealing internals. If the free model has no internals, fake it: a simple driver cone + magnet built from primitives, hidden until the cut.
3. **"Adaptive noise cancelling."** Post-processing trick: scene desaturates + noise overlay, then "cancels" to clean as the section enters. Easy, cheap, looks great.
4. **Specs table** with number count-ups.

### 2.4 Gallery `/gallery`

10–14 free product-style photos (Unsplash / Pexels, see §4) on `drei/Image` planes in a horizontal strip driven by Lenis. Custom fragment shader: bend + RGB shift proportional to scroll velocity, damped back to 0. Click = expand to full-bleed with a FLIP-style transition. Infinite loop by wrapping positions.

### 2.5 Pre-order `/preorder` and 404

- Pre-order: product rotating slowly behind a frosted glass card (`MeshTransmissionMaterial`), form with name/email/colourway, client-side validation, success state with confetti particles. No backend needed; wire to a Formspree/Resend endpoint later if you want it real.
- 404: product dropped into a Rapier physics scene, click to toss it. Small, memorable, cheap to build.

---

## 3. Tech stack (verified 2026-09-26)

| Layer | Choice | Version | Why |
|---|---|---|---|
| Build | Vite + React + TypeScript | latest (`npm create vite@latest`) | Fastest HMR for WebGL iteration; no SSR headaches with Canvas. Next.js is possible but needs `ssr:false` dynamic imports and has a slower dev loop. |
| UI runtime | React | 19.2 | Required by R3F v9 |
| 3D | three | r186 | Current release |
| React renderer | @react-three/fiber | 9.8.x | React 19 support, async `gl` prop (WebGPU-ready) |
| Helpers | @react-three/drei | 10.7.x | Environment, Lightformer, MeshReflectorMaterial, MeshTransmissionMaterial, Html, Image, PerformanceMonitor, useProgress |
| Post-FX | @react-three/postprocessing | 3.x | N8AO, Bloom, DoF, ChromaticAberration, Vignette, ToneMapping, Noise |
| Physics (404 only) | @react-three/rapier | latest | Optional, lazy-loaded |
| Animation | gsap (+ ScrollTrigger, SplitText, Flip) | 3.x | **100% free since April 2025, all former Club plugins included**, commercial use OK |
| Smooth scroll | lenis | 1.3.x | Synced to the GSAP ticker; `lenis/react` provider |
| State | zustand | 5 | Configurator + app state; tiny |
| Routing | react-router | 7 | SPA, declarative or data mode |
| Styling | Tailwind CSS v4 + CSS variables | 4.x | Design tokens, quick layout; custom CSS for typography |
| Debug | leva, r3f-perf | latest | Tweak lights/materials live; FPS/draw-call HUD (dev only) |
| Asset tooling | @gltf-transform/cli, gltfjsx, Blender 4.x | latest | Decimate, weld, meshopt, texture compress, generate typed JSX |
| Icons | lucide-react | latest | |
| Deploy | Vercel (or Netlify / Cloudflare Pages) | | Free tier, custom domain optional |

**Not using:** Theatre.js (fewer recent updates; GSAP scrubbed timelines cover the camera work), Framer Motion (one animation system, GSAP, keeps the bundle small and timing consistent), Next.js (see above).

**WebGPU:** three r186 ships a mature `WebGPURenderer` with WebGL fallback, and R3F v9 supports it via an async `gl` factory. But `@react-three/postprocessing` is WebGL-only. Ship WebGL2 first; WebGPU + TSL post-processing is a stretch goal (§14).

Install (Phase 0):

```bash
npm create vite@latest sona -- --template react-ts
```

```bash
npm i three @react-three/fiber @react-three/drei @react-three/postprocessing gsap lenis zustand react-router lucide-react
```

```bash
npm i -D @types/three tailwindcss @tailwindcss/vite leva r3f-perf @gltf-transform/cli gltfjsx
```

---

## 4. Free assets (with licences)

| Asset | Source | Licence | Notes |
|---|---|---|---|
| **Hero model: headphones** | Sketchfab "Headphones" by ErickJohnP (≈181k tris, PBR): https://sketchfab.com/3d-models/headphones-7769b32522db412ea89fa0067d9bf36d | CC BY 4.0 | Attribution in footer + `/credits`. Download as glTF. Decimate to ≤100k. |
| Alternative hero model | Sketchfab "HeadPhones" by szsakaria (≈429k tris): https://sketchfab.com/3d-models/headphones-52a0c7679a504082bf7f4bf25464d007 | CC BY 4.0 | Higher detail; heavier decimation needed. |
| CC0 fallback (no attribution) | Poly Haven models `boombox`, `cassette_player`, `Camera_01`, `Ukulele_01`: https://polyhaven.com/models | CC0 | If you'd rather pivot to a retro-audio or camera brand. Excellent PBR quality, 1k–8k textures. |
| Browse more | https://market.pmnd.rs (CC0, web-ready), https://sketchfab.com/tags/cc0 , https://www.mixos.io/free-models | CC0 / CC | |
| **HDRIs** | Poly Haven `studio_small_09`, `studio_small_08`, `monochrome_studio_02`, `white_studio_04`, `wooden_studio_16`: https://polyhaven.com/hdris | CC0 | Use 1k for env lighting; 2k only if visible as background. |
| **PBR textures** | Poly Haven textures (leather, fabric, brushed metal) https://polyhaven.com/textures ; ambientCG https://ambientcg.com (search "Leather", "Fabric", "Metal") | CC0 | 1k–2k WebP; only normal + roughness maps needed. |
| **Photos (gallery)** | Unsplash https://unsplash.com , Pexels https://www.pexels.com (search "headphones studio", "audio", "minimal product") | Unsplash / Pexels licences (free, commercial OK) | Keep ≤1600px WebP. |
| **Fonts** | Fontshare *Clash Display* (headlines) + *Satoshi* (body) https://www.fontshare.com ; or Google Fonts *Inter Tight* + *Instrument Serif* | Free for commercial use | Self-host WOFF2, `font-display: swap`. |
| **Music / SFX** | Pixabay Music https://pixabay.com/music/ (search "ambient electronic minimal"); Freesound https://freesound.org (CC0 filter) for UI ticks | Pixabay Content Licence / CC0 | Keep music ≤ 2 MB (OGG/MP3), fade in/out. |
| Icons | lucide | ISC | |
| Grain / noise | Generate in-shader (hash noise) | — | No asset needed |

Attribution snippet for the footer: `3D model "Headphones" by ErickJohnP, licensed CC BY 4.0, via Sketchfab. HDRIs and textures by Poly Haven (CC0).`

---

## 5. Asset pipeline (do this once, early. It de-risks everything.)

1. **Download** glTF from Sketchfab (auto-converted glTF is fine). Import in Blender 4.x.
2. **Blender cleanup** (~1–2 h):
   - Apply transforms, set origin to centre-bottom, scale so the product is ~0.25 m wide (real-world scale keeps lighting sane).
   - Separate/join meshes so each configurable part is its own object with a clean name: `earcup_L`, `earcup_R`, `headband`, `cushion_L`, `cushion_R`, `yoke_L`, `yoke_R`, `logo`. Record each part's local "explode" direction as a vector.
   - Decimate (Modifier → Decimate, Collapse 0.4–0.6) or use `gltf-transform simplify`. Target ≤100k tris total.
   - Remove hidden geometry, duplicate materials, unused UV maps.
   - Export GLB: +Y up, apply modifiers, include normals and tangents (needed for anisotropy), no animations.
3. **Optimise** (CLI):

```bash
npx gltfjsx public/models/raw/headphones.glb --transform --types --keepnames --resolution 2048 --format webp -o src/canvas/models/SonaOne.tsx
```

Option B (manual, more control):

```bash
npx @gltf-transform/cli simplify raw.glb step1.glb --ratio 0.5 --error 0.001
```

```bash
npx @gltf-transform/cli optimize step1.glb public/models/sona-one.glb --compress meshopt --texture-compress webp --texture-size 2048
```

```bash
npx gltfjsx public/models/sona-one.glb --types --keepnames -o src/canvas/models/SonaOne.tsx
```

4. **Budget check:** GLB ≤ 3 MB (ideally ~1.5 MB), textures 2k max (1k for roughness/normal), draw calls ≤ 40 for the product.
5. **Verify** in a throwaway `<Canvas>` with `<Environment preset="studio">`, `<Stage>` and Leva sliders. Fix normals/tangents here, not later.
6. HDRIs: download 1k `.hdr`, place in `public/hdri/`.
7. `useGLTF.preload('/models/sona-one.glb')` and `useEnvironment.preload({ files })` in the preloader so the hero is instant after the loading screen.

KTX2/Basis textures (GPU-compressed, less VRAM) are a stretch optimisation; WebP is fine for one product.

---

## 6. Architecture

### 6.1 Single persistent canvas

One `<Canvas>` mounted in the root layout, never unmounted. Routes decide which *scene* component is rendered inside it. This avoids WebGL context re-creation, texture re-uploads and the flash between pages, and enables 3D-aware page transitions.

```
<App>
  <LenisProvider>               // smooth scroll, synced to GSAP ticker
    <Canvas fixed behind DOM>   // frameloop="always" on / and /story, "demand" on form pages
      <SceneRouter />           // switch(route) -> <HomeScene/> | <StudioScene/> | ...
      <PostFX tier={tier} />
    </Canvas>
    <RouterProvider />          // DOM pages render above the canvas (pointer-events managed)
    <Nav /> <Cursor /> <Preloader /> <SoundToggle /> <PageTransition />
  </LenisProvider>
</App>
```

Pointer events: the DOM overlay has `pointer-events: none` by default; interactive DOM elements opt back in. `/studio` flips it so OrbitControls receive the pointer on the canvas area.

### 6.2 Folder structure

```
sona/
├─ public/
│  ├─ models/sona-one.glb
│  ├─ hdri/*.hdr
│  ├─ textures/{leather,fabric,metal}/*.webp
│  ├─ images/gallery/*.webp
│  ├─ audio/{track.mp3, tick.mp3, hover.mp3}
│  └─ fonts/*.woff2
├─ src/
│  ├─ app/            # router, layout, providers, global canvas
│  ├─ pages/          # Home, Studio, Story, Gallery, Preorder, Credits, NotFound (DOM)
│  ├─ canvas/
│  │  ├─ scenes/      # HomeScene, StudioScene, StoryScene, GalleryScene, PreorderScene, NotFoundScene
│  │  ├─ models/      # SonaOne.tsx (gltfjsx output) + SonaOneParts.ts (part map)
│  │  ├─ materials/   # presets.ts, useMaterialPreset.ts
│  │  ├─ rigs/        # ScrollCameraRig, ExplodeRig, ParallaxRig
│  │  ├─ lighting/    # StudioLights, EnvironmentSwitcher
│  │  ├─ effects/     # PostFX.tsx, TransitionPlane.tsx
│  │  └─ shaders/     # *.glsl (vite-plugin-glsl): gallery distortion, particles, transition
│  ├─ ui/             # Nav, Cursor, Preloader, Footer, Button, Swatch, ProgressDots, SoundToggle
│  ├─ hooks/          # useScrollProgress, useAudioAnalyser, useDeviceTier, useReducedMotion
│  ├─ store/          # app.ts (tier, sound, loaded), configurator.ts (parts -> material/colour), url sync
│  ├─ lib/            # gsap.ts (register plugins + Lenis sync), constants.ts, seo.ts
│  └─ styles/         # tokens.css, typography.css, index.css
├─ scripts/optimize-assets.mjs
├─ PLAN.md
└─ README.md
```

### 6.3 State

- `app` store: `tier: 'high'|'mid'|'low'`, `soundOn`, `loaded`, `route`.
- `configurator` store: `{ [partId]: { material: MaterialId, color: ColorId } }`, `environment`, `autoRotate`. Persisted to URL search params (debounced) and `localStorage`.

---

## 7. Visual direction

- **Mood:** dark, cinematic, premium tech. Near-black background `#0a0a0b`, warm off-white text `#f2efe9`, one accent (electric amber `#ffb454` or cool `#7dd3fc`). No light theme needed.
- **Type:** Clash Display 600 for headlines (tight tracking, 64–128px fluid), Satoshi 400/500 for body, uppercase 11–12px tracked labels for meta.
- **Layout:** generous whitespace, 12-col grid, content max 1280px, text always in DOM.
- **Lighting recipe (the realism comes from this, not the model):**
  - `Environment` with a Poly Haven studio HDRI, `environmentIntensity ≈ 0.8–1.2`, not rendered as visible background (use a gradient/vignette plane instead).
  - 2–3 `Lightformer`s (a big soft key above-left, a thin rim strip behind-right, a small fill) inside `<Environment>` for controllable highlights.
  - One shadow-casting `spotLight` or `AccumulativeShadows` for grounding; `ContactShadows` as the cheap tier.
  - Floor: `MeshReflectorMaterial` (blur [300,100], mixBlur 1, resolution 1024, mirror 0.4). The reflection sells "premium" instantly.
  - Materials: `MeshPhysicalMaterial` with `clearcoat` on polymer, `anisotropy` on brushed metal, `sheen` on fabric, `envMapIntensity` 1–1.5.
  - Post: N8AO (half-res), Bloom (threshold 1, intensity 0.5–0.8, mipmap), gentle DoF only in hero/detail chapters, ChromaticAberration ~0.0008, Vignette, film grain via `Noise` at 0.05, ACES tone mapping, exposure ~1.0.
- **Motion principles:** everything scrubs or damps; nothing snaps. Camera lerps with frame-rate-independent damping. Text reveals: SplitText lines, `y: 100%` → 0, `stagger 0.06`, `ease: 'power3.out'`, 0.9s. Hover: 200 ms, magnetic buttons on pointer devices only.
- **References to study (10 min each, then close them):** Awwwards three.js collection https://www.awwwards.com/websites/three-js/ , Lusion, Iventions (Awwwards SOTD 2026), Apple AirPods Max product page (scroll pacing), Noomo "The Power of Storytelling".

---

## 8. Key technical recipes

### 8.1 GSAP + Lenis single ticker (`src/lib/gsap.ts`)

```ts
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { Flip } from 'gsap/Flip'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText, Flip)

export const lenis = new Lenis({ autoRaf: false, lerp: 0.1, wheelMultiplier: 0.9 })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((t) => lenis.raf(t * 1000))
gsap.ticker.lagSmoothing(0)
```

### 8.2 Scroll-driven camera path (`canvas/rigs/ScrollCameraRig.tsx`)

```tsx
const KEYS = [
  { p: [0, 0.35, 6.0],   t: [0, 0.1, 0] },   // hero
  { p: [2.2, 1.0, 3.2],  t: [0.3, 0.2, 0] }, // detail
  { p: [-3.0, 0.6, 2.6], t: [0, 0, 0] },     // exploded
  { p: [0.5, 2.8, 3.8],  t: [0, 0, 0] },     // materials
  { p: [0, 0.2, 5.2],    t: [0, 0.05, 0] },  // cta
]

export function ScrollCameraRig() {
  const progress = useRef(0)
  const pos = useMemo(() => new CatmullRomCurve3(KEYS.map(k => new Vector3(...k.p)), false, 'centripetal'), [])
  const tgt = useMemo(() => new CatmullRomCurve3(KEYS.map(k => new Vector3(...k.t)), false, 'centripetal'), [])
  const look = useMemo(() => new Vector3(), [])

  useLayoutEffect(() => {
    const st = ScrollTrigger.create({
      trigger: '#home', start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: (s) => { progress.current = s.progress },
    })
    return () => st.kill()
  }, [])

  useFrame(({ camera }, dt) => {
    const k = 1 - Math.exp(-dt * 5)              // frame-rate independent damping
    camera.position.lerp(pos.getPoint(progress.current), k)
    look.lerp(tgt.getPoint(progress.current), k)
    camera.lookAt(look)
  })
  return null
}
```

Explode rig: a paused GSAP timeline that moves each part along its stored direction; `tl.progress()` is set from the chapter-2 ScrollTrigger progress each frame.

### 8.3 Configurator material swap (`canvas/materials/useMaterialPreset.ts`)

```ts
export const PRESETS = {
  polymer:   { roughness: 0.55, metalness: 0.0, clearcoat: 0.6, clearcoatRoughness: 0.25 },
  aluminium: { roughness: 0.35, metalness: 1.0, anisotropy: 0.6 },
  steel:     { roughness: 0.25, metalness: 1.0, anisotropy: 0.9 },
  leather:   { roughness: 0.75, metalness: 0.0, sheen: 0.3, normalMap: 'leather' },
  knit:      { roughness: 0.9,  metalness: 0.0, sheen: 1.0, sheenRoughness: 0.6, normalMap: 'fabric' },
} as const

// In the part component:
useEffect(() => {
  const m = ref.current.material as MeshPhysicalMaterial
  gsap.to(m.color, { r, g, b, duration: 0.4, ease: 'power2.out' })
  gsap.to(m, { roughness: preset.roughness, clearcoat: preset.clearcoat ?? 0, duration: 0.4 })
  m.metalness = preset.metalness
  m.needsUpdate = true
}, [preset, color])
```

### 8.4 Post-FX with tiers (`canvas/effects/PostFX.tsx`)

```tsx
<EffectComposer multisampling={0} enableNormalPass={false}>
  {tier !== 'low' && <N8AO aoRadius={0.4} intensity={1.1} halfRes />}
  <Bloom mipmapBlur luminanceThreshold={1} intensity={0.6} />
  {tier === 'high' && chapter <= 1 && <DepthOfField focusDistance={0.02} focalLength={0.06} bokehScale={2.5} />}
  <ChromaticAberration offset={[0.0008, 0.0008]} />
  <Noise opacity={0.05} />
  <Vignette eskil={false} offset={0.25} darkness={0.7} />
  <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
</EffectComposer>
```

Set `gl={{ toneMapping: NoToneMapping, outputColorSpace: SRGBColorSpace }}` on the Canvas when the ToneMapping effect is in the chain.

### 8.5 Device tiers and adaptive DPR

```tsx
<Canvas dpr={[1, tier === 'high' ? 2 : 1.5]} gl={{ antialias: false, powerPreference: 'high-performance' }}>
  <PerformanceMonitor
    onDecline={() => setTier(t => (t === 'high' ? 'mid' : 'low'))}
    onIncline={() => setTier(t => (t === 'low' ? 'mid' : 'high'))}
    flipflops={3}
    onFallback={() => setTier('low')}
  />
  <AdaptiveDpr pixelated />
```

Initial tier heuristic: `navigator.hardwareConcurrency < 6 || isMobile → 'mid'`; `prefers-reduced-motion` → 'low' + disable the scroll camera (static hero) and autoplay.

### 8.6 Audio-reactive particles (story page)

- `useAudioAnalyser(url)` creates an `AudioContext` on first user gesture, an `AnalyserNode` with fftSize 512, and returns a `Uint8Array` ref updated each frame.
- Instanced points on a ring (`InstancedBufferGeometry`, 20k); the vertex shader displaces along the normal by `bass * amp`, colour mixes accent on `treble`. Uniforms updated in `useFrame` from the analyser bands (0–8 bass, 8–64 mid, 64+ high).
- Fallback when sound is off: drive the same uniforms with a sine/noise loop so the visual still lives.

### 8.7 Gallery distortion shader

Fragment: `uv.x += sin(uv.y * PI) * velocity * 0.05;` plus an RGB shift of `velocity * 0.01`. The `velocity` uniform is Lenis velocity, damped in `useFrame` with `v += (target - v) * 0.1`.

### 8.8 Page transitions

Route change → GSAP timeline: a DOM curtain (full-screen div with the wordmark) wipes up 0.6s → swap route + scene → curtain wipes away. Meanwhile the previous scene fades its group opacity and scales to 0.98 while the next scene fades in. Keep the product mesh mounted across routes where possible (Home and Studio share the same model instance; only the camera animates).

### 8.9 WebGPU opt-in (stretch)

```tsx
import * as THREE from 'three/webgpu'

<Canvas gl={async (props) => { const r = new THREE.WebGPURenderer(props as any); await r.init(); return r }}>
```

Requires moving post-processing to three's own `PostProcessing` + TSL nodes. Only do this after the WebGL version is shipped.

---

## 9. Budgets and quality bar

| Metric | Target |
|---|---|
| Hero GLB | ≤ 3 MB (aim 1.5 MB) |
| Total initial payload (JS + model + HDRI + fonts) | ≤ 6 MB, ≤ 3 MB before hero appears |
| JS bundle (gz) | ≤ 450 kB (three + R3F + GSAP ≈ 300 kB); code-split pages and Rapier |
| FPS | 60 desktop (M1/RTX-class), ≥ 30 on mid phones (iPhone 12 / Pixel 6) |
| Draw calls | ≤ 60 on landing, ≤ 80 on story |
| Lighthouse (mobile) | Perf ≥ 70 with 3D, Accessibility ≥ 95, Best Practices ≥ 95, SEO 100 |
| Preloader | Real progress (`useProgress`), min 1.2 s so it doesn't flash, counts to 100 |
| Layout shift | 0. Reserve all DOM space; the canvas never resizes content |

---

## 10. Accessibility, mobile, SEO

- All copy in DOM; canvas has `aria-hidden`. Real `<h1>` per page, focus-visible styles, keyboard-usable configurator (swatches are `<button>`s in a `radiogroup`).
- `prefers-reduced-motion`: disable Lenis smoothing, scrub camera → static framed shots per chapter, no autoplay particles.
- Mobile: DPR ≤ 1.5, N8AO/DoF off, 1k HDRI, reflector resolution 512, touch-friendly bottom-sheet configurator, `touch-action: pan-y` on the page, OrbitControls only in studio.
- Custom cursor only under `@media (pointer: fine)`.
- Sound: off by default (autoplay policy), persistent toggle, respect `visibilitychange`.
- SEO: per-route `<title>`/`<meta>` via a small `useSeo` hook, OG image (a 1200×630 render from the studio), `sitemap.xml`, `robots.txt`. If SEO becomes important later, add `vite-plugin-prerender` or migrate to Next; the DOM-text architecture makes that painless.
- Credits page with all asset attributions.

---

## 11. Phased build plan (≈22 working days)

| Phase | Days | Deliverable | Definition of done |
|---|---|---|---|
| **0 — Foundation** | 1 | Vite+TS+Tailwind scaffold, router, single canvas, Lenis+GSAP ticker, design tokens, fonts, ESLint/Prettier, Vercel deploy on push | Empty pages navigable; a spinning cube persists across routes; deployed URL works |
| **1 — Asset pipeline** | 2 | Hero model chosen, cleaned in Blender, parts named, optimised GLB, `SonaOne.tsx`, HDRIs, texture maps | GLB ≤ 3 MB; renders in a Stage test scene at 60 fps; parts addressable by name; Leva-tuned base materials committed |
| **2 — Landing** | 4 | Hero + 5 chapters, scroll camera rig, explode rig, lighting + reflector floor, post-FX, SplitText reveals, progress dots, preloader | Scroll is smooth on trackpad and wheel, no jitter; camera never clips; chapters readable; preloader shows real progress |
| **3 — Studio** | 4 | Configurator UI + material presets + colourways + environment switch + URL sync + turntable + download render | Any config reachable via URL; swaps animate; price updates; works on the mobile bottom sheet |
| **4 — Story** | 3 | Pinned chapters, audio-reactive particles, driver cutaway, ANC effect, spec count-ups | Sound toggle works; visuals live without sound; pin/unpin has no jump |
| **5 — Gallery + Pre-order + 404** | 2 | Distortion gallery, expand transition, glass form, physics 404 | Infinite loop seamless; form validates; 404 loads Rapier lazily |
| **6 — Polish** | 3 | Nav, cursor, page transitions, magnetic buttons, hover SFX, micro-interactions, mobile pass, reduced-motion | Every route transition is smooth; no console errors; mobile Safari OK |
| **7 — Ship** | 3 | Perf pass (tiers, code-split, lazy HDRIs), a11y audit, SEO/OG, README case study with before/after numbers, 30-s demo video, credits page | Budgets in §9 met; Lighthouse targets hit; README screenshots + GIF; live link in your portfolio |

Work in this order. Landing first proves the pipeline and gives you something demo-able after week 1. Commit per feature; tag `v0.1` after Phase 2 and `v1.0` after Phase 7.

---

## 12. Portfolio packaging (this is half the value)

- **README.md**: hero GIF (≤ 8 MB) or MP4 link, live URL, stack badges, "How it works" (single canvas, scroll rig, tiers), "Performance" table (triangles before/after, GLB size before/after, FPS on 2 devices, Lighthouse), "Assets & credits", "Run locally".
- **Case study section on your portfolio**: problem → approach → 3 technical challenges you solved (asset optimisation, scroll/camera sync, configurator state) → results. Keep it 300–500 words with 4–6 screenshots.
- **Demo video**: 30–45 s screen capture at 60 fps (OBS), no music unless CC0, upload to the repo or YouTube.
- **OG image**: a studio render at 1200×630 so the link previews well on LinkedIn/X.
- **Post it**: LinkedIn, X, r/threejs, the R3F Discord showcase channel, and submit to Awwwards/CSSDA (submission is cheap; a nomination is a résumé line).

---

## 13. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Free model has bad topology / baked lighting / merged parts | Budget 2 h in Blender; if unusable, fall back to the szsakaria model or the CC0 Poly Haven boombox and re-theme |
| Scroll jitter between Lenis, ScrollTrigger and R3F | One RAF (GSAP ticker) drives Lenis; camera reads a ref in `useFrame`; never set React state per scroll event |
| Mobile perf | Tiers from day 1; test on a real phone weekly, not at the end |
| Bundle bloat | Lazy-load routes, Rapier, story audio; named imports from three; analyse with `vite-bundle-visualizer` |
| Scope creep | Ship Phase 2 as a public preview; everything after is additive |
| Licensing | Keep a `CREDITS.md`; CC BY needs visible attribution (footer + credits page) |
| Safari quirks (HDR loading, `preserveDrawingBuffer`, audio) | Test Safari at Phase 2 and 4; use `.hdr` not `.exr`; create the AudioContext on a gesture |

---

## 14. Stretch goals (after v1.0)

1. WebGPU renderer + TSL post-processing with WebGL fallback.
2. KTX2/Basis textures (`gltf-transform uastc` / `etc1s`) + `KTX2Loader`.
3. AR quick-look via `<model-viewer>` on /studio (USDZ export for iOS).
4. "Compare" mode: two configs side by side using `drei/View`.
5. Real pre-order backend (Formspree/Resend) + Stripe test-mode checkout.
6. Localisation (en/…): copy lives in JSON already if you structure sections as data.
7. Interactive sound demo: toggle "ANC on/off" that filters the playing track with a `BiquadFilterNode`.

---

## 15. Sources checked on 2026-09-26

- R3F v9 / React 19.2: https://www.npmjs.com/package/@react-three/fiber , https://r3f.docs.pmnd.rs/tutorials/v9-migration-guide
- drei 10.7.x: https://www.npmjs.com/package/@react-three/drei
- three r186: https://github.com/mrdoob/three.js/releases/tag/r186
- WebGPU + R3F: https://blog.loopspeed.co.uk/react-three-fiber-webgpu-typescript , https://www.utsubo.com/blog/webgpu-threejs-migration-guide
- GSAP fully free: https://webflow.com/updates/gsap-becomes-free , https://github.com/greensock/gsap
- Lenis 1.3.x + GSAP sync: https://github.com/darkroomengineering/lenis , https://www.npmjs.com/package/lenis
- Post-processing / N8AO: https://react-postprocessing.docs.pmnd.rs/passes/n8ao
- MeshTransmissionMaterial: http://drei.docs.pmnd.rs/shaders/mesh-transmission-material
- gltf-transform CLI: https://gltf-transform.dev/cli , https://github.com/donmccurdy/glTF-Transform
- Poly Haven models/HDRIs (CC0): https://polyhaven.com/models , https://polyhaven.com/hdris
- pmndrs market (CC0): https://market.pmnd.rs , https://github.com/pmndrs/market
- Sketchfab CC models: https://sketchfab.com/tags/cc0 , https://sketchfab.com/tags/headphones
- Vite vs Next for WebGL: https://dev.to/apollo_ag/nextjs-vs-vite-in-2026-what-you-should-actually-use-138m , https://threejsresources.com/frameworks/three-js-nextjs
- Inspiration: https://www.awwwards.com/websites/three-js/ , https://www.utsubo.com/blog/best-threejs-websites-2026 , https://www.hontran.dev/blog/best-award-winning-websites-2026
