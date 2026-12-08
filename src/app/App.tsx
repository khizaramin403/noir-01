import { useLayoutEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router'
import { Experience } from '../canvas/Experience'
import { getLenis, initLenis, ScrollTrigger } from '../lib/gsap'
import { useApp, type SceneId } from '../store/app'
import { Nav } from '../ui/Nav'
import { Cursor } from '../ui/Cursor'
import { Curtain } from '../ui/Curtain'
import { Preloader } from '../ui/Preloader'
import Home from '../pages/Home'
import Studio from '../pages/Studio'
import Story from '../pages/Story'
import Lookbook from '../pages/Lookbook'
import Preorder from '../pages/Preorder'
import Credits from '../pages/Credits'
import NotFound from '../pages/NotFound'
import Listen from '../pages/Listen'
import Specs from '../pages/Specs'
import Shop from '../pages/Shop'
import Journal from '../pages/Journal'
import Article from '../pages/Article'
import Support from '../pages/Support'
import About from '../pages/About'
import Legal from '../pages/Legal'
import { BagDrawer } from '../ui/BagDrawer'
import { articleBySlug } from '../lib/journal'

const SCENES: Record<string, { scene: SceneId; title: string; scroll: boolean }> = {
  '/': { scene: 'home', title: 'NOIR-01 — Engineered silence', scroll: true },
  '/studio': { scene: 'studio', title: 'Studio — NOIR-01', scroll: false },
  '/story': { scene: 'story', title: 'Story — NOIR-01', scroll: true },
  '/lookbook': { scene: 'lookbook', title: 'Lookbook — NOIR-01', scroll: false },
  '/preorder': { scene: 'preorder', title: 'Pre-order — NOIR-01', scroll: true },
  '/credits': { scene: 'credits', title: 'Credits — NOIR-01', scroll: true },
  '/listen': { scene: 'listen', title: 'Listen — NOIR-01', scroll: true },
  '/specs': { scene: 'specs', title: 'Tech specs — NOIR-01', scroll: true },
  '/shop': { scene: 'shop', title: 'Accessories — NOIR', scroll: false },
  '/journal': { scene: 'ambient', title: 'Journal — NOIR', scroll: true },
  '/support': { scene: 'ambient', title: 'Support — NOIR', scroll: true },
  '/about': { scene: 'about', title: 'About — NOIR', scroll: true },
  '/legal': { scene: 'ambient', title: 'Privacy & terms — NOIR', scroll: true },
}

function routeEntry(pathname: string) {
  const exact = SCENES[pathname.replace(/\/+$/, '') || '/']
  if (exact) return exact
  if (pathname.startsWith('/journal/')) {
    const article = articleBySlug(pathname.slice('/journal/'.length))
    if (article) return { scene: 'ambient' as const, title: `${article.title} ${article.accent} — NOIR Journal`, scroll: true }
  }
  return { scene: 'notfound' as const, title: 'Not found — NOIR-01', scroll: false }
}

/** Keeps the WebGL scene, document title and scroll engine in step with the route. */
function RouteSync() {
  const { pathname } = useLocation()
  const setScene = useApp((s) => s.setScene)
  useLayoutEffect(() => {
    const entry = routeEntry(pathname)
    setScene(entry.scene)
    document.title = entry.title
    const lenis = getLenis()
    lenis?.scrollTo(0, { immediate: true, force: true })
    window.scrollTo(0, 0)
    if (entry.scroll) lenis?.start()
    else lenis?.stop()
    document.documentElement.style.overflow = entry.scroll ? '' : 'hidden'
    const id = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(id)
  }, [pathname, setScene])
  return null
}

function Shell() {
  const reduced = useApp((s) => s.reducedMotion)
  useLayoutEffect(() => {
    initLenis(reduced)
  }, [reduced])

  return (
    <>
      <Experience />
      <RouteSync />
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/studio" element={<Studio />} />
        <Route path="/story" element={<Story />} />
        <Route path="/lookbook" element={<Lookbook />} />
        <Route path="/preorder" element={<Preorder />} />
        <Route path="/credits" element={<Credits />} />
        <Route path="/listen" element={<Listen />} />
        <Route path="/specs" element={<Specs />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/journal/:slug" element={<Article />} />
        <Route path="/support" element={<Support />} />
        <Route path="/about" element={<About />} />
        <Route path="/legal" element={<Legal />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <BagDrawer />
      <Cursor />
      <Curtain />
      <Preloader />
    </>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  )
}
