import { type CubicBezierCurve3, Vector3 } from 'three'

import type { ProvinceCode } from '@/features/province/types/province'

import { flightCurve } from './flight-path'
import { labelAt, mapFields } from './map-fields'
import { BOARD_TOP, provincePin, RANGER_STATION } from './map-geometry'

/** Height the plane rests at on a province (sitting on the board). */
export const REST_HEIGHT = BOARD_TOP + 0.035

/** Height the first flight takes off from, off the coast where the ranger briefs you. */
const STATION_HEIGHT = 0.45

/** Where a leg starts: the stop it leaves, or the ranger's spot off the coast. */
export function legStart(from: ProvinceCode | null): Vector3 {
  if (from === null) {
    return new Vector3(RANGER_STATION[0], STATION_HEIGHT + 0.08, RANGER_STATION[1])
  }
  const [x, z] = provincePin(from)
  return new Vector3(x, REST_HEIGHT, z)
}

export function legEnd(to: ProvinceCode): Vector3 {
  const [x, z] = provincePin(to)
  return new Vector3(x, REST_HEIGHT, z)
}

/** The same arc every time for a given leg, so traces match the live flight. */
export function legCurve(from: ProvinceCode | null, to: ProvinceCode): CubicBezierCurve3 {
  return flightCurve(legStart(from), legEnd(to))
}

/** Height of the map's surface under a point: the board on land, the sea elsewhere. */
export function surfaceHeight(x: number, z: number): number {
  return labelAt(mapFields(), x, z) ? BOARD_TOP : -0.02
}
