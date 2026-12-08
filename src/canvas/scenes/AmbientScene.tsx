import { useLayoutEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import { Glow } from '../effects/Glow'
import { scrollState } from '../../lib/scrollState'

/** Quiet backdrop for reading pages (Journal, Support, Legal): warm light and drifting dust. */
export function AmbientScene() {
  const camera = useThree((s) => s.camera)
  useLayoutEffect(() => {
    camera.position.set(0, 0, 8)
    camera.lookAt(0, 0, 0)
  }, [camera])
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 2)
    camera.position.x += (scrollState.pointer.x * 0.4 - camera.position.x) * k
    camera.position.y += (scrollState.pointer.y * 0.25 - camera.position.y) * k
    camera.lookAt(0, 0, 0)
  })
  return (
    <>
      <color attach="background" args={['#0a0a0b']} />
      <Glow color="#ffb454" intensity={0.14} position={[3, 2, -6]} scale={16} />
      <Glow color="#5b7bd6" intensity={0.08} position={[-5, -2, -7]} scale={14} />
      <Sparkles count={90} scale={[14, 9, 6]} size={2} speed={0.15} opacity={0.3} color="#f2efe9" />
    </>
  )
}
