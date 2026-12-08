import { useMemo } from 'react'
import * as THREE from 'three'

/** Soft radial light behind the product: cheap depth and mood. */
export function Glow({
  color = '#9ec5ff',
  intensity = 0.35,
  position = [0, 0.2, -5] as [number, number, number],
  scale = 14,
}: {
  color?: string
  intensity?: number
  position?: [number, number, number]
  scale?: number
}) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uColor: { value: new THREE.Color(color) }, uIntensity: { value: intensity } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform float uIntensity; varying vec2 vUv;
          void main() {
            float d = length(vUv - 0.5) * 2.0;
            float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.6);
            gl_FragColor = vec4(uColor * a * uIntensity, 1.0);
          }
        `,
      }),
    [],
  )
  material.uniforms.uColor.value.set(color)
  material.uniforms.uIntensity.value = intensity
  return (
    <mesh position={position} scale={scale} material={material} renderOrder={-1}>
      <planeGeometry />
    </mesh>
  )
}
