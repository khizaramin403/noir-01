import { lazy, Suspense, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, Environment, PerformanceMonitor, useEnvironment, useTexture } from '@react-three/drei'
import { useApp } from '../store/app'
import { HDRIS, TEXTURES } from '../lib/constants'
import { SceneEnvironment } from './lighting/SceneEnvironment'
import { PostFX } from './effects/PostFX'
import { HomeScene } from './scenes/HomeScene'
import { StudioScene } from './scenes/StudioScene'
import { StoryScene } from './scenes/StoryScene'
import { LookbookScene } from './scenes/LookbookScene'
import { PreorderScene } from './scenes/PreorderScene'
import { ShopScene } from './scenes/ShopScene'
import { SpecsScene } from './scenes/SpecsScene'
import { ListenScene } from './scenes/ListenScene'
import { AboutScene } from './scenes/AboutScene'
import { AmbientScene } from './scenes/AmbientScene'
import { scrollState } from '../lib/scrollState'

const NotFoundScene = lazy(() => import('./scenes/NotFoundScene'))

useEnvironment.preload({ files: HDRIS.soft.file })
useTexture.preload(Object.values(TEXTURES))

function SceneSwitch() {
  const scene = useApp((s) => s.scene)
  switch (scene) {
    case 'home':
      return <HomeScene />
    case 'studio':
      return <StudioScene />
    case 'story':
      return <StoryScene />
    case 'lookbook':
      return <LookbookScene />
    case 'preorder':
      return <PreorderScene />
    case 'credits':
      return <PreorderScene quiet />
    case 'shop':
      return <ShopScene />
    case 'specs':
      return <SpecsScene />
    case 'listen':
      return <ListenScene />
    case 'about':
      return <AboutScene />
    case 'ambient':
      return <AmbientScene />
    case 'notfound':
      return (
        <Suspense fallback={null}>
          <NotFoundScene />
        </Suspense>
      )
  }
}

/** Mounted once the first Suspense boundary resolves: all critical assets are on the GPU. */
function Ready() {
  useEffect(() => {
    window.dispatchEvent(new Event('noir:ready'))
    // Warm the other HDRIs once the landing page is live.
    const id = window.setTimeout(() => {
      for (const env of Object.values(HDRIS)) useEnvironment.preload({ files: env.file })
    }, 4000)
    return () => window.clearTimeout(id)
  }, [])
  return null
}

export function Experience() {
  const tier = useApp((s) => s.tier)
  const setTier = useApp((s) => s.setTier)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      scrollState.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div className="webgl" aria-hidden="true">
      <Canvas
        eventSource={document.getElementById('root')!}
        eventPrefix="client"
        dpr={tier === 'high' ? [1, 1.75] : tier === 'mid' ? [1, 1.25] : [0.75, 1]}
        gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
        camera={{ fov: 32, near: 0.1, far: 80, position: [0, 0.6, 11] }}
        onCreated={({ gl }) => {
          gl.localClippingEnabled = true
        }}
      >
        <PerformanceMonitor
          flipflops={3}
          onDecline={() => setTier((t) => (t === 'high' ? 'mid' : 'low'))}
          onFallback={() => setTier('low')}
        />
        <AdaptiveDpr />
        <Suspense fallback={null}>
          <Suspense fallback={<Environment files={HDRIS.soft.file} />}>
            <SceneEnvironment />
          </Suspense>
          <SceneSwitch />
          <PostFX />
          <Ready />
        </Suspense>
      </Canvas>
    </div>
  )
}
