import { CubicBezierCurve3, Vector3 } from 'three'

/**
 * The travel-map flight: a paper plane flies a gentle arc above the board
 * from one stop to the next while its route is inked onto the map. Pure maths
 * here (curve, easing, timing), so the motion is testable.
 */

/** CSS-style cubic-bezier easing (x1, y1, x2, y2), solved by Newton + bisection. */
export function cubicBezierEasing(x1: number, y1: number, x2: number, y2: number) {
  const bx = (t: number) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t
  const by = (t: number) => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t
  const dx = (t: number) => 3 * (1 - t) * (1 - t) * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t * t * (1 - x2)
  return (x: number): number => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let t = x
    for (let i = 0; i < 8; i++) {
      const err = bx(t) - x
      const d = dx(t)
      if (Math.abs(err) < 1e-6) return by(t)
      if (Math.abs(d) < 1e-6) break
      t -= err / d
    }
    let lo = 0
    let hi = 1
    t = x
    for (let i = 0; i < 30; i++) {
      const value = bx(t)
      if (Math.abs(value - x) < 1e-6) break
      if (value < x) lo = t
      else hi = t
      t = (lo + hi) / 2
    }
    return by(t)
  }
}

/** Ease in and out, with no stall at the end: the iris follows straight away. */
export const FLIGHT_EASE = cubicBezierEasing(0.42, 0, 0.6, 0.9)

/** Seconds between touchdown and `landed()`: a tiny settle, no more. */
export const SETTLE_SECONDS = 0.2
/** The camera's push-in on the destination takes the last this-many seconds. */
export const PUSH_IN_SECONDS = 0.5

/** Flight duration in seconds: 2.4s for a hop, up to 3.0s across the country. */
export function flightDuration(distance: number, reducedMotion = false): number {
  const seconds = Math.min(3.0, Math.max(2.4, 2.4 + distance * 0.12))
  return reducedMotion ? seconds * 0.6 : seconds
}

/** A modest cruise altitude above the board for a leg of this length. */
export function cruiseAltitude(distance: number): number {
  return Math.min(0.5, 0.16 + distance * 0.07)
}

/** How far a leg bows sideways, as a share of its length (the widest point is 3/4 of this). */
export const FLIGHT_BOW = 0.18
/** The most a leg may bow, in world units, so long legs don't swing out over the sea. */
export const FLIGHT_BOW_MAX = 0.32

/**
 * A gentle, symmetric arc between two resting points: up to the cruise
 * altitude, and bowed to the right of the direction of travel, so the route
 * reads as a drawn travel line and a leg flown back the other way bows to the
 * other side instead of retracing it.
 */
export function flightCurve(start: Vector3, end: Vector3): CubicBezierCurve3 {
  const flat = new Vector3(end.x - start.x, 0, end.z - start.z)
  const distance = flat.length()
  const direction = distance > 1e-6 ? flat.normalize() : new Vector3(0, 0, -1)
  // Right of travel, seen from above (north is -z).
  const side = new Vector3(-direction.z, 0, direction.x)
  const lift = new Vector3(0, cruiseAltitude(distance) * (4 / 3), 0)
  const bow = side.multiplyScalar(Math.min(distance * FLIGHT_BOW, FLIGHT_BOW_MAX))
  const c1 = start
    .clone()
    .addScaledVector(direction, distance * 0.25)
    .add(lift)
    .add(bow)
  const c2 = end
    .clone()
    .addScaledVector(direction, -distance * 0.25)
    .add(lift)
    .add(bow)
  return new CubicBezierCurve3(start.clone(), c1, c2, end.clone())
}

export interface FlightSample {
  /** 0..1 along the curve (arc length). */
  s: number
  /** Extra height (world units); kept for the renderer, 0 in this shot. */
  hop: number
  /** Extra pitch in radians (+ nose up): the landing flare. */
  pitch: number
  /** 0..1, how fast the plane is going right now (camera FOV kick, flutter). */
  speed: number
}

/** Where the plane is at normalised flight time `u` (0..1). */
export function sampleFlight(u: number): FlightSample {
  const k = Math.min(1, Math.max(0, u))
  const s = FLIGHT_EASE(k)
  const ds = (FLIGHT_EASE(Math.min(1, k + 0.01)) - FLIGHT_EASE(Math.max(0, k - 0.01))) / 0.02
  const speed = Math.min(1, ds / 1.8)
  // A small nose-up flare just before touchdown.
  const flare = Math.max(0, (k - 0.85) / 0.15)
  return { s, hop: 0, pitch: flare * flare * 0.25, speed }
}

/** Tiny bounce after touchdown, `v` in 0..1 of the settle. */
export function settleBounce(v: number): number {
  const clamped = Math.min(1, Math.max(0, v))
  return Math.sin(clamped * Math.PI) * (1 - clamped) * 0.012
}
