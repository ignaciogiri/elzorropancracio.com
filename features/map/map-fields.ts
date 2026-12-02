import type { ProvinceCode } from '@/features/province/types/province'

import { COUNTRY_BOUNDS, project, provinceRings } from './map-geometry'

/**
 * Distance fields baked once from the province polygons, for the painterly
 * shaders: the sea shades by distance to the coast (shallows, foam lines) and
 * the land darkens softly along province borders (watercolour seams).
 *
 * The fields cover a square of the board, centred on the country.
 */
export interface MapFields {
  /** Texels per side. */
  size: number
  /** World X of the square's west edge. */
  minX: number
  /** World Z of the square's north edge. */
  minZ: number
  /** World size of the square's side. */
  span: number
  /** 0 = sea, otherwise the province code. */
  labels: Uint8Array
  /** Signed distance to the coastline in world units: + at sea, - on land. */
  coast: Float32Array
  /** On land: distance to the nearest province border or coast. 0 at sea. */
  border: Float32Array
}

const INF = 1e20

/** Margin of sea around the country covered by the fields (world units). */
export const FIELD_MARGIN = 2.6

/**
 * Exact 1D squared distance transform (Felzenszwalb & Huttenlocher), in place
 * over `f[offset + i * stride]` for i in [0, n).
 */
function edt1d(
  f: Float32Array,
  offset: number,
  stride: number,
  n: number,
  scratch: { v: Int32Array; z: Float32Array; d: Float32Array }
): void {
  const { v, z, d } = scratch
  let k = 0
  v[0] = 0
  z[0] = -INF
  z[1] = INF
  for (let q = 1; q < n; q++) {
    const fq = f[offset + q * stride] ?? INF
    let s = 0
    for (;;) {
      const p = v[k] ?? 0
      const fp = f[offset + p * stride] ?? INF
      s = (fq + q * q - (fp + p * p)) / (2 * q - 2 * p)
      if (s <= (z[k] ?? -INF) && k > 0) {
        k--
        continue
      }
      break
    }
    k++
    v[k] = q
    z[k] = s
    z[k + 1] = INF
  }
  k = 0
  for (let q = 0; q < n; q++) {
    while ((z[k + 1] ?? INF) < q) k++
    const p = v[k] ?? 0
    d[q] = (q - p) * (q - p) + (f[offset + p * stride] ?? INF)
  }
  for (let q = 0; q < n; q++) f[offset + q * stride] = d[q] ?? INF
}

/** 2D squared Euclidean distance to the nearest seed (0 at seeds), in texels². */
export function squaredDistanceTransform(seeds: Uint8Array, size: number): Float32Array {
  const f = new Float32Array(size * size)
  for (let i = 0; i < f.length; i++) f[i] = seeds[i] ? 0 : INF
  const scratch = {
    v: new Int32Array(size),
    z: new Float32Array(size + 1),
    d: new Float32Array(size),
  }
  for (let x = 0; x < size; x++) edt1d(f, x, size, size, scratch)
  for (let y = 0; y < size; y++) edt1d(f, y * size, 1, size, scratch)
  return f
}

/** Even-odd scanline fill of one ring into `labels`. */
function fillRing(
  labels: Uint8Array,
  size: number,
  ring: readonly (readonly [number, number])[],
  code: number,
  toTexel: (x: number, z: number) => [number, number]
): void {
  const pts = ring.map(([x, z]) => toTexel(x, z))
  const xs: number[] = []
  for (let row = 0; row < size; row++) {
    const y = row + 0.5
    xs.length = 0
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]
      const b = pts[(i + 1) % pts.length]
      if (!a || !b) continue
      const [ax, ay] = a
      const [bx, by] = b
      if ((ay <= y && by > y) || (by <= y && ay > y)) {
        xs.push(ax + ((y - ay) / (by - ay)) * (bx - ax))
      }
    }
    xs.sort((m, n) => m - n)
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const from = Math.max(0, Math.ceil((xs[i] ?? 0) - 0.5))
      const to = Math.min(size - 1, Math.floor((xs[i + 1] ?? 0) - 0.5))
      for (let col = from; col <= to; col++) labels[row * size + col] = code
    }
  }
}

