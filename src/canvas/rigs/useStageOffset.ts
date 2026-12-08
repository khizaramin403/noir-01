import { useLayoutEffect } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'

/**
 * Shift the camera's projection so the scene is centred inside a DOM element
 * (the "stage") instead of the full-screen canvas. Used where a panel or grid
 * covers part of the screen: Studio, Shop.
 */
export function useStageOffset(stage: HTMLElement | null) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    const apply = () => {
      if (!stage) return cam.clearViewOffset()
      const r = stage.getBoundingClientRect()
      const dx = r.left + r.width / 2 - window.innerWidth / 2
      const dy = r.top + r.height / 2 - window.innerHeight / 2
      cam.setViewOffset(size.width, size.height, -dx, -dy, size.width, size.height)
    }
    apply()
    const ro = new ResizeObserver(apply)
    if (stage) ro.observe(stage)
    window.addEventListener('resize', apply)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', apply)
      cam.clearViewOffset()
    }
  }, [camera, stage, size])
}
