import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { SonaOne } from '../models/SonaOne'
import { AudioRing, type RingDriver } from '../effects/AudioRing'
import { Glow } from '../effects/Glow'
import { scrollState } from '../../lib/scrollState'
import { useApp } from '../../store/app'
import { LOOKS } from '../../store/configurator'

const KEYS: { p: [number, number, number]; t: [number, number, number] }[] = [
  { p: [-1.3, 0.1, 8.6], t: [-1.3, 0, 0] }, // sound, visualised (text left → product right)
  { p: [3.0, 1.3, 4.6], t: [1.05, -0.25, 0] }, // cutaway (text right → product left)
  { p: [-1.5, 0.2, 10], t: [-1.5, 0, 0] }, // ANC: chaos → calm (text left)
  { p: [-1.4, 0.7, 6.8], t: [1.0, 0, 0] }, // specs (text right)
]

const smooth = THREE.MathUtils.smoothstep

export function StoryScene() {
  const tier = useApp((s) => s.tier)
  const reduced = useApp((s) => s.reducedMotion)
  const camera = useThree((s) => s.camera)
  const product = useRef<THREE.Group>(null)
  const clip = useMemo(() => [new THREE.Plane(new THREE.Vector3(0, 0, -1), 3)], [])
  const driver = useMemo<RingDriver>(() => ({ calm: 1, opacity: 1 }), [])
  const config = LOOKS.graphite.config

  const { pos, tgt } = useMemo(
    () => ({
      pos: new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.p)), false, 'centripetal'),
      tgt: new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.t)), false, 'centripetal'),
    }),
    [],
  )
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3(), look: new THREE.Vector3() }), [])

  useFrame((state, dt) => {
    const t = scrollState.story
    const time = state.clock.elapsedTime

    // Cutaway: clipping plane sweeps from in front of the product to its centre.
    const cut = smooth(t, 0.22, 0.34) * (1 - smooth(t, 0.48, 0.56))
    clip[0].constant = THREE.MathUtils.lerp(2.5, 0.0, cut)

    // Ring: fades during the cutaway, scatters into noise, then "cancels" back into order.
    const scatter = smooth(t, 0.5, 0.6) * (1 - smooth(t, 0.66, 0.84))
    driver.calm = THREE.MathUtils.damp(driver.calm, 1 - scatter, 4, dt)
    driver.opacity = THREE.MathUtils.damp(driver.opacity, 1 - cut * 0.85, 4, dt)

    pos.getPoint(t, tmp.p)
    tgt.getPoint(t, tmp.t)
    const aspect = state.size.width / state.size.height
    const fit = aspect < 1 ? 1.2 / aspect : 1
    tmp.p.sub(tmp.t).multiplyScalar(fit).add(tmp.t)
    if (aspect < 1) tmp.t.x *= 0.2
    const k = 1 - Math.exp(-dt * 6.5) // tight enough to keep pace with the text, loose enough to stay smooth
    camera.position.lerp(tmp.p, k)
    tmp.look.lerp(tmp.t, k)
    camera.lookAt(tmp.look)

    if (product.current) {
      const specs = smooth(t, 0.7, 1)
      product.current.rotation.y = (reduced ? 0 : Math.sin(time * 0.3) * 0.12) * (1 - cut) + specs * 0.8
      product.current.position.y = reduced ? 0 : Math.sin(time * 0.7) * 0.03
    }
  })

  return (
    <>
      <color attach="background" args={['#070708']} />
      <Glow color="#ff9a3c" intensity={0.2} position={[0, 0, -5]} scale={14} />
      <SonaOne ref={product} config={config} clippingPlanes={clip} internals shadows={false} />
      <group position-z={-0.6}>
        <AudioRing count={tier === 'high' ? 22000 : tier === 'mid' ? 12000 : 6000} driver={driver} />
      </group>
    </>
  )
}
