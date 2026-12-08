import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, MeshTransmissionMaterial, Sparkles } from '@react-three/drei'
import { SonaOne } from '../models/SonaOne'
import { Glow } from '../effects/Glow'
import { gsap } from '../../lib/gsap'
import { scrollState } from '../../lib/scrollState'
import { useApp } from '../../store/app'
import { LOOKS, useConfigurator } from '../../store/configurator'

/**
 * Pre-order (and credits, with `quiet`): the product turns slowly inside a
 * refractive glass ring. On a successful reservation it does a celebratory spin.
 */
export function PreorderScene({ quiet = false }: { quiet?: boolean }) {
  const config = useConfigurator((s) => s.config)
  const celebrate = useApp((s) => s.preorderDone)
  const tier = useApp((s) => s.tier)
  const reduced = useApp((s) => s.reducedMotion)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const spin = useRef({ v: 0 })
  const product = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), look: new THREE.Vector3() }), [])
  const sparkle = useRef(0)

  useEffect(() => {
    if (!celebrate) return
    gsap.fromTo(spin.current, { v: 0 }, { v: Math.PI * 2, duration: 2.2, ease: 'expo.inOut' })
    sparkle.current = 1
  }, [celebrate])

  const desktop = size.width / size.height > 1.1
  const focusX = quiet ? (desktop ? 1.7 : 0) : desktop ? 1.35 : 0

  useFrame((state, dt) => {
    const time = state.clock.elapsedTime
    const aspect = size.width / size.height
    const dist = aspect < 1 ? 7.5 / aspect : 7.4
    tmp.p.set(-focusX + scrollState.pointer.x * 0.3, 0.4 + scrollState.pointer.y * 0.2, dist)
    const k = 1 - Math.exp(-dt * 3.5)
    camera.position.lerp(tmp.p, k)
    tmp.look.lerp(new THREE.Vector3(-focusX, desktop ? 0 : -0.9, 0), k)
    camera.lookAt(tmp.look)

    if (product.current) {
      product.current.rotation.y = (reduced ? -0.4 : time * 0.25) + spin.current.v
    }
    if (ring.current) {
      ring.current.rotation.x = 1.2 + Math.sin(time * 0.4) * 0.15
      ring.current.rotation.y = time * 0.2
    }
    sparkle.current = THREE.MathUtils.damp(sparkle.current, 0, 0.8, dt)
  })

  const look = quiet ? LOOKS.graphite.config : config

  return (
    <>
      <color attach="background" args={['#0a0a0b']} />
      <Glow color="#ffb454" intensity={quiet ? 0.12 : 0.26} position={[0, 0.3, -5]} scale={13} />
      <group scale={quiet ? 0.8 : 0.92}>
        <SonaOne ref={product} config={look} />
        {!quiet && tier !== 'low' && (
          <mesh ref={ring} position={[0, 0.05, 0]}>
            <torusGeometry args={[1.9, 0.12, 64, 200]} />
            <MeshTransmissionMaterial
              samples={tier === 'high' ? 8 : 4}
              resolution={tier === 'high' ? 1024 : 512}
              transmission={1}
              thickness={0.6}
              roughness={0.04}
              ior={1.45}
              chromaticAberration={0.08}
              anisotropicBlur={0.2}
              distortion={0.25}
              distortionScale={0.4}
              temporalDistortion={0.08}
              backside={false}
              color="#fff7ec"
              background={new THREE.Color('#0a0a0b')}
            />
          </mesh>
        )}
        {!quiet && celebrate > 0 && (
          <Sparkles key={celebrate} count={120} scale={[5, 4, 3]} size={4} speed={0.8} color="#ffb454" noise={1.2} />
        )}
        <ContactShadows position-y={-1.2} opacity={0.6} scale={7} blur={2.6} far={2} resolution={512} />
      </group>
    </>
  )
}
