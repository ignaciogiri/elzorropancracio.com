/**
 * One requestAnimationFrame for the whole app: Tempus runs these callbacks in
 * ascending order inside a single frame (the satus pattern). Anything that
 * reads scroll or tween state to draw must run after what writes it.
 *
 *   -1  Lenis.raf            components/layout/lenis
 *    0  GSAP root timeline   components/layout/gsap-sync.tsx
 *    1  R3F advance (WebGL)  features/map/components/world-raf.tsx
 *    6  Marquee              components/ui/marquee
 */
export const FRAME_ORDER = {
  lenis: -1,
  gsap: 0,
  webgl: 1,
  marquee: 6,
} as const
