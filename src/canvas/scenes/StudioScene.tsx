import { useEffect, useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { SonaOne } from '../models/SonaOne'
import { Glow } from '../effects/Glow'
import { radialAlpha } from '../effects/radialAlpha'
import { useStageOffset } from '../rigs/useStageOffset'
import { gsap } from '../../lib/gsap'
import { HDRIS } from '../../lib/constants'
import { useApp } from '../../store/app'
import { PART_ORDER, useConfigurator, type FocusId, type PartId } from '../../store/configurator'
import { setCursor } from '../../ui/cursorBus'

const FOCUS: Record<FocusId, { p: [number, number, number]; t: [number, number, number] }> = {
  overview: { p: [3.6, 1.1, 5.6], t: [0, 0, 0] },
  shell: { p: [4.9, 0.3, 2.2], t: [0.7, -0.55, 0] },
  cap: { p: [5.2, -0.3, 0.6], t: [0.9, -0.65, 0] },
  cushion: { p: [-1.1, -0.35, 3.3], t: [0.75, -0.65, 0] },
  band: { p: [1.6, 3.9, 3.6], t: [0, 0.7, 0] },
  pad: { p: [0.9, -1.0, 3.6], t: [0, 0.6, 0] },
  frame: { p: [3.3, 1.4, 3.0], t: [0.95, 0.2, 0] },
}

const FLOOR_Y = -1.2

export function StudioScene() {
  const config = useConfigurator((s) => s.config)
  const env = useConfigurator((s) => s.env)
  const autoRotate = useConfigurator((s) => s.autoRotate)
  const focus = useConfigurator((s) => s.focus)
  const captureRequest = useConfigurator((s) => s.captureRequest)
  const setActivePart = useConfigurator((s) => s.setActivePart)
  const stage = useApp((s) => s.studioStage)
  const { camera, gl, size } = useThree()
  const controls = useRef<OrbitControlsImpl>(null)
  const product = useRef<THREE.Group>(null)
  const hdri = HDRIS[env]

  // Centre the product in the stage (left of the panel on desktop, above the sheet on mobile)
  useStageOffset(stage)

  // Enter: start from the overview framing
  useLayoutEffect(() => {
    camera.position.set(...FOCUS.overview.p)
    camera.lookAt(0, 0, 0)
  }, [camera])

  // Fly the camera to the focused part
  useEffect(() => {
    const c = controls.current
    if (!c) return
    const f = FOCUS[focus]
    const aspect = size.width / size.height
    const fit = aspect < 1 ? Math.max(1.3, 0.92 / aspect) : 1
    const target = new THREE.Vector3(...f.t)
    const to = new THREE.Vector3(...f.p).sub(target).multiplyScalar(fit).add(target)
    const tl = gsap.timeline({ onUpdate: () => c.update() })
    tl.to(camera.position, { x: to.x, y: to.y, z: to.z, duration: 1.5, ease: 'power3.inOut' }, 0)
    tl.to(c.target, { x: target.x, y: target.y, z: target.z, duration: 1.5, ease: 'power3.inOut' }, 0)
    return () => {
      tl.kill()
    }
  }, [focus, camera, size])

  // Download a render: read the canvas right after the composer has drawn (priority 2).
  const pending = useRef(0)
  useEffect(() => {
    if (captureRequest) pending.current = captureRequest
  }, [captureRequest])
  useFrame(() => {
    if (!pending.current) return
    pending.current = 0
    const url = gl.domElement.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = `sona-one-${Date.now()}.png`
    a.click()
  }, 2)

  const onPick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return
    const name = (e.object as THREE.Mesh).material && ((e.object as THREE.Mesh).material as THREE.Material).name
    if (PART_ORDER.includes(name as PartId)) {
      e.stopPropagation()
      setActivePart(name as PartId)
    }
  }

  return (
    <>
      <color attach="background" args={[hdri.background]} />
      <fog attach="fog" args={[hdri.background, 10, 26]} />
      <Glow color={env === 'day' ? '#ffffff' : '#ffb454'} intensity={env === 'day' ? 0.15 : 0.16} position={[0, 0.4, -6]} scale={16} />

      <group
        onClick={onPick}
        onPointerOver={() => setCursor('Select')}
        onPointerOut={() => setCursor(null)}
      >
        <SonaOne ref={product} config={config} />
      </group>

      <ContactShadows
        position-y={FLOOR_Y}
        opacity={env === 'day' ? 0.5 : 0.8}
        scale={7}
        blur={2.2}
        far={2}
        resolution={512}
        color="#000000"
      />
      <mesh rotation-x={-Math.PI / 2} position-y={FLOOR_Y - 0.002}>
        <circleGeometry args={[9, 64]} />
        <meshStandardMaterial color={hdri.floor} roughness={0.9} metalness={0} transparent alphaMap={radialAlpha()} depthWrite={false} />
      </mesh>

      <OrbitControls
        ref={controls}
        makeDefault
        domElement={stage ?? undefined}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={2.4}
        maxDistance={16}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI / 2 + 0.12}
        autoRotate={autoRotate}
        autoRotateSpeed={0.8}
        rotateSpeed={0.7}
        zoomSpeed={0.6}
      />
    </>
  )
}
