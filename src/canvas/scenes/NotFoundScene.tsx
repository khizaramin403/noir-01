import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { CuboidCollider, Physics, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import { SonaOne } from '../models/SonaOne'
import { Glow } from '../effects/Glow'
import { LOOKS, COLORS } from '../../store/configurator'

const PALETTE = [COLORS.amber.hex, COLORS.bone.hex, COLORS.graphite.hex, COLORS.oxblood.hex, COLORS.sage.hex, COLORS.silver.hex]

/** 404: the product is dropped into a pile of ceramic pebbles. Click to toss everything. */
export default function NotFoundScene() {
  const camera = useThree((s) => s.camera)
  const bodies = useRef<(RapierRigidBody | null)[]>([])
  const product = useRef<RapierRigidBody>(null)

  const balls = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        r: 0.14 + Math.random() * 0.22,
        pos: [(Math.random() - 0.5) * 4, 2 + Math.random() * 6, (Math.random() - 0.5) * 1.6] as [number, number, number],
        color: PALETTE[i % PALETTE.length],
      })),
    [],
  )
  const materials = useMemo(
    () =>
      PALETTE.map(
        (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 }),
      ),
    [],
  )

  useEffect(() => {
    camera.position.set(0, 1.6, 9)
    camera.lookAt(0, -0.2, 0)
    const toss = () => {
      const all = [...bodies.current, product.current]
      for (const b of all) {
        if (!b) continue
        b.wakeUp()
        b.applyImpulse({ x: (Math.random() - 0.5) * 3, y: 4 + Math.random() * 4, z: (Math.random() - 0.5) * 1.5 }, true)
        b.applyTorqueImpulse({ x: Math.random() - 0.5, y: Math.random() - 0.5, z: Math.random() - 0.5 }, true)
      }
    }
    window.addEventListener('sona:toss', toss)
    return () => window.removeEventListener('sona:toss', toss)
  }, [camera])

  useFrame((state) => {
    camera.position.x = THREE.MathUtils.damp(camera.position.x, state.pointer.x * 0.6, 3, 1 / 60)
    camera.lookAt(0, -0.2, 0)
  })

  return (
    <>
      <color attach="background" args={['#0a0a0b']} />
      <Glow color="#ffb454" intensity={0.2} position={[0, 0.5, -6]} scale={16} />
      <Physics gravity={[0, -12, 0]}>
        {/* floor and invisible walls */}
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[12, 0.2, 12]} position={[0, -1.4, 0]} />
          <CuboidCollider args={[0.2, 10, 4]} position={[-4.2, 4, 0]} />
          <CuboidCollider args={[0.2, 10, 4]} position={[4.2, 4, 0]} />
          <CuboidCollider args={[6, 10, 0.2]} position={[0, 4, -1.6]} />
          <CuboidCollider args={[6, 10, 0.2]} position={[0, 4, 1.8]} />
        </RigidBody>

        <RigidBody ref={product} colliders={false} position={[0.4, 5, 0]} rotation={[0.5, 0.6, 0.3]} restitution={0.2}>
          <CuboidCollider args={[1.15, 1.2, 0.34]} position={[0, 0, 0]} />
          <group scale={0.95}>
            <SonaOne config={LOOKS.ember.config} />
          </group>
        </RigidBody>

        {balls.map((b, i) => (
          <RigidBody
            key={i}
            ref={(r) => {
              bodies.current[i] = r
            }}
            colliders="ball"
            position={b.pos}
            restitution={0.45}
            friction={0.6}
          >
            <mesh material={materials[i % materials.length]} castShadow>
              <sphereGeometry args={[b.r, 32, 32]} />
            </mesh>
          </RigidBody>
        ))}
      </Physics>
      <ContactShadows position-y={-1.2} opacity={0.7} scale={10} blur={2} far={3} resolution={512} />
    </>
  )
}
