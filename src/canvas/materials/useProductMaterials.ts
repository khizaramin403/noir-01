import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useTexture } from '@react-three/drei'
import { gsap } from '../../lib/gsap'
import { TEXTURES } from '../../lib/constants'
import { COLORS, PART_ORDER, type MaterialId, type PartId, type ProductConfig } from '../../store/configurator'

type Maps = { normal: THREE.Texture; rough: THREE.Texture }

interface Preset {
  metalness: number
  roughness: number
  clearcoat: number
  clearcoatRoughness: number
  anisotropy: number
  sheen: number
  sheenRoughness: number
  normalScale: number
  envMapIntensity: number
  maps: 'leather' | 'knit' | null
}

const PRESETS: Record<MaterialId, Preset> = {
  polymer: { metalness: 0, roughness: 0.44, clearcoat: 0.35, clearcoatRoughness: 0.42, anisotropy: 0, sheen: 0, sheenRoughness: 0.5, normalScale: 0, envMapIntensity: 1, maps: null },
  aluminium: { metalness: 1, roughness: 0.3, clearcoat: 0, clearcoatRoughness: 0, anisotropy: 0.6, sheen: 0, sheenRoughness: 0.5, normalScale: 0, envMapIntensity: 1.15, maps: null },
  steel: { metalness: 1, roughness: 0.13, clearcoat: 0, clearcoatRoughness: 0, anisotropy: 0.3, sheen: 0, sheenRoughness: 0.5, normalScale: 0, envMapIntensity: 1.25, maps: null },
  ceramic: { metalness: 0, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.03, anisotropy: 0, sheen: 0, sheenRoughness: 0.5, normalScale: 0, envMapIntensity: 1.1, maps: null },
  leather: { metalness: 0, roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.5, anisotropy: 0, sheen: 0.35, sheenRoughness: 0.55, normalScale: 0.75, envMapIntensity: 1, maps: 'leather' },
  knit: { metalness: 0, roughness: 0.95, clearcoat: 0, clearcoatRoughness: 0, anisotropy: 0, sheen: 1, sheenRoughness: 0.7, normalScale: 1.25, envMapIntensity: 0.9, maps: 'knit' },
}

/** Texture tiling per part (cushion is a torus, pad is a swept arch). */
const REPEAT: Partial<Record<PartId, [number, number]>> = {
  cushion: [14, 2],
  pad: [1, 2],
}

function cloneMaps(src: Maps, repeat: [number, number]): Maps {
  const set = (t: THREE.Texture) => {
    const c = t.clone()
    c.wrapS = c.wrapT = THREE.RepeatWrapping
    c.repeat.set(repeat[0], repeat[1])
    c.anisotropy = 8
    c.needsUpdate = true
    return c
  }
  return { normal: set(src.normal), rough: set(src.rough) }
}

function apply(
  mat: THREE.MeshPhysicalMaterial,
  materialId: MaterialId,
  hex: string,
  maps: Record<'leather' | 'knit', Maps>,
  animate: boolean,
) {
  const p = PRESETS[materialId]
  const target = new THREE.Color(hex)
  const sheenTarget = target.clone().lerp(new THREE.Color('#ffffff'), 0.35)
  const nextNormal = p.maps ? maps[p.maps].normal : null
  const nextRough = p.maps ? maps[p.maps].rough : null
  if (mat.normalMap !== nextNormal || mat.roughnessMap !== nextRough) {
    mat.normalMap = nextNormal
    mat.roughnessMap = nextRough
    mat.needsUpdate = true
  }
  mat.normalScale.setScalar(p.normalScale)

  const values = {
    metalness: p.metalness,
    roughness: p.roughness,
    clearcoat: p.clearcoat,
    clearcoatRoughness: p.clearcoatRoughness,
    anisotropy: p.anisotropy,
    sheen: p.sheen,
    sheenRoughness: p.sheenRoughness,
    envMapIntensity: p.envMapIntensity,
  }
  gsap.killTweensOf(mat)
  gsap.killTweensOf(mat.color)
  gsap.killTweensOf(mat.sheenColor)
  if (animate) {
    const d = 0.7
    gsap.to(mat, { ...values, duration: d, ease: 'power2.inOut' })
    gsap.to(mat.color, { r: target.r, g: target.g, b: target.b, duration: d, ease: 'power2.inOut' })
    gsap.to(mat.sheenColor, { r: sheenTarget.r, g: sheenTarget.g, b: sheenTarget.b, duration: d, ease: 'power2.inOut' })
  } else {
    Object.assign(mat, values)
    mat.color.copy(target)
    mat.sheenColor.copy(sheenTarget)
  }
}

