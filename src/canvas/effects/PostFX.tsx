import { Bloom, EffectComposer, N8AO, Noise, ToneMapping, Vignette } from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'
import { useApp } from '../../store/app'

export function PostFX() {
  const tier = useApp((s) => s.tier)
  const scene = useApp((s) => s.scene)
  const ao = tier === 'high' && (scene === 'home' || scene === 'studio' || scene === 'shop' || scene === 'preorder' || scene === 'specs')
  return (
    <EffectComposer key={tier} multisampling={tier === 'high' ? 4 : 0} enableNormalPass={false}>
      <N8AO enabled={ao} halfRes depthAwareUpsampling quality="medium" aoRadius={0.45} distanceFalloff={0.8} intensity={1.6} />
      <Bloom mipmapBlur resolutionScale={tier === 'high' ? 1 : 0.5} luminanceThreshold={0.95} luminanceSmoothing={0.25} intensity={0.6} radius={0.72} />
      <ToneMapping mode={ToneMappingMode.AGX} />
      <Vignette offset={0.28} darkness={0.62} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={tier === 'low' ? 0 : 0.32} />
    </EffectComposer>
  )
}
