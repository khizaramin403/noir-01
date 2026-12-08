import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBox, useTexture } from '@react-three/drei'
import { TEXTURES } from '../../lib/constants'
import type { AccessoryId } from '../../lib/products'
import { productGeometry, SonaOne } from './SonaOne'
import { LOOKS } from '../../store/configurator'

/* Procedural accessory models. Each is roughly 2–2.5 units across so one camera frames them all. */

function useSurface(kind: 'knit' | 'leather' | 'metal' | 'polished', hex: string, repeat: [number, number] = [4, 4]) {
  const [kn, kr, ln, lr] = useTexture([TEXTURES.knitNormal, TEXTURES.knitRough, TEXTURES.leatherNormal, TEXTURES.leatherRough])
  const material = useMemo(() => {
    const clone = (t: THREE.Texture) => {
      const c = t.clone()
      c.wrapS = c.wrapT = THREE.RepeatWrapping
      c.repeat.set(repeat[0], repeat[1])
      c.needsUpdate = true
      return c
    }
    const color = new THREE.Color(hex)
    const sheenColor = color.clone().lerp(new THREE.Color('#ffffff'), 0.35)
    switch (kind) {
      case 'knit':
        return new THREE.MeshPhysicalMaterial({ color, roughness: 0.95, roughnessMap: clone(kr), normalMap: clone(kn), normalScale: new THREE.Vector2(1.3, 1.3), sheen: 1, sheenRoughness: 0.7, sheenColor })
      case 'leather':
        return new THREE.MeshPhysicalMaterial({ color, roughness: 0.6, roughnessMap: clone(lr), normalMap: clone(ln), normalScale: new THREE.Vector2(0.7, 0.7), sheen: 0.35, sheenRoughness: 0.55, sheenColor, clearcoat: 0.1 })
      case 'metal':
        return new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: 0.3, anisotropy: 0.6 })
      case 'polished':
        return new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: 0.12 })
    }
  }, [kind, hex, kn, kr, ln, lr, repeat[0], repeat[1]])
  useEffect(() => () => material.dispose(), [material])
  return material
}

/** Soft pebble-shaped case with a zip around the equator. */
function Case({ hex }: { hex: string }) {
  const shell = useSurface('knit', hex, [6, 3])
  const zip = useSurface('polished', '#c9cbce')
  const tab = useSurface('leather', '#141416', [1, 1])
  const body = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 128, 64)
    g.scale(1.3, 0.42, 1.02)
    return g
  }, [])
  const seam = useMemo(() => {
    const g = new THREE.TorusGeometry(1, 0.018, 12, 200)
    g.rotateX(Math.PI / 2)
    g.scale(1.305, 1, 1.025)
    return g
  }, [])
  return (
    <group rotation={[0.32, -0.5, 0.05]} position-y={-0.45}>
      <mesh geometry={body} material={shell} castShadow receiveShadow />
      <mesh geometry={seam} material={zip} />
      <group position={[0.2, 0, 1.03]}>
        <RoundedBox args={[0.12, 0.05, 0.05]} radius={0.015} material={zip} />
        <RoundedBox args={[0.22, 0.03, 0.09]} radius={0.012} position={[0, -0.02, 0.09]} rotation-x={0.6} material={tab} />
      </group>
    </group>
  )
}

/** A pair of cushions leaning on each other. */
function Cushions({ hex }: { hex: string }) {
  const leather = useSurface('leather', hex, [14, 2])
  const inner = useSurface('knit', '#2c2c30', [3, 3])
  const g = productGeometry()
  // Head-facing side toward the camera, so the fabric centre shows, like cushions on a shelf.
  const one = (x: number, rot: number) => (
    <group position={[x, -0.1, 0]} rotation={[-(Math.PI / 2) + 0.35, rot, 0]} scale={[1.16 * 1.75, 1.75, 1.75]}>
      <mesh geometry={g.cushion} material={leather} castShadow receiveShadow />
      <mesh geometry={g.fabric} material={inner} position-y={-0.035} />
    </group>
  )
  return (
    <group rotation-y={-0.3}>
      {one(-0.82, 0.35)}
      {one(0.82, -0.35)}
    </group>
  )
}

