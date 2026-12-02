/**
 * Loads the province songs, all licensed for a free, non-commercial game
 * with credit:
 *   - folk recordings from "Cajita de Música Argentina" (Ministerio de
 *     Educación, educ.ar; coordinated by Juan Falú), CC BY-NC-SA. educ.ar no
 *     longer serves the files, so they come from the Internet Archive's copies;
 *   - Creative Commons songs from netlabels (Panda CD, Jamendo) on archive.org.
 *
 *   bun scripts/add-music.ts <folder with the mp3s and meta.json> [--yes]
 *
 * Each song goes to Blob (media/v1/audio/music/<slug>.mp3) and gets a row in
 * music_tracks with its genre, credit, source and provinces. Safe to re-run:
 * songs already in the table are skipped.
 */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { PrismaPg } from '@prisma/adapter-pg'
import { put } from '@vercel/blob'
import { Pool } from 'pg'

import { PrismaClient } from '../generated/prisma/client'
import { MUSIC_FOLDER } from '../features/music/music-library'

/** Which provinces each song plays in (educ.ar resource id → province codes). */
const PROVINCES: Record<string, number[]> = {
  '108836': [9], // Ojos azules, huayno: Jujuy
  '108813': [10], // La bolivianita, cueca norteña: Salta
  '108810': [11], // Agitando pañuelos, zamba: Tucumán
  '108834': [12, 13], // Vidala del nombrador, vidala: Catamarca, La Rioja
  '108815': [14], // La olvidada, chacarera: Santiago del Estero
  '108817': [14], // La vieja, chacarera trunca: Santiago del Estero
  '108814': [18], // Calle angosta, cueca cuyana: Mendoza
  '108837': [16, 17], // Quien te amaba ya se va, tonada: San Luis, San Juan
  '108842': [2], // Los ejes de mi carreta, milonga: Buenos Aires
  '108832': [19], // Huella del boyerito, huella: La Pampa
}

const COLLECTION = 'Colección Cajita de Música Argentina (Ministerio de Educación de la Nación, educ.ar), CC BY-NC-SA.'

interface Meta {
  id: string
  slug: string
  title: string
  /** e.g. "Audio Huayno de Anónimo Popular" or "Chacarera canción de …". */
  about?: string
  page: string
  /** Songs from elsewhere (extra.json) carry their own details. */
  genre?: string
  credit?: string
  provinces?: number[]
}

/** "Audio Chacarera Trunca canción de Adolfo Ábalos y Benicio Díaz" → genre and authors. */
function parse(about: string): { genre: string | null; authors: string | null } {
  const text = about.replace(/^Audio\s+/, '').trim()
  const m = text.match(/^(.+?)\s+(?:canción\s+|instrumental\s+)?de\s+(.+)$/)
  return m ? { genre: m[1]!.trim(), authors: m[2]!.trim() } : { genre: null, authors: null }
}

const folder = process.argv[2]
if (!folder) throw new Error('Usage: bun scripts/add-music.ts <folder> [--yes]')
const apply = process.argv.includes('--yes')
// meta.json: the Cajita recordings; extra.json: Creative Commons songs from
// netlabels on archive.org (Panda CD, Jamendo), with their own credit.
const metas = [
  ...(JSON.parse(await readFile(join(folder, 'meta.json'), 'utf8').catch(() => '[]')) as Meta[]),
  ...(JSON.parse(await readFile(join(folder, 'extra.json'), 'utf8').catch(() => '[]')) as Meta[]),
]

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const db = new PrismaClient({ adapter: new PrismaPg(pool) })

for (const meta of metas) {
  const provinces = meta.provinces ?? PROVINCES[meta.id]
  if (!provinces) continue
  const pathname = `${MUSIC_FOLDER}${meta.slug}.mp3`
  const parsed = parse(meta.about ?? '')
  const genre = meta.genre ?? parsed.genre
  const credit = meta.credit ?? `${parsed.authors ? `${parsed.authors}. ` : ''}${COLLECTION}`
  if (await db.musicTrack.findUnique({ where: { pathname } })) {
    console.log(`skip  ${meta.title} (already loaded)`)
    continue
  }
  console.log(`${apply ? 'add ' : 'would add'}  ${meta.title} · ${genre ?? '?'} · provinces ${provinces.join(', ')} · ${credit}`)
  if (!apply) continue
  const body = await readFile(join(folder, `${meta.slug}.mp3`)).catch(() => null)
  if (!body) {
    console.log(`  (no file yet for ${meta.slug}, skipped)`)
    continue
  }
  const blob = await put(pathname, body, {
    access: 'public',
    contentType: 'audio/mpeg',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60 * 60 * 24 * 365,
  })
  await db.musicTrack.create({
    data: { title: meta.title, pathname, url: blob.url, general: false, provinces, genre, credit, sourceUrl: meta.page },
  })
}

await db.$disconnect()
await pool.end()
