import { describe, expect, test } from 'bun:test'

import {
  BOARD_TOP,
  COUNTRY_BOUNDS,
  LAT0,
  LON0,
  polygonArea,
  polygonCentroid,
  project,
  projectToShape,
  provincePin,
  provinceRings,
  provinceShapes,
  RANGER_STATION,
  signedArea,
} from './map-geometry'

describe('project', () => {
  test('the projection center maps to the origin', () => {
    const [x, z] = project([LON0, LAT0])
    expect(x).toBeCloseTo(0)
    expect(z).toBeCloseTo(0)
  })

  test('north is -z and east is +x', () => {
    const [, zNorth] = project([LON0, LAT0 + 5])
    const [xEast] = project([LON0 + 5, LAT0])
    expect(zNorth).toBeLessThan(0)
    expect(xEast).toBeGreaterThan(0)
  })

  test('shape plane flips z into +y (north up)', () => {
    const [, y] = projectToShape([LON0, LAT0 + 5])
    expect(y).toBeGreaterThan(0)
  })
})

describe('polygon helpers', () => {
  const square = [
    [0, 0],
    [2, 0],
    [2, 2],
    [0, 2],
  ] as const

  test('area of a 2×2 square', () => {
    expect(polygonArea(square)).toBeCloseTo(4)
    expect(signedArea(square)).toBeCloseTo(4)
    expect(signedArea([...square].reverse())).toBeCloseTo(-4)
  })

  test('centroid of a square is its center', () => {
    const [cx, cy] = polygonCentroid(square)
    expect(cx).toBeCloseTo(1)
    expect(cy).toBeCloseTo(1)
  })
})

describe('provinces', () => {
  test('every province has at least one ring', () => {
    for (let code = 1; code <= 24; code++) {
      // SAFETY: the loop stays inside 1..24.
      const rings = provinceRings(code as 1)
      expect(rings.length).toBeGreaterThan(0)
      expect(provinceShapes(code as 1).length).toBe(rings.length)
    }
  })

  test('Tierra del Fuego includes the Malvinas (several rings)', () => {
    expect(provinceRings(24).length).toBeGreaterThan(2)
  })

  test('pins sit where they should relative to each other', () => {
    const caba = provincePin(1)
    const mendoza = provincePin(18)
    const jujuy = provincePin(9)
    const ushuaia = provincePin(24)
    expect(caba[0]).toBeGreaterThan(mendoza[0]) // CABA is east of Mendoza
    expect(jujuy[1]).toBeLessThan(ushuaia[1]) // Jujuy is north of TdF
  })

  test('country bounds are taller than wide', () => {
    expect(COUNTRY_BOUNDS.depth).toBeGreaterThan(COUNTRY_BOUNDS.width)
    expect(COUNTRY_BOUNDS.depth).toBeGreaterThan(5)
    expect(COUNTRY_BOUNDS.depth).toBeLessThan(10)
  })

  test('the ranger station floats off the north-east coast', () => {
    const misiones = provincePin(6)
    expect(RANGER_STATION[0]).toBeGreaterThan(misiones[0])
  })

  test('board top is above zero', () => {
    expect(BOARD_TOP).toBeGreaterThan(0)
  })
})

