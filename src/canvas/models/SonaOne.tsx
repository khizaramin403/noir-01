import { forwardRef, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import {
  BAND,
  bandGeometry,
  capGeometry,
  cushionGeometry,
  driverConeGeometry,
  dustCapGeometry,
  innerFabricGeometry,
  padGeometry,
  ringGeometry,
  shellGeometry,
  yokeGeometry,
} from './geometry'
import { internalMaterials, useProductMaterials } from '../materials/useProductMaterials'
import type { PartId, ProductConfig } from '../../store/configurator'

/* Geometry is built once and shared by every instance (lookbook renders 8). */
let GEO: ReturnType<typeof buildGeometry> | null = null
function buildGeometry() {
  return {
    shell: shellGeometry(),
    cap: capGeometry(),
    cushion: cushionGeometry(),
    fabric: innerFabricGeometry(),
    capRing: ringGeometry(0.316, 0.0062, 16, 160),
    logoRing: ringGeometry(0.052, 0.0055, 12, 64),
    logoDot: new THREE.CylinderGeometry(0.014, 0.014, 0.006, 32),
    cone: driverConeGeometry(),
    dust: dustCapGeometry(),
    surround: ringGeometry(0.205, 0.013, 16, 96),
    basket: ringGeometry(0.232, 0.009, 12, 96),
    magnet: new THREE.CylinderGeometry(0.085, 0.085, 0.07, 48),
    pcb: new THREE.CylinderGeometry(0.27, 0.27, 0.012, 64),
    trace: ringGeometry(0.2, 0.0035, 8, 96),
    chip: new THREE.BoxGeometry(0.07, 0.014, 0.05),
    chipSmall: new THREE.BoxGeometry(0.035, 0.012, 0.035),
    yoke: yokeGeometry(),
    pivot: new THREE.CylinderGeometry(0.036, 0.036, 0.075, 32).rotateX(Math.PI / 2),
    stem: new THREE.CylinderGeometry(0.02, 0.02, 0.56, 24),
    collar: new THREE.CylinderGeometry(0.034, 0.03, 0.07, 32),
    sleeve: new THREE.CapsuleGeometry(0.042, 0.12, 8, 32),
    band: bandGeometry(),
    pad: padGeometry(),
  }
}
export function productGeometry() {
  return (GEO ??= buildGeometry())
}

/** Cup centre in product space; the whole product is shifted down to be centred. */
const CUP_X = 0.82
const CUP_Y = -0.35
const YOKE_X = 0.15
export const PRODUCT_OFFSET_Y = -0.32

type Explode = { current: number }

interface Props {
  config: ProductConfig
  explode?: Explode
  /** Force driver internals to render (story cutaway). */
  internals?: boolean
  clippingPlanes?: THREE.Plane[]
  labels?: boolean
  shadows?: boolean
  children?: ReactNode
}

export const SonaOne = forwardRef<THREE.Group, Props>(function SonaOne(
  { config, explode, internals = false, clippingPlanes, labels = false, shadows = true, children },
  ref,
) {
  const mats = useProductMaterials(config, clippingPlanes)
  const g = productGeometry()
  const band = useRef<THREE.Group>(null)
  const pad = useRef<THREE.Group>(null)
  const zero = useMemo(() => ({ current: 0 }), [])
  const ex = explode ?? zero

  useFrame(() => {
    const e = ex.current
    if (band.current) band.current.position.y = 0.42 * e
    if (pad.current) pad.current.position.y = 0.2 * e
  })

  return (
    <group ref={ref} dispose={null}>
      <group position-y={PRODUCT_OFFSET_Y}>
        <Side side={1} mats={mats} g={g} ex={ex} internals={internals} labels={labels} shadows={shadows} />
        <Side side={-1} mats={mats} g={g} ex={ex} internals={internals} labels={false} shadows={shadows} />

        {/* Headband */}
        <group ref={band}>
          <mesh geometry={g.band} material={mats.band} castShadow={shadows} receiveShadow />
          {[1, -1].map((s) => (
            <mesh key={s} geometry={g.sleeve} material={mats.frame} position={[s * BAND.a, BAND.y0 + 0.02, 0]} castShadow={shadows} />
          ))}
          {labels && <Label position={[0, BAND.y0 + BAND.b + 0.08, 0]} ex={ex} title="Aluminium frame" note="212 g in all, easy to forget" />}
        </group>
        <group ref={pad}>
          <mesh geometry={g.pad} material={mats.pad} castShadow={shadows} receiveShadow />
        </group>
        {children}
      </group>
    </group>
  )
})

function Side({
  side,
  mats,
  g,
  ex,
  internals,
  labels,
  shadows,
}: {
  side: 1 | -1
  mats: Record<PartId, THREE.MeshPhysicalMaterial>
  g: ReturnType<typeof productGeometry>
  ex: Explode
  internals: boolean
  labels: boolean
  shadows: boolean
}) {
  const root = useRef<THREE.Group>(null)
  const cushion = useRef<THREE.Group>(null)
  const driver = useRef<THREE.Group>(null)
  const magnet = useRef<THREE.Group>(null)
  const pcb = useRef<THREE.Group>(null)
  const shell = useRef<THREE.Group>(null)
  const cap = useRef<THREE.Group>(null)
  const inside = useRef<THREE.Group>(null)

  useFrame(() => {
    const e = ex.current
    if (!root.current) return
    root.current.position.x = side * (CUP_X + 0.3 * e)
    cushion.current!.position.y = -0.42 * e
    driver.current!.position.y = -0.1 * e
    magnet.current!.position.y = 0.14 * e
    pcb.current!.position.y = 0.36 * e
    shell.current!.position.y = 0.6 * e
    cap.current!.position.y = 0.95 * e
    inside.current!.visible = internals || e > 0.002
  })

  const cast = shadows
  return (
    <group ref={root} position={[side * CUP_X, CUP_Y, 0]}>
      {/* Cup, authored along +Y then rotated so +Y points away from the head */}
      <group rotation-z={-side * (Math.PI / 2)}>
        <group scale={[1.16, 1, 1]}>
          <group ref={cushion}>
            <mesh geometry={g.cushion} material={mats.cushion} position-y={-0.056} castShadow={cast} receiveShadow />
            <mesh geometry={g.fabric} material={internalMaterials.fabric} position-y={-0.02} />
            {labels && <Label position={[0, -0.2, 0.42]} ex={ex} title="Cushions that remember" note="Swap them with a click" />}
          </group>

          <group ref={inside}>
            <group ref={driver} position-y={0.03}>
              <mesh geometry={g.cone} material={internalMaterials.cone} />
              <mesh geometry={g.dust} material={internalMaterials.cone} position-y={0.01} />
              <mesh geometry={g.surround} material={internalMaterials.surround} position-y={0.05} />
              <mesh geometry={g.basket} material={internalMaterials.gold} position-y={0.055} />
              {labels && <Label position={[0, 0.02, -0.45]} ex={ex} title="The 40 mm driver" note="Light, stiff beryllium dome" accent />}
            </group>
            <group ref={magnet} position-y={0.12}>
              <mesh geometry={g.magnet} material={internalMaterials.chrome} />
            </group>
            <group ref={pcb} position-y={0.2}>
              <mesh geometry={g.pcb} material={internalMaterials.pcb} />
              <mesh geometry={g.trace} material={internalMaterials.gold} position-y={0.007} />
              <mesh geometry={g.chip} material={internalMaterials.chip} position={[0.06, 0.012, 0.02]} />
              <mesh geometry={g.chipSmall} material={internalMaterials.chip} position={[-0.08, 0.012, -0.05]} />
              <mesh geometry={g.chipSmall} material={internalMaterials.chip} position={[-0.03, 0.012, 0.1]} />
              {labels && <Label position={[0, 0.03, 0.46]} ex={ex} title="H2 audio chip" note="Listens so you don't have to" />}
            </group>
          </group>

          <group ref={shell}>
            <mesh geometry={g.shell} material={mats.shell} castShadow={cast} receiveShadow />
          </group>

          <group ref={cap}>
            <mesh geometry={g.cap} material={mats.cap} castShadow={cast} receiveShadow />
            <mesh geometry={g.capRing} material={mats.frame} position-y={0.29} />
            <mesh geometry={g.logoRing} material={mats.frame} position-y={0.3265} />
            <mesh geometry={g.logoDot} material={mats.frame} position-y={0.328} />
            {labels && <Label position={[0, 0.34, 0]} ex={ex} title="Machined cap" note="Hand-brushed, 0.8 mm thin" />}
          </group>
        </group>
      </group>

      {/* Yoke + telescoping stem (not rotated with the cup) */}
      <group position-x={side * YOKE_X}>
        <mesh geometry={g.yoke} material={mats.frame} castShadow={cast} />
        <mesh geometry={g.pivot} material={mats.frame} position={[0, 0, 0.455]} castShadow={cast} />
        <mesh geometry={g.pivot} material={mats.frame} position={[0, 0, -0.455]} castShadow={cast} />
        <mesh geometry={g.collar} material={mats.frame} position-y={0.6} castShadow={cast} />
        <mesh geometry={g.stem} material={mats.frame} position-y={0.6 + 0.28} castShadow={cast} />
      </group>
    </group>
  )
}

function Label({
  position,
  ex,
  title,
  note,
  accent,
}: {
  position: [number, number, number]
  ex: Explode
  title: string
  note: string
  accent?: boolean
}) {
  const el = useRef<HTMLDivElement>(null)
  useFrame(() => {
    if (!el.current) return
    const o = THREE.MathUtils.smoothstep(ex.current, 0.55, 0.95)
    el.current.style.opacity = String(o)
    el.current.style.transform = `translate3d(0, ${(1 - o) * 10}px, 0)`
  })
  return (
    <Html position={position} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
      <div ref={el} style={{ opacity: 0 }} className="flex items-center gap-2 whitespace-nowrap">
        <span className={`block h-2 w-2 rounded-full ${accent ? 'bg-accent' : 'bg-paper'} shadow-[0_0_12px_rgba(255,180,84,0.8)]`} />
        <span className="glass rounded-full px-3 py-1.5 text-[11px] leading-tight">
          <span className="block font-semibold text-paper">{title}</span>
          <span className="block text-mute">{note}</span>
        </span>
      </div>
    </Html>
  )
}
