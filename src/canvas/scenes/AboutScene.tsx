import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import { SonaOne } from '../models/SonaOne'
import { Glow } from '../effects/Glow'
import { scrollState } from '../../lib/scrollState'
import { useApp } from '../../store/app'
import { LOOKS } from '../../store/configurator'

/** The product slowly breathing apart and back together: "we make one thing, carefully". */
export function AboutScene() {
  const reduced = useApp((s) => s.reducedMotion)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const product = useRef<THREE.Group>(null)
  const explode = useMemo(() => ({ current: 0.4 }), [])
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3(), look: new THREE.Vector3() }), [])

  useLayoutEffect(() => {
    camera.position.set(-1.8, 0.8, 11)
  }, [camera])

  useFrame((state, dt) => {
    const time = state.clock.elapsedTime
    explode.current = reduced ? 0.45 : 0.45 + Math.sin(time * 0.35) * 0.3
    const aspect = size.width / size.height
    const side = aspect > 1.1 ? -2.2 : 0
    const dist = aspect < 1 ? 9.5 / aspect : 9.6
    // drift down as the page scrolls so the product stays in frame but out of the way
    const drift = Math.min(1, window.scrollY / Math.max(1, window.innerHeight)) * 0.8
    tmp.t.set(side, drift, 0)
    tmp.p.set(side + scrollState.pointer.x * 0.35, 0.9 + drift + scrollState.pointer.y * 0.2, dist)
    const k = 1 - Math.exp(-dt * 3)
    camera.position.lerp(tmp.p, k)
    tmp.look.lerp(tmp.t, k)
    camera.lookAt(tmp.look)
    if (product.current && !reduced) product.current.rotation.y = -0.6 + time * 0.12
  })

  return (
    <>
      <color attach="background" args={['#0a0a0b']} />
      <Glow color="#ffb454" intensity={0.2} position={[0, 0.3, -6]} scale={16} />
      <SonaOne ref={product} config={LOOKS.bone.config} explode={explode} internals shadows={false} />
      <Sparkles count={70} scale={[10, 6, 4]} size={2.2} speed={0.18} opacity={0.35} color="#ffb454" />
    </>
  )
}
