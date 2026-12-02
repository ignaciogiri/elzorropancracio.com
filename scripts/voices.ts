/**
 * The game's recorded voices, kept in step with the voice manifest
 * (features/audio/voice-manifest.ts): every line the game can say.
 *
 *   bun voices status              what's recorded, what's missing, credits to finish
 *                                  (lines and the animals' calls)
 *   bun voices sync                record everything that's missing
 *   bun voices redo <text>         re-record lines containing <text> (e.g. "bombo")
 *   bun voices redo --voice=carlos re-record all of one voice
 *   bun voices list [--voice=…]    every line, grouped by voice
 *   bun voices prune [--yes]       stored clips no longer in the manifest (--yes deletes)
 *
 * Needs ELEVENLABS_API_KEY (recording) and BLOB_READ_WRITE_TOKEN (storage),
 * read from .env.local. Clues come from the database when DATABASE_URL is set.
 * Recordings are only made here, never by the live site.
 */
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'
import { PrismaPg } from '@prisma/adapter-pg'
import { del, list } from '@vercel/blob'
import { Pool } from 'pg'

import { PrismaClient } from '../generated/prisma/client'
import { VOICES, type VoiceName } from '../features/audio/audio-cast'
import { ANIMAL_CALLS, callPathname } from '../features/audio/animal-calls'
import { type VoiceLine, voiceManifest } from '../features/audio/voice-manifest'
import { MODEL_ID, recordCall, recordClip, storedClipUrl, UNUSED_VOICES, VOICES_ROOT } from '../features/audio/voice-store'
import type { ProvinceCode } from '../features/province/types/province'
import type { ClueBook } from '../features/clue/types/clue'
import { bookFromRows, type DialogueBook, type DialogueRow } from '../features/dialogue/dialogue-book'
import { PROVINCES } from '../features/province/province-data'

const [command = 'status', ...rest] = process.argv.slice(2)
const flag = (name: string) => rest.find((a) => a.startsWith(`--${name}=`))?.split('=')[1]
const has = (name: string) => rest.includes(`--${name}`)
const voiceFilter = flag('voice') as VoiceName | undefined
const textFilter = rest.filter((a) => !a.startsWith('--')).join(' ').toLowerCase()

/** Credits per character for the recording model (v4 Turbo: half). */
const CREDITS_PER_CHAR = MODEL_ID.includes('turbo') || MODEL_ID.includes('flash') ? 0.5 : 1

async function clueBook(): Promise<ClueBook> {
  const fallback: ClueBook = {}
  for (const p of PROVINCES) fallback[p.code] = [p.clue]
  if (!process.env.DATABASE_URL) return fallback
  const prisma = new PrismaClient({ adapter: new PrismaPg(new Pool({ connectionString: process.env.DATABASE_URL })) })
  try {
    const rows = await prisma.clue.findMany({ select: { provinceCode: true, text: true } })
    if (rows.length === 0) return fallback
    const book: Record<number, string[]> = {}
    for (const row of rows) (book[row.provinceCode] ??= []).push(row.text)
    return book as ClueBook
  } finally {
    await prisma.$disconnect()
  }
}

async function inParallel<T>(items: T[], worker: (item: T) => Promise<void>, concurrency = 6): Promise<void> {
  const queue = [...items]
  await Promise.all(Array.from({ length: concurrency }, async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) await worker(item)
  }))
}

/** Which manifest lines already have a recording. */
async function recordedSet(lines: VoiceLine[]): Promise<Set<string>> {
  const found = new Set<string>()
  await inParallel(lines, async (l) => {
    if (await storedClipUrl(l.pathname)) found.add(l.pathname)
  }, 12)
  return found
}

/** Voices in the ElevenLabs account (library voices must be added to it first). */
async function availableVoices(): Promise<Set<VoiceName>> {
  const eleven = new ElevenLabsClient()
  const ok = new Set<VoiceName>()
  for (const [name, id] of Object.entries(VOICES) as [VoiceName, string][]) {
    try {
      await eleven.voices.get(id)
      ok.add(name)
    } catch {
      console.log(`  ⚠ ${name} isn't in the ElevenLabs account: add it from the Voice Library first`)
    }
  }
  return ok
}

const credits = (lines: VoiceLine[]) => Math.ceil(lines.reduce((n, l) => n + l.script.length, 0) * CREDITS_PER_CHAR)

async function record(lines: VoiceLine[], label: string): Promise<void> {
  const voices = await availableVoices()
  const doable = lines.filter((l) => voices.has(l.voice))
  const skipped = lines.length - doable.length
  console.log(`${label}: ${doable.length} lines, ~${credits(doable)} credits${skipped ? ` (${skipped} skipped: missing voices)` : ''}`)
  let done = 0
  let failed = 0
  await inParallel(doable, async (l) => {
    try {
      await recordClip(VOICES[l.voice], l.script, l.pathname)
      done++
    } catch (error) {
      failed++
      console.log(`  ✗ ${l.voice}: ${l.text.slice(0, 70)} (${(error as Error).message.split('\n')[0]})`)
    }
    if ((done + failed) % 25 === 0) console.log(`  ${done + failed}/${doable.length}`)
  }, 3)
  console.log(`recorded ${done}, failed ${failed}`)
}

/** The animals' calls (sound effects), matched by animal or province name. */
const calls = (Object.entries(ANIMAL_CALLS) as [string, (typeof ANIMAL_CALLS)[ProvinceCode]][])
  .map(([code, call]) => ({ code: Number(code) as ProvinceCode, ...call, pathname: callPathname(Number(code) as ProvinceCode) }))
  .filter((c) => !voiceFilter && (!textFilter || c.animal.toLowerCase().includes(textFilter)))

