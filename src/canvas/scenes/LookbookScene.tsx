import { memo, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, PerspectiveCamera, RenderTexture } from '@react-three/drei'
import { SonaOne } from '../models/SonaOne'
import { Glow } from '../effects/Glow'
import { HDRIS } from '../../lib/constants'
import { CARD_GAP, CARD_H, CARD_W, lookbookState } from '../../lib/lookbookState'
import { LOOK_IDS, LOOKS, type LookId } from '../../store/configurator'
import { setCursor } from '../../ui/cursorBus'
import { audio } from '../../lib/audio'
import { scrollState } from '../../lib/scrollState'

const ANGLES: { cam: [number, number, number]; rot: number }[] = [
  { cam: [0, 0.3, 6.4], rot: -0.55 },
  { cam: [2.8, 0.9, 5.2], rot: 0.2 },
  { cam: [-1.6, 2.6, 5.4], rot: -0.9 },
  { cam: [0.4, -0.3, 5.8], rot: 0.7 },
  { cam: [3.4, 0.2, 4.4], rot: -1.4 },
  { cam: [-2.4, 0.6, 5.6], rot: 0.35 },
  { cam: [0.2, 1.8, 6.0], rot: -0.2 },
  { cam: [-3.2, -0.2, 4.6], rot: 1.1 },
]

const vertex = /* glsl */ `
  uniform float uVelocity;
  uniform float uHover;
  varying vec2 vUv;
  #define PI 3.14159265
  void main() {
    vUv = uv;
    vec3 p = position;
    // fabric-like drag: the centre of the card lags behind the edges
    p.x -= sin(uv.y * PI) * uVelocity * 0.12;
    p.z += sin(uv.x * PI) * sin(uv.y * PI) * (uHover * 0.12 - abs(uVelocity) * 0.08);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uVelocity;
  uniform float uHover;
  uniform float uReveal;
  uniform vec2 uSize;
  varying vec2 vUv;

  float roundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    float zoom = 1.1 - uHover * 0.08;
    vec2 uv = (vUv - 0.5) / zoom + 0.5;
    float shift = uVelocity * 0.02;
    vec3 col;
    col.r = texture2D(uMap, uv + vec2(shift, 0.0)).r;
    col.g = texture2D(uMap, uv).g;
    col.b = texture2D(uMap, uv - vec2(shift, 0.0)).b;
    col *= 0.85 + uHover * 0.25;

    vec2 p = (vUv - 0.5) * uSize;
    float d = roundBox(p, uSize * 0.5, 0.06);
    float mask = 1.0 - smoothstep(-0.004, 0.004, d);
    // reveal wipe from the bottom
    mask *= 1.0 - smoothstep(uReveal - 0.06, uReveal, vUv.y);
    gl_FragColor = vec4(col, mask);
  }
`

/** The card texture: a tiny photo studio rendered once into an FBO. */
const CardStudio = memo(function CardStudio({ id, index }: { id: LookId; index: number }) {
  const look = LOOKS[id]
  const a = ANGLES[index % ANGLES.length]
  return (
    <>
      <PerspectiveCamera makeDefault position={a.cam} fov={30} onUpdate={(c) => c.lookAt(0, -0.05, 0)} />
      <color attach="background" args={[look.tint]} />
      <Environment files={HDRIS.soft.file} environmentIntensity={1} />
      <Glow color="#ffffff" intensity={0.12} position={[0, 0.4, -4]} scale={10} />
      <group rotation-y={a.rot}>
        <SonaOne config={look.config} shadows={false} />
      </group>
      <ContactShadows position-y={-1.2} opacity={0.7} scale={6} blur={2.4} far={2} frames={1} />
    </>
  )
})

function Card({ id, index, count }: { id: LookId; index: number; count: number }) {
  const mesh = useRef<THREE.Mesh>(null)
  const hover = useRef(0)
  const hovered = useRef(false)
  const reveal = useRef(0)
  const start = useRef(-1)
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        uniforms: {
          uMap: { value: null },
          uVelocity: { value: 0 },
          uHover: { value: 0 },
          uReveal: { value: 0 },
          uSize: { value: new THREE.Vector2(CARD_W, CARD_H) },
        },
      }),
    [],
  )
  const total = count * CARD_GAP

  useFrame((state, dt) => {
    const m = mesh.current
    if (!m) return
    const raw = index * CARD_GAP - lookbookState.current
    const x = THREE.MathUtils.euclideanModulo(raw + total / 2, total) - total / 2
    m.position.x = x
    m.position.z = -x * x * 0.045
    m.rotation.y = -x * 0.07
    hover.current = THREE.MathUtils.damp(hover.current, hovered.current ? 1 : 0, 8, dt)
    if (start.current < 0) start.current = state.clock.elapsedTime
    const since = state.clock.elapsedTime - start.current
    reveal.current = THREE.MathUtils.damp(reveal.current, since > 0.35 + index * 0.07 ? 1.08 : 0, 3.2, dt)
    material.uniforms.uVelocity.value = lookbookState.velocity
    material.uniforms.uHover.value = hover.current
    material.uniforms.uReveal.value = reveal.current
  })

  return (
    <mesh
      ref={mesh}
      onPointerOver={(e) => {
        e.stopPropagation()
        hovered.current = true
        setCursor('View')
        audio.blip(1500)
      }}
      onPointerOut={() => {
        hovered.current = false
        setCursor('Drag')
      }}
      onClick={(e) => {
        if (lookbookState.moved > 6 || lookbookState.modalOpen) return
        e.stopPropagation()
        lookbookState.onSelect?.(id)
      }}
    >
      <planeGeometry args={[CARD_W, CARD_H, 32, 32]} />
      <primitive object={material} attach="material">
        <RenderTexture attach="uniforms-uMap-value" width={744} height={960} frames={3} samples={4}>
          <CardStudio id={id} index={index} />
        </RenderTexture>
      </primitive>
    </mesh>
  )
}

export function LookbookScene() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const look = useMemo(() => new THREE.Vector3(), [])
  const target = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, dt) => {
    const s = lookbookState
    const prev = s.current
    s.current = THREE.MathUtils.damp(s.current, s.target, 6, dt)
    const v = (s.current - prev) / Math.max(dt, 1e-3)
    s.velocity = THREE.MathUtils.damp(s.velocity, THREE.MathUtils.clamp(v * 0.08, -1.5, 1.5), 8, dt)
    s.centerIndex = THREE.MathUtils.euclideanModulo(Math.round(s.current / CARD_GAP), LOOK_IDS.length)

    const aspect = size.width / size.height
    const z = aspect < 1 ? 5.6 / aspect : 7.2
    const k = 1 - Math.exp(-dt * 4)
    target.set(scrollState.pointer.x * 0.35, 0.05 + scrollState.pointer.y * 0.2, z)
    camera.position.lerp(target, k)
    look.lerp(target.set(0, 0, 0), k)
    camera.lookAt(look)
  })

  return (
    <>
      <color attach="background" args={['#0a0a0b']} />
      <Glow color="#ffb454" intensity={0.12} position={[0, 0, -6]} scale={18} />
      {LOOK_IDS.map((id, i) => (
        <Card key={id} id={id} index={i} count={LOOK_IDS.length} />
      ))}
    </>
  )
}
