import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { audio } from '../../lib/audio'

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uBass;
  uniform float uMid;
  uniform float uHigh;
  uniform float uCalm;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uOpacity;
  attribute float aAngle;
  attribute float aOffset;
  attribute float aSeed;
  attribute vec3 aChaos;
  varying float vAlpha;
  varying float vHeat;

  void main() {
    float a = aAngle + uTime * 0.04 * (0.4 + aSeed);
    float wave = sin(aAngle * 6.0 + uTime * 1.3) * 0.07 + sin(aAngle * 15.0 - uTime * 2.1) * 0.03;
    float spike = uHigh * 0.18 * sin(aAngle * 48.0 + uTime * 9.0) * aSeed;
    float r = 2.05 + aOffset + wave + uBass * 0.55 * (0.35 + aSeed) + uMid * 0.12 + spike;
    vec3 ring = vec3(cos(a) * r, sin(a) * r, (aSeed - 0.5) * 0.4 + aOffset * 0.6);

    vec3 jitter = vec3(
      sin(uTime * 3.1 + aSeed * 41.0),
      cos(uTime * 2.7 + aSeed * 29.0),
      sin(uTime * 2.3 + aSeed * 13.0)
    ) * (0.12 + uBass * 0.2);
    vec3 chaos = aChaos + jitter;

    vec3 pos = mix(chaos, ring, uCalm);
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.5 + aSeed) * (1.0 + uBass * 0.7) / -mv.z;

    vHeat = clamp(uBass * 0.9 * aSeed + (1.0 - uCalm) * 0.35, 0.0, 1.0);
    vAlpha = uOpacity * (0.25 + 0.75 * aSeed);
  }
`

const fragment = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vAlpha;
  varying float vHeat;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    vec3 col = mix(uColorA, uColorB, vHeat) * (1.0 + vHeat * 2.5);
    gl_FragColor = vec4(col * a * vAlpha, 1.0);
  }
`

export type RingDriver = { calm: number; opacity: number }

/** ~20k instanced points on a ring, displaced by live FFT bands from the soundtrack. */
export function AudioRing({ count = 20000, driver }: { count?: number; driver: RingDriver }) {
  const dpr = useThree((s) => s.viewport.dpr)
  const bands = useRef({ bass: 0, mid: 0, high: 0, live: false })
  const smooth = useRef({ bass: 0, mid: 0, high: 0 })

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const angle = new Float32Array(count)
    const offset = new Float32Array(count)
    const seed = new Float32Array(count)
    const chaos = new Float32Array(count * 3)
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      angle[i] = Math.random() * Math.PI * 2
      // concentrate particles near the ring, with a soft halo
      const u = Math.random()
      offset[i] = (Math.random() - 0.5) * 0.18 + (u > 0.85 ? (Math.random() - 0.3) * 1.2 : 0)
      seed[i] = Math.random()
      const r = 1.2 + Math.random() * 3.2
      const th = Math.random() * Math.PI * 2
      const ph = Math.acos(2 * Math.random() - 1)
      chaos[i * 3] = r * Math.sin(ph) * Math.cos(th) * 1.4
      chaos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.9
      chaos[i * 3 + 2] = r * Math.cos(ph) * 0.8
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aAngle', new THREE.BufferAttribute(angle, 1))
    g.setAttribute('aOffset', new THREE.BufferAttribute(offset, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.setAttribute('aChaos', new THREE.BufferAttribute(chaos, 3))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8)
    return g
  }, [count])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uBass: { value: 0 },
          uMid: { value: 0 },
          uHigh: { value: 0 },
          uCalm: { value: 1 },
          uOpacity: { value: 1 },
          uSize: { value: 26 },
          uPixelRatio: { value: 1 },
          uColorA: { value: new THREE.Color('#6cb4ff').multiplyScalar(0.8) },
          uColorB: { value: new THREE.Color('#eef5ff') },
        },
      }),
    [],
  )

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    audio.bands(t, bands.current)
    const s = smooth.current
    s.bass = THREE.MathUtils.damp(s.bass, bands.current.bass, 18, dt)
    s.mid = THREE.MathUtils.damp(s.mid, bands.current.mid, 10, dt)
    s.high = THREE.MathUtils.damp(s.high, bands.current.high, 14, dt)
    const u = material.uniforms
    u.uTime.value = t
    u.uBass.value = s.bass
    u.uMid.value = s.mid
    u.uHigh.value = s.high
    u.uCalm.value = driver.calm
    u.uOpacity.value = driver.opacity
    u.uPixelRatio.value = dpr
  })

  return <points geometry={geometry} material={material} frustumCulled={false} />
}
