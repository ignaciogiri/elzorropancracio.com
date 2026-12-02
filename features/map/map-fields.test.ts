import { describe, expect, test } from 'bun:test'

import { bakeMapFields, coastAt, labelAt, squaredDistanceTransform } from './map-fields'
import { COUNTRY_BOUNDS, provincePin } from './map-geometry'

describe('squaredDistanceTransform', () => {
  test('is exact on a small grid', () => {
    const size = 7
    const seeds = new Uint8Array(size * size)
    seeds[3 * size + 3] = 1
    const d = squaredDistanceTransform(seeds, size)
    expect(d[3 * size + 3]).toBe(0)
    expect(d[3 * size + 6]).toBe(9)
    expect(d[0]).toBe(18)
    expect(d[1 * size + 4]).toBe(5)
  })
})

describe('bakeMapFields', () => {
  const fields = bakeMapFields(256)

  test('covers the whole country with a sea margin', () => {
    expect(fields.minX).toBeLessThan(COUNTRY_BOUNDS.minX)
    expect(fields.minZ).toBeLessThan(COUNTRY_BOUNDS.minZ)
    expect(fields.minX + fields.span).toBeGreaterThan(COUNTRY_BOUNDS.maxX)
    expect(fields.minZ + fields.span).toBeGreaterThan(COUNTRY_BOUNDS.maxZ)
  })

  test('labels land with its province and the open sea with 0', () => {
    const [cx, cz] = provincePin(15)
    expect(labelAt(fields, cx, cz)).toBe(15)
    const [mx, mz] = provincePin(18)
    expect(labelAt(fields, mx, mz)).toBe(18)
    expect(labelAt(fields, COUNTRY_BOUNDS.maxX + 1.5, COUNTRY_BOUNDS.centerZ)).toBe(0)
    const seen = new Set(fields.labels)
    expect(seen.size).toBeGreaterThanOrEqual(23)
  })

  test('coast distance is negative inland and grows out to sea', () => {
    const [cx, cz] = provincePin(15)
    expect(coastAt(fields, cx, cz)).toBeLessThan(-0.3)
    const near = coastAt(fields, COUNTRY_BOUNDS.maxX + 0.3, COUNTRY_BOUNDS.centerZ)
    const far = coastAt(fields, COUNTRY_BOUNDS.maxX + 1.8, COUNTRY_BOUNDS.centerZ)
    expect(far).toBeGreaterThan(near)
    expect(far).toBeGreaterThan(0)
  })

  test('border distance is 0 at sea and positive inside provinces', () => {
    const texel = (x: number, z: number) => {
      const col = Math.floor(((x - fields.minX) / fields.span) * fields.size)
      const row = Math.floor(((z - fields.minZ) / fields.span) * fields.size)
      return fields.border[row * fields.size + col] ?? -1
    }
    const [cx, cz] = provincePin(15)
    expect(texel(cx, cz)).toBeGreaterThan(0.1)
    expect(texel(COUNTRY_BOUNDS.maxX + 1.5, COUNTRY_BOUNDS.centerZ)).toBe(0)
  })
})
