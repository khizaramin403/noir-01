import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, MeshReflectorMaterial } from '@react-three/drei'
import { SonaOne } from '../models/SonaOne'
import { Glow } from '../effects/Glow'
import { radialAlpha } from '../effects/radialAlpha'
import { scrollState } from '../../lib/scrollState'
import { gsap } from '../../lib/gsap'
import { useApp } from '../../store/app'
import { LOOKS } from '../../store/configurator'

/** Camera keyframes, one per landing chapter. p = position, t = look-at target. */
const KEYS: { p: [number, number, number]; t: [number, number, number] }[] = [
  { p: [0, 0.25, 7.4], t: [0, -0.32, 0] }, // hero: product sits high, headline below
  { p: [3.3, 0.7, 3.6], t: [-0.55, 0.0, 0] }, // craft: close on the cap, product left, text right
  { p: [0.4, 0.9, 8.4], t: [-1.35, 0.1, 0] }, // inside: exploded, product right, text left
  { p: [-3.8, 2.1, 4.6], t: [-0.9, -0.1, 0] }, // materials: high three-quarter, text right
  { p: [0, 0.2, 6.6], t: [0, 0.35, 0] }, // cta
]

const FLOOR_Y = -1.2
const intro = { v: 0 }

export function HomeScene() {
  const look = useApp((s) => s.homeLook)
  const loaded = useApp((s) => s.loaded)
  const reduced = useApp((s) => s.reducedMotion)
  const tier = useApp((s) => s.tier)
  const camera = useThree((s) => s.camera)
  const product = useRef<THREE.Group>(null)
  const explode = useMemo(() => ({ current: 0 }), [])

  const { pos, tgt } = useMemo(() => {
    const pos = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.p)), false, 'centripetal')
    const tgt = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.t)), false, 'centripetal')
    return { pos, tgt }
  }, [])
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3(), look: new THREE.Vector3(0, 0, 0), far: new THREE.Vector3(0, 1.4, 14) }), [])

  // Cinematic intro once the preloader leaves; instant when returning to the page.
  useEffect(() => {
    if (!loaded) return
    if (intro.v > 0 || reduced) {
      intro.v = 1
      return
    }
    gsap.to(intro, { v: 1, duration: 3.2, ease: 'expo.out', delay: 0.15 })
  }, [loaded, reduced])

  useEffect(() => {
    camera.position.copy(intro.v < 1 ? tmp.far : new THREE.Vector3(...KEYS[0].p))
  }, [camera, tmp])

  useFrame((state, dt) => {
    const t = scrollState.home
    const time = state.clock.elapsedTime

    // Explode is a bell centred on chapter 2.
    const e = THREE.MathUtils.smoothstep(t, 0.3, 0.44) * (1 - THREE.MathUtils.smoothstep(t, 0.6, 0.72))
    explode.current = THREE.MathUtils.damp(explode.current, e, 5, dt)

    // Camera along the spline, pushed back on portrait screens so the product fits.
    pos.getPoint(t, tmp.p)
    tgt.getPoint(t, tmp.t)
    const aspect = state.size.width / state.size.height
    const fit = aspect < 1 ? 0.95 / aspect : aspect < 1.3 ? 1.12 : 1
    if (aspect < 1) tmp.t.x *= 0.2 // centre the product on phones (text stacks)
    tmp.p.sub(tmp.t).multiplyScalar(fit).add(tmp.t)
    if (!reduced) {
      tmp.p.x += scrollState.pointer.x * 0.35
      tmp.p.y += scrollState.pointer.y * 0.2
    }
    tmp.p.lerp(tmp.far, 1 - intro.v)

    const k = 1 - Math.exp(-dt * 6.5) // tight enough to keep pace with the text, loose enough to stay smooth
    camera.position.lerp(tmp.p, k)
    tmp.look.lerp(tmp.t, k)
    camera.lookAt(tmp.look)

    if (product.current) {
      const idle = reduced ? 0 : Math.sin(time * 0.35) * 0.08
      const materials = THREE.MathUtils.smoothstep(t, 0.66, 0.9) * 0.9
      product.current.rotation.y = -0.5 + idle + materials - (1 - intro.v) * 1.8
      product.current.rotation.x = reduced ? 0 : Math.sin(time * 0.5) * 0.015
      product.current.position.y = (reduced ? 0 : Math.sin(time * 0.8) * 0.035) + (1 - intro.v) * 0.4
    }
  })

  return (
    <>
      <color attach="background" args={['#0a0a0b']} />
      <fog attach="fog" args={['#0a0a0b', 9, 22]} />
      <Glow color="#ffb454" intensity={0.22} position={[0, 0.6, -6]} scale={16} />
      <Glow color="#5b7bd6" intensity={0.12} position={[-6, 2, -8]} scale={14} />

      <SonaOne ref={product} config={LOOKS[look].config} explode={explode} labels />

      <ContactShadows position-y={FLOOR_Y + 0.005} opacity={0.75} scale={7} blur={2.4} far={2} resolution={tier === 'high' ? 512 : 256} color="#000000" />
      <mesh rotation-x={-Math.PI / 2} position-y={FLOOR_Y}>
        <planeGeometry args={[26, 26]} />
        <MeshReflectorMaterial
          transparent
          alphaMap={radialAlpha()}
          blur={tier === 'high' ? [400, 100] : [200, 60]}
          resolution={tier === 'high' ? 1024 : 384}
          mixBlur={1}
          mixStrength={2.2}
          mixContrast={1}
          roughness={0.85}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0d0d0f"
          metalness={0.5}
          mirror={0.6}
        />
      </mesh>
    </>
  )
}
