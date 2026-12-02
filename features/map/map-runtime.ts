import { Vector3 } from 'three'

/**
 * Per-frame values shared between scene objects without React re-renders
 * (the chase camera follows the plane). Mutated in useFrame / GSAP only.
 */
export const flightRuntime = {
  active: false,
  /** 0..1 along the route. */
  progress: 0,
  /** 0..1 how fast the plane is going (FOV kick). */
  speed: 0,
  /** 0..1 through the last half-second (camera push-in on the destination). */
  landing: 0,
  position: new Vector3(),
  tangent: new Vector3(0, 0, -1),
  /** Where the leg starts and where the plane will settle. */
  origin: new Vector3(),
  destination: new Vector3(),
  /** Highest point of the arc. */
  apex: new Vector3(),
}

/** Whether the user asked for less motion. Read once per frame, cheap. */
export function prefersReducedMotion(): boolean {
  return (
    globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  )
}
