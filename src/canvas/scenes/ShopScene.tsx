import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { AccessoryModel } from '../models/Accessories'
import { Glow } from '../effects/Glow'
import { radialAlpha } from '../effects/radialAlpha'
import { useStageOffset } from '../rigs/useStageOffset'
import { gsap } from '../../lib/gsap'
import { scrollState } from '../../lib/scrollState'
import { useApp } from '../../store/app'

const FLOOR_Y = -1.25

/** Product-photography style turntable for whichever accessory is in focus. */
export function ShopScene() {
  const focus = useApp((s) => s.shopFocus)
  const hex = useApp((s) => s.shopHex)
  const stage = useApp((s) => s.studioStage)
  const reduced = useApp((s) => s.reducedMotion)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const turn = useRef<THREE.Group>(null)
  const pop = useRef<THREE.Group>(null)
  const tmp = useMemo(() => new THREE.Vector3(), [])

  useStageOffset(stage)

  useLayoutEffect(() => {
    camera.position.set(0, 1, 7)
    camera.lookAt(0, -0.1, 0)
  }, [camera])

  // A small "reveal" whenever the focused item or colour changes.
  useEffect(() => {
    if (!pop.current) return
    gsap.fromTo(pop.current.scale, { x: 0.86, y: 0.86, z: 0.86 }, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'expo.out' })
    gsap.fromTo(pop.current.rotation, { y: -0.6 }, { y: 0, duration: 1.2, ease: 'expo.out' })
  }, [focus, hex])

  // Flat items (a coil, a pair of cushions) would go edge-on in a full spin, so they sway instead.
  const sway = focus === 'cable' || focus === 'cushions'
  useFrame((state, dt) => {
    if (turn.current && !reduced) {
      if (sway) turn.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.4
      else turn.current.rotation.y += dt * 0.22
    }
    const aspect = size.width / size.height
    const dist = aspect < 1 ? 9.5 : 7
    tmp.set(scrollState.pointer.x * 0.3, 0.9 + scrollState.pointer.y * 0.2, dist)
    camera.position.lerp(tmp, 1 - Math.exp(-dt * 3))
    camera.lookAt(0, -0.1, 0)
  })

  return (
    <>
      <color attach="background" args={['#0d0d0f']} />
      <fog attach="fog" args={['#0d0d0f', 10, 24]} />
      <Glow color="#ffb454" intensity={0.16} position={[0, 0.4, -6]} scale={15} />
      <group ref={pop}>
        <group ref={turn}>
          <Suspense fallback={null}>
            <AccessoryModel key={focus} id={focus} hex={hex} />
          </Suspense>
        </group>
      </group>
      <ContactShadows position-y={FLOOR_Y} opacity={0.75} scale={7} blur={2.4} far={2.5} resolution={512} />
      <mesh rotation-x={-Math.PI / 2} position-y={FLOOR_Y - 0.002}>
        <circleGeometry args={[9, 64]} />
        <meshStandardMaterial color="#0d0d0f" roughness={0.9} transparent alphaMap={radialAlpha()} depthWrite={false} />
      </mesh>
    </>
  )
}