/**
 * One MeshPhysicalMaterial per configurable part. Config changes tween colour
 * and surface values instead of swapping materials, so switches feel physical.
 */
export function useProductMaterials(config: ProductConfig, clippingPlanes?: THREE.Plane[]) {
  const [leatherNormal, leatherRough, knitNormal, knitRough] = useTexture([
    TEXTURES.leatherNormal,
    TEXTURES.leatherRough,
    TEXTURES.knitNormal,
    TEXTURES.knitRough,
  ])

  const materials = useMemo(() => {
    const out = {} as Record<PartId, THREE.MeshPhysicalMaterial>
    for (const part of PART_ORDER) {
      out[part] = new THREE.MeshPhysicalMaterial({
        side: clippingPlanes || part === 'shell' || part === 'band' ? THREE.DoubleSide : THREE.FrontSide,
        clippingPlanes: clippingPlanes ?? null,
        clipShadows: true,
      })
      out[part].name = part
    }
    return out
  }, [clippingPlanes])

  const partMaps = useMemo(() => {
    const src = {
      leather: { normal: leatherNormal, rough: leatherRough },
      knit: { normal: knitNormal, rough: knitRough },
    }
    const out = {} as Record<PartId, Record<'leather' | 'knit', Maps>>
    for (const part of PART_ORDER) {
      const r = REPEAT[part] ?? [1, 1]
      out[part] = { leather: cloneMaps(src.leather, r), knit: cloneMaps(src.knit, r) }
    }
    return out
  }, [leatherNormal, leatherRough, knitNormal, knitRough])

  const first = useRef(true)
  useEffect(() => {
    for (const part of PART_ORDER) {
      const { material, color } = config[part]
      apply(materials[part], material, COLORS[color].hex, partMaps[part], !first.current)
    }
    first.current = false
  }, [config, materials, partMaps])

  useEffect(
    () => () => {
      for (const part of PART_ORDER) materials[part].dispose()
    },
    [materials],
  )

  return materials
}

/** Fixed materials for internal components and the inner fabric. */
export const internalMaterials = {
  cone: new THREE.MeshPhysicalMaterial({ color: '#1b1b1d', roughness: 0.6, sheen: 0.4, sheenColor: new THREE.Color('#444') }),
  surround: new THREE.MeshStandardMaterial({ color: '#0e0e0f', roughness: 0.85 }),
  chrome: new THREE.MeshStandardMaterial({ color: '#e8e8ea', metalness: 1, roughness: 0.08 }),
  gold: new THREE.MeshStandardMaterial({ color: '#e0b56a', metalness: 1, roughness: 0.25 }),
  pcb: new THREE.MeshPhysicalMaterial({ color: '#0d2019', roughness: 0.35, clearcoat: 0.6 }),
  chip: new THREE.MeshStandardMaterial({ color: '#111113', roughness: 0.4, metalness: 0.2 }),
  fabric: new THREE.MeshPhysicalMaterial({ color: '#19191b', roughness: 1, sheen: 1, sheenRoughness: 0.8, sheenColor: new THREE.Color('#3a3a3e') }),
}