export function bakeMapFields(size = 768): MapFields {
  const span =
    Math.max(COUNTRY_BOUNDS.width, COUNTRY_BOUNDS.depth) + FIELD_MARGIN * 2
  const minX = COUNTRY_BOUNDS.centerX - span / 2
  const minZ = COUNTRY_BOUNDS.centerZ - span / 2
  const texel = span / size
  const toTexel = (x: number, z: number): [number, number] => [
    (x - minX) / texel,
    (z - minZ) / texel,
  ]

  const labels = new Uint8Array(size * size)
  for (let code = 1; code <= 24; code++) {
    for (const ring of provinceRings(code as ProvinceCode)) {
      fillRing(labels, size, ring.map(project), code, toTexel)
    }
  }

  // Coast: distance from sea texels to land, and from land texels to sea.
  const land = new Uint8Array(size * size)
  const sea = new Uint8Array(size * size)
  for (let i = 0; i < labels.length; i++) {
    if (labels[i]) land[i] = 1
    else sea[i] = 1
  }
  const toLand = squaredDistanceTransform(land, size)
  const toSea = squaredDistanceTransform(sea, size)
  const coast = new Float32Array(size * size)
  for (let i = 0; i < coast.length; i++) {
    coast[i] = labels[i]
      ? -Math.sqrt(toSea[i] ?? 0) * texel
      : Math.sqrt(toLand[i] ?? 0) * texel
  }

  // Borders: texels whose 4-neighbourhood holds a different label.
  const edges = new Uint8Array(size * size)
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const i = row * size + col
      const own = labels[i]
      if (!own) continue
      const left = col > 0 ? labels[i - 1] : 0
      const right = col < size - 1 ? labels[i + 1] : 0
      const up = row > 0 ? labels[i - size] : 0
      const down = row < size - 1 ? labels[i + size] : 0
      if (left !== own || right !== own || up !== own || down !== own) edges[i] = 1
    }
  }
  const toEdge = squaredDistanceTransform(edges, size)
  const border = new Float32Array(size * size)
  for (let i = 0; i < border.length; i++) {
    border[i] = labels[i] ? Math.sqrt(toEdge[i] ?? 0) * texel : 0
  }

  return { size, minX, minZ, span, labels, coast, border }
}

/** Label (province code, 0 for sea) at a world position. */
export function labelAt(fields: MapFields, x: number, z: number): number {
  const col = Math.floor(((x - fields.minX) / fields.span) * fields.size)
  const row = Math.floor(((z - fields.minZ) / fields.span) * fields.size)
  if (col < 0 || row < 0 || col >= fields.size || row >= fields.size) return 0
  return fields.labels[row * fields.size + col] ?? 0
}

/** Bilinear sample of the signed coast distance at a world position. */
export function coastAt(fields: MapFields, x: number, z: number): number {
  const fx = ((x - fields.minX) / fields.span) * fields.size - 0.5
  const fz = ((z - fields.minZ) / fields.span) * fields.size - 0.5
  const c0 = Math.max(0, Math.min(fields.size - 2, Math.floor(fx)))
  const r0 = Math.max(0, Math.min(fields.size - 2, Math.floor(fz)))
  const tx = Math.max(0, Math.min(1, fx - c0))
  const tz = Math.max(0, Math.min(1, fz - r0))
  const at = (r: number, c: number) => fields.coast[r * fields.size + c] ?? 0
  const top = at(r0, c0) * (1 - tx) + at(r0, c0 + 1) * tx
  const bottom = at(r0 + 1, c0) * (1 - tx) + at(r0 + 1, c0 + 1) * tx
  return top * (1 - tz) + bottom * tz
}

let cached: MapFields | null = null

/** The session's fields, baked on first use (a few tens of ms). */
export function mapFields(): MapFields {
  cached ??= bakeMapFields()
  return cached
}
