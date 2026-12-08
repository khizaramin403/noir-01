/**
 * Mutable, non-reactive bridge between DOM scroll (GSAP ScrollTrigger / Lenis)
 * and the WebGL scenes. Written by pages, read inside useFrame.
 * Never put this in React state: it changes every frame.
 */
export const scrollState = {
  /** 0..1 progress through the landing page track */
  home: 0,
  /** 0..1 progress through the story page track */
  story: 0,
  /** Lenis velocity (px/frame), damped by consumers */
  velocity: 0,
  /** pointer in NDC, updated globally */
  pointer: { x: 0, y: 0 },
}
