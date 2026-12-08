import * as THREE from 'three'

/**
 * Procedural geometry for SONA One. Everything is authored so that the ear-cup
 * parts revolve around +Y (outward axis); the cup groups rotate that onto ±X.
 * Units: ~1 unit ≈ 11 cm. Whole product ≈ 2.3 units tall.
 */

const lathe = (pts: [number, number][], divisions = 72, segments = 128) => {
  const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)))
  const g = new THREE.LatheGeometry(curve.getPoints(divisions), segments)
  g.computeVertexNormals()
  return g
}

export function shellGeometry() {
  return lathe([
    [0.335, -0.004],
    [0.372, 0.002],
    [0.406, 0.026],
    [0.428, 0.074],
    [0.436, 0.14],
    [0.426, 0.205],
    [0.396, 0.256],
    [0.352, 0.286],
    [0.3, 0.297],
  ])
}

export function capGeometry() {
  return lathe(
    [
      [0.0001, 0.327],
      [0.12, 0.3262],
      [0.22, 0.3225],
      [0.282, 0.3148],
      [0.304, 0.3045],
      [0.3125, 0.29],
      [0.31, 0.276],
      [0.29, 0.27],
      [0.2, 0.268],
      [0.0001, 0.268],
    ],
    96,
  )
}

export function driverConeGeometry() {
  return lathe(
    [
      [0.045, 0.0],
      [0.09, 0.012],
      [0.15, 0.032],
      [0.198, 0.05],
    ],
    24,
    96,
  )
}

export function dustCapGeometry() {
  const g = new THREE.SphereGeometry(0.06, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2)
  g.scale(1, 0.45, 1)
  return g
}

export function ringGeometry(radius: number, tube: number, radial = 24, tubular = 128) {
  const g = new THREE.TorusGeometry(radius, tube, radial, tubular)
  g.rotateX(Math.PI / 2) // lie in XZ, axis along Y
  return g
}

export function cushionGeometry() {
  const g = new THREE.TorusGeometry(0.33, 0.092, 48, 160)
  g.rotateX(Math.PI / 2)
  g.scale(1, 0.92, 1)
  return g
}

export function innerFabricGeometry() {
  const g = new THREE.CircleGeometry(0.27, 96)
  g.rotateX(Math.PI / 2) // face -Y (toward the head)
  return g
}

/** Yoke: a hoop in the Y–Z plane that cradles the cup, open at the bottom. */
export function yokeGeometry(rz = 0.49, ry = 0.575) {
  class Hoop extends THREE.Curve<THREE.Vector3> {
    constructor() {
      super()
    }
    getPoint(t: number, target = new THREE.Vector3()) {
      const a = t * Math.PI
      return target.set(0, Math.sin(a) * ry, Math.cos(a) * rz)
    }
  }
  const g = new THREE.TubeGeometry(new Hoop(), 160, 0.024, 20, false)
  g.scale(0.85, 1, 1) // slightly flattened profile
  return g
}

/**
 * Sweep a superellipse cross-section along an arch in the XY plane.
 * Gives a flat band with softly rounded edges (exponent ~5) or a pillowy pad (~2.4).
 */
export function sweepArch({
  a,
  b,
  y0,
  from,
  to,
  thickness,
  width,
  exponent,
  segments = 220,
  loop = 64,
  uScale = 4,
}: {
  a: number
  b: number
  y0: number
  from: number
  to: number
  thickness: number
  width: number
  exponent: number
  segments?: number
  loop?: number
  uScale?: number
}) {
  const point = (th: number, out = new THREE.Vector3()) => out.set(a * Math.sin(th), y0 + b * Math.cos(th), 0)
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const p = new THREE.Vector3()
  const p2 = new THREE.Vector3()
  const t = new THREE.Vector3()
  const n = new THREE.Vector3()
  let s = 0
  const prev = new THREE.Vector3()
  const e = 2 / exponent
  const ha = thickness / 2
  const hb = width / 2

  for (let i = 0; i <= segments; i++) {
    const th = from + (to - from) * (i / segments)
    point(th, p)
    point(th + 1e-4, p2)
    t.subVectors(p2, p).normalize()
    n.set(-t.y, t.x, 0) // outward (curve runs left → right over the top)
    if (i > 0) s += p.distanceTo(prev)
    prev.copy(p)
    for (let j = 0; j <= loop; j++) {
      const phi = Math.PI + (j / loop) * Math.PI * 2 // seam on the inner face
      const c = Math.cos(phi)
      const sn = Math.sin(phi)
      const da = ha * Math.sign(c) * Math.pow(Math.abs(c), e)
      const db = hb * Math.sign(sn) * Math.pow(Math.abs(sn), e)
      positions.push(p.x + n.x * da, p.y + n.y * da, db)
      uvs.push(s * uScale, j / loop)
    }
  }
  const row = loop + 1
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < loop; j++) {
      const q = i * row + j
      indices.push(q, q + 1, q + row, q + 1, q + row + 1, q + row)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(indices)
  g.computeVertexNormals()

  // Make sure faces point outward: compare a top-face normal against +Y at the crown.
  const mid = Math.floor(segments / 2) * row + Math.floor(loop / 2) // phi = 2π → outer face
  const ny = g.getAttribute('normal').getY(mid)
  if (ny < 0) {
    const idx = g.getIndex()!
    for (let k = 0; k < idx.count; k += 3) {
      const tmp = idx.getX(k + 1)
      idx.setX(k + 1, idx.getX(k + 2))
      idx.setX(k + 2, tmp)
    }
    g.computeVertexNormals()
  }
  return g
}

export const BAND = { a: 0.97, b: 0.83, y0: 0.62 }

export function bandGeometry() {
  return sweepArch({
    ...BAND,
    from: -Math.PI / 2 - 0.03,
    to: Math.PI / 2 + 0.03,
    thickness: 0.056,
    width: 0.3,
    exponent: 5,
  })
}

export function padGeometry() {
  const inset = 0.064
  return sweepArch({
    a: BAND.a - inset,
    b: BAND.b - inset,
    y0: BAND.y0,
    from: -1.12,
    to: 1.12,
    thickness: 0.072,
    width: 0.25,
    exponent: 2.4,
    uScale: 3,
  })
}