async function recordCalls(list: typeof calls, label: string): Promise<void> {
  if (list.length === 0) return
  console.log(`${label}: ${list.length} animal calls`)
  for (const call of list) {
    try {
      await recordCall(call.prompt, call.seconds, call.pathname)
      console.log(`  ✓ ${call.animal}`)
    } catch (error) {
      console.log(`  ✗ ${call.animal} (${(error as Error).message.split('\n')[0]})`)
    }
  }
}

async function missingCalls(): Promise<typeof calls> {
  const out: typeof calls = []
  for (const call of calls) if (!(await storedClipUrl(call.pathname))) out.push(call)
  return out
}

/** The dialogue as edited in the admin (the copy file while the table is empty). */
async function dialogue(): Promise<DialogueBook> {
  if (!process.env.DATABASE_URL) return bookFromRows([])
  const prisma = new PrismaClient({ adapter: new PrismaPg(new Pool({ connectionString: process.env.DATABASE_URL })) })
  try {
    const rows = await prisma.dialogueEntry.findMany({
      orderBy: [{ provinceCode: 'asc' }, { kind: 'asc' }, { position: 'asc' }, { createdAt: 'asc' }],
      select: { id: true, kind: true, provinceCode: true, ask: true, answer: true, position: true },
    })
    return bookFromRows(rows as DialogueRow[])
  } finally {
    await prisma.$disconnect()
  }
}

/** Each clue's own "¿Y eso dónde queda?" follow-up (clue text → the kid's question). */
async function clueAsks(): Promise<Record<string, string>> {
  if (!process.env.DATABASE_URL) return {}
  const prisma = new PrismaClient({ adapter: new PrismaPg(new Pool({ connectionString: process.env.DATABASE_URL })) })
  try {
    const rows = await prisma.clue.findMany({ where: { ask: { not: null } }, select: { text: true, ask: true } })
    return Object.fromEntries(rows.flatMap((row) => (row.ask ? [[row.text, row.ask]] : [])))
  } finally {
    await prisma.$disconnect()
  }
}

const manifest = voiceManifest(await clueBook(), await dialogue(), await clueAsks())
const matching = manifest.filter(
  (l) => (!voiceFilter || l.voice === voiceFilter) && (!textFilter || l.text.toLowerCase().includes(textFilter))
)

switch (command) {
  case 'status': {
    const recorded = await recordedSet(matching)
    const byVoice = new Map<VoiceName, { total: number; done: number }>()
    for (const l of matching) {
      const v = byVoice.get(l.voice) ?? { total: 0, done: 0 }
      v.total++
      if (recorded.has(l.pathname)) v.done++
      byVoice.set(l.voice, v)
    }
    for (const [voice, v] of byVoice) console.log(`${voice.padEnd(8)} ${String(v.done).padStart(4)}/${v.total} recorded`)
    const missing = matching.filter((l) => !recorded.has(l.pathname))
    console.log(`\n${recorded.size}/${matching.length} recorded · ${missing.length} missing · ~${credits(missing)} credits to finish (${MODEL_ID})`)
    const noCall = await missingCalls()
    console.log(`animal calls: ${calls.length - noCall.length}/${calls.length} recorded${noCall.length ? ` (missing: ${noCall.map((c) => c.animal).join(', ')})` : ''}`)
    break
  }
  case 'sync': {
    const recorded = await recordedSet(matching)
    const missing = matching.filter((l) => !recorded.has(l.pathname))
    if (missing.length === 0) console.log('All lines are recorded.')
    else await record(missing, 'Recording missing lines')
    await recordCalls(await missingCalls(), 'Recording missing calls')
    break
  }
  case 'redo': {
    if (!textFilter && !voiceFilter) {
      console.log('Say what to re-record: bun voices redo "<text>" or --voice=<name>')
      process.exit(1)
    }
    await record(matching, 'Re-recording')
    if (textFilter) await recordCalls(calls, 'Re-recording calls')
    break
  }
  case 'list': {
    for (const voice of Object.keys(VOICES) as VoiceName[]) {
      const lines = matching.filter((l) => l.voice === voice)
      if (lines.length === 0) continue
      console.log(`\n## ${voice} (${lines.length})`)
      for (const l of lines) console.log(`- ${l.text}`)
    }
    break
  }
  case 'prune': {
    const keep = new Set(manifest.map((l) => l.pathname))
    const orphans: string[] = []
    let cursor: string | undefined
    do {
      const page = await list({ prefix: `${VOICES_ROOT}/`, limit: 1000, cursor })
      // _unused/ and takes/ (earlier versions) are kept on purpose: prune only what's loose.
      for (const blob of page.blobs) {
        const archived = blob.pathname.startsWith(`${UNUSED_VOICES}/`) || blob.pathname.includes('/takes/')
        if (!keep.has(blob.pathname) && !archived) orphans.push(blob.url)
      }
      cursor = page.hasMore ? page.cursor : undefined
    } while (cursor)
    console.log(`${orphans.length} stored clips aren't in the manifest`)
    if (orphans.length && has('yes')) {
      await del(orphans)
      console.log('deleted')
    } else if (orphans.length) console.log('run with --yes to delete them')
    break
  }
  default:
    console.log('Commands: status, sync, redo <text> | --voice=<name>, list, prune [--yes]')
    process.exit(1)
}
