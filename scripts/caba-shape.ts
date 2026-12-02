/**
 * Gives Ciudad de Buenos Aires a playable shape in province-shapes.json.
 *
 * True to scale the city is a few pixels on the board (and the source data
 * draws it as a quadrilateral), so it can't be seen or tapped. This redraws
 * it as a round city on the Río de la Plata, big enough to play, and cuts
 * that same shape out of Buenos Aires so the two meet along one shared border
 * like every other pair of neighbours.
 *
 * Idempotent: it works from the land the two cover together (which this
 * script never changes), so running it again gives the same result.
 *
 *   bun scripts/caba-shape.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import polygonClipping, { type MultiPolygon, type Polygon, type Ring } from 'polygon-clipping'

const FILE = join(import.meta.dir, '../features/province/province-shapes.json')
const CABA = '1'
const BUENOS_AIRES = '2'

/** Board-space radius of the city's circle, in degrees of latitude. */
const RADIUS = 0.45
/** Circle centre ([lon, lat]): on the city, a little inland so most of it is land. */
const CENTER: [number, number] = [-58.62, -34.7]
/** Matches the board projection (map-geometry.ts): a circle on the board. */
const COS_LAT0 = Math.cos((-38.5 * Math.PI) / 180)
const SEGMENTS = 40

type Table = Record<string, [number, number][][]>

const round = (n: number) => Math.round(n * 1000) / 1000

function circle(): Polygon {
  const ring: Ring = []
  for (let i = 0; i < SEGMENTS; i++) {
    const a = (i / SEGMENTS) * Math.PI * 2
    ring.push([CENTER[0] + (Math.cos(a) * RADIUS) / COS_LAT0, CENTER[1] + Math.sin(a) * RADIUS])
  }
  ring.push(ring[0] as [number, number])
  return [ring]
}

/** Outer rings only (the board's shapes have no holes), rounded, closed ring dropped. */
function outerRings(multi: MultiPolygon): [number, number][][] {
  return multi.map((polygon) => {
    const outer = polygon[0] ?? []
    if (polygon.length > 1) throw new Error('unexpected hole in a province shape')
    const points = outer.slice(0, -1).map(([x, y]) => [round(x), round(y)] as [number, number])
    return points.filter((p, i) => i === 0 || p[0] !== points[i - 1]?.[0] || p[1] !== points[i - 1]?.[1])
  })
}

const table = JSON.parse(readFileSync(FILE, 'utf8')) as Table
const asPolygons = (code: string): MultiPolygon => (table[code] ?? []).map((ring) => [[...ring, ring[0] as [number, number]]])

const land = polygonClipping.union(asPolygons(CABA), asPolygons(BUENOS_AIRES))
const city = polygonClipping.intersection(land, circle())
const province = polygonClipping.difference(land, city)

if (city.length !== 1) throw new Error(`the city came out as ${city.length} pieces`)

table[CABA] = outerRings(city)
table[BUENOS_AIRES] = outerRings(province)
writeFileSync(FILE, JSON.stringify(table))

console.log(
  `CABA: ${table[CABA].map((r) => r.length).join('+')} points; Buenos Aires: ${table[BUENOS_AIRES].map((r) => r.length).join('+')} points`
)
