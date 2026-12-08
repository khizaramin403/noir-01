import { Environment, Lightformer } from '@react-three/drei'
import { HDRIS, type EnvId } from '../../lib/constants'
import { useApp } from '../../store/app'
import { useConfigurator } from '../../store/configurator'

/**
 * One environment for the whole canvas. Poly Haven studio HDRI for image-based
 * lighting, plus a few Lightformers baked into the same cube map for crisp,
 * art-directed highlights on metal and ceramic.
 */
export function SceneEnvironment() {
  const scene = useApp((s) => s.scene)
  const studioEnv = useConfigurator((s) => s.env)
  const id: EnvId = scene === 'studio' ? studioEnv : 'soft'
  const hdri = HDRIS[id]
  return (
    <Environment key={id} files={hdri.file} environmentIntensity={hdri.intensity} resolution={512}>
      {/* rim strip behind, long key from above-left, thin fill from the right */}
      <Lightformer form="rect" intensity={2.4} position={[0, 3.5, -5]} scale={[10, 0.6, 1]} />
      <Lightformer form="rect" intensity={1.6} position={[-5, 2, 2]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
      <Lightformer form="rect" intensity={1.2} position={[5, 0.5, 1]} rotation-y={-Math.PI / 2} scale={[0.4, 5, 1]} />
      <Lightformer form="ring" intensity={0.8} position={[2, 4, 5]} scale={2} />
    </Environment>
  )
}