/** Loosely coiled braided USB-C cable. */
function Cable({ hex }: { hex: string }) {
  const braid = useSurface('knit', hex, [240, 1])
  const metal = useSurface('polished', '#c9cbce')
  const housing = useSurface('metal', '#3a3b3f')
  const { tube, ends } = useMemo(() => {
    const pts: THREE.Vector3[] = []
    pts.push(new THREE.Vector3(-1.5, -0.05, 0.9))
    pts.push(new THREE.Vector3(-0.9, 0, 0.75))
    const loops = 3
    for (let i = 0; i <= loops * 24; i++) {
      const a = (i / 24) * Math.PI * 2
      const r = 0.72 + (i / (loops * 24)) * 0.1
      pts.push(new THREE.Vector3(Math.cos(a) * r * 1.15, 0.05 * i * (1 / 24) + Math.sin(a * 3) * 0.02, Math.sin(a) * r))
    }
    pts.push(new THREE.Vector3(1.0, 0.18, -0.4))
    pts.push(new THREE.Vector3(1.55, 0.2, -0.9))
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4)
    const tube = new THREE.TubeGeometry(curve, 900, 0.038, 16, false)
    const ends = [0, 1].map((t) => {
      const p = curve.getPointAt(t)
      const d = curve.getTangentAt(t).multiplyScalar(t === 0 ? -1 : 1)
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)
      return { p, q }
    })
    return { tube, ends }
  }, [])
  return (
    <group rotation={[1.05, 0.25, 0.12]} position-y={0.1} scale={0.78}>
      <mesh geometry={tube} material={braid} castShadow />
      {ends.map((e, i) => (
        <group key={i} position={e.p} quaternion={e.q}>
          <mesh material={housing} position-y={0.14}>
            <cylinderGeometry args={[0.06, 0.05, 0.28, 32]} />
          </mesh>
          <RoundedBox args={[0.09, 0.14, 0.035]} radius={0.015} position-y={0.34} material={metal} />
        </group>
      ))}
    </group>
  )
}

/** Milled stand with SONA One resting on it. */
function Stand({ hex }: { hex: string }) {
  const alu = useSurface('metal', hex)
  const pad = useSurface('leather', '#141416', [6, 1])
  const base = useMemo(
    () =>
      new THREE.LatheGeometry(
        new THREE.SplineCurve(
          [
            [0.0001, 0.1],
            [0.55, 0.098],
            [0.72, 0.085],
            [0.78, 0.05],
            [0.76, 0.01],
            [0.0001, 0],
          ].map(([x, y]) => new THREE.Vector2(x, y)),
        ).getPoints(48),
        128,
      ),
    [],
  )
  const rest = useMemo(() => {
    const g = new THREE.TorusGeometry(0.42, 0.055, 24, 96, Math.PI)
    return g
  }, [])
  return (
    <group position-y={-1.25} rotation-y={-0.5} scale={0.9}>
      <mesh geometry={base} material={alu} castShadow receiveShadow />
      <mesh material={alu} position-y={1.2} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 2.2, 32]} />
      </mesh>
      {/* the rest follows the headband's curve (left to right) */}
      <group position-y={2.28}>
        <mesh geometry={rest} material={alu} castShadow />
        <mesh geometry={rest} material={pad} scale={[1.02, 1.08, 1.6]} position-y={0.01} />
      </group>
      {/* canopy underside (product y ≈ 1.03) resting on top of the arc (y ≈ 2.76) */}
      <group position-y={1.91} scale={0.82}>
        <SonaOne config={LOOKS.graphite.config} />
      </group>
    </group>
  )
}

/** The replaceable knit canopy (headband pad) floating on its own. */
function Canopy({ hex }: { hex: string }) {
  const knit = useSurface('knit', hex, [1, 2])
  const clip = useSurface('metal', '#c9cbce')
  const g = productGeometry()
  return (
    <group scale={1.55} position-y={-1.35} rotation={[0.25, -0.5, 0]}>
      <mesh geometry={g.pad} material={knit} castShadow receiveShadow />
      {[1, -1].map((s) => (
        <mesh key={s} material={clip} position={[s * 0.84, 1.14, 0]} rotation-z={s * 0.85}>
          <boxGeometry args={[0.03, 0.09, 0.2]} />
        </mesh>
      ))}
    </group>
  )
}

export function AccessoryModel({ id, hex }: { id: AccessoryId; hex: string }) {
  switch (id) {
    case 'case':
      return <Case hex={hex} />
    case 'cushions':
      return <Cushions hex={hex} />
    case 'cable':
      return <Cable hex={hex} />
    case 'stand':
      return <Stand hex={hex} />
    case 'canopy':
      return <Canopy hex={hex} />
  }
}
