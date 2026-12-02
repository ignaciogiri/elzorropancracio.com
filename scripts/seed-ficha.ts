/**
 * Puts the Ficha's facts and animal notes (lib/copy/es-ar.ts) in the
 * dialogue table, so they can be edited in Admin → Provincias → Ficha.
 * Only for provinces that have none yet: safe to re-run.
 *
 *   bun scripts/seed-ficha.ts --yes
 */
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

import { PrismaClient } from '../generated/prisma/client'
import { copy } from '../lib/copy/es-ar'

const facts: Record<number, readonly string[]> = copy.dialogue.provinceFacts
const notes: Record<number, string> = copy.dialogue.animalNotes

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const db = new PrismaClient({ adapter: new PrismaPg(pool) })

const have = await db.dialogueEntry.findMany({ where: { kind: { in: ['fact', 'animal'] } }, select: { kind: true, provinceCode: true } })
const hasFacts = new Set(have.filter((r) => r.kind === 'fact').map((r) => r.provinceCode))
const hasNote = new Set(have.filter((r) => r.kind === 'animal').map((r) => r.provinceCode))
const rows = [
  ...Object.entries(facts).flatMap(([code, list]) =>
    hasFacts.has(Number(code)) ? [] : list.map((answer, position) => ({ kind: 'fact', provinceCode: Number(code), ask: '', answer, position }))
  ),
  ...Object.entries(notes).flatMap(([code, answer]) =>
    hasNote.has(Number(code)) ? [] : [{ kind: 'animal', provinceCode: Number(code), ask: '', answer, position: 0 }]
  ),
]
console.log(`${rows.length} rows to add.`)
if (process.argv.includes('--yes') && rows.length) {
  await db.dialogueEntry.createMany({ data: rows })
  console.log('Added.')
}
await db.$disconnect()
await pool.end()
