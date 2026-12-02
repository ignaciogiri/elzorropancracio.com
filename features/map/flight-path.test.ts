import { describe, expect, test } from 'bun:test'
import { Vector3 } from 'three'

import {
  cruiseAltitude,
  cubicBezierEasing,
  FLIGHT_EASE,
  flightCurve,
  flightDuration,
  sampleFlight,
  settleBounce,
} from './flight-path'

describe('easing', () => {
  test('matches the endpoints and a linear curve', () => {
    const linear = cubicBezierEasing(0.25, 0.25, 0.75, 0.75)
    for (const x of [0, 0.2, 0.5, 0.9, 1]) expect(linear(x)).toBeCloseTo(x, 4)
  })

  test('the flight ease is monotone, eases in and out, and does not stall', () => {
    let previous = 0
    for (let i = 1; i <= 100; i++) {
      const value = FLIGHT_EASE(i / 100)
      expect(value).toBeGreaterThanOrEqual(previous - 1e-9)
      previous = value
    }
    expect(FLIGHT_EASE(0.1)).toBeLessThan(0.08)
    expect(FLIGHT_EASE(0.5)).toBeGreaterThan(0.4)
    expect(FLIGHT_EASE(0.5)).toBeLessThan(0.6)
    // Still moving near the end: no long gliding tail.
    expect(FLIGHT_EASE(0.9)).toBeLessThan(0.985)
  })
})

describe('timing', () => {
  test('flights last 2.4–3.0s, shorter with reduced motion', () => {
    expect(flightDuration(0)).toBeCloseTo(2.4)
    expect(flightDuration(100)).toBeCloseTo(3.0)
    expect(flightDuration(3, true)).toBeLessThan(flightDuration(3))
  })
})

describe('curve and samples', () => {
  const start = new Vector3(0, 0.1, 0)
  const end = new Vector3(2, 0.1, -3)
  const curve = flightCurve(start, end)

  test('starts and ends at the resting points, apex at the cruise altitude', () => {
    expect(curve.getPointAt(0).distanceTo(start)).toBeLessThan(1e-6)
    expect(curve.getPointAt(1).distanceTo(end)).toBeLessThan(1e-6)
    expect(curve.getPoint(0.5).y).toBeCloseTo(start.y + cruiseAltitude(Math.hypot(2, 3)), 5)
  })

  test('the middle is fast and the end flares and arrives', () => {
    expect(sampleFlight(0.5).speed).toBeGreaterThan(0.5)
    const end = sampleFlight(1)
    expect(end.s).toBeCloseTo(1)
    expect(end.pitch).toBeGreaterThan(0.2)
  })

  test('the settle bounce dies out', () => {
    expect(Math.abs(settleBounce(1))).toBeLessThan(0.002)
    expect(settleBounce(0)).toBeCloseTo(0)
  })
})
