import { PrismaPg } from '@prisma/adapter-pg'

import { PrismaClient } from '../generated/prisma/client'
import { defaultDialogueBook } from '../features/dialogue/dialogue-book'
import { PROVINCES } from '../features/province/province-data'

try {
  process.loadEnvFile('.env.local')
} catch {
  // Environment provided by the caller.
}

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL_UNPOOLED is not set')

const prisma = new PrismaClient({ adapter: new PrismaPg(url) })

// Idempotent: only provinces with no clue yet get the original 2011 clue.
const existing = await prisma.clue.groupBy({ by: ['provinceCode'] })
const seeded = new Set(existing.map((row) => row.provinceCode))
const missing = PROVINCES.filter((p) => !seeded.has(p.code))

if (missing.length > 0) {
  await prisma.clue.createMany({
    data: missing.map((p) => ({ provinceCode: p.code, text: p.clue })),
  })
}
console.log(`Seeded ${missing.length} clue(s); ${seeded.size} province(s) already had clues.`)

// Dialogue: copied from lib/copy/es-ar.ts once, then edited in Admin → Diálogos.
if ((await prisma.dialogueEntry.count()) === 0) {
  const book = defaultDialogueBook()
  const rows = PROVINCES.flatMap((p) => [
    ...(book.who[p.code] ? [{ kind: 'who', provinceCode: p.code, answer: book.who[p.code] ?? '', position: 0 }] : []),
    ...(book.local[p.code] ?? []).map((t, i) => ({ kind: 'local', provinceCode: p.code, ask: t.ask, answer: t.answer, position: i })),
    ...(book.topics[p.code] ?? []).map((t, i) => ({ kind: 'topic', provinceCode: p.code, ask: t.ask, answer: t.answer, position: i })),
  ])
  await prisma.dialogueEntry.createMany({ data: rows })
  console.log(`Seeded ${rows.length} dialogue entries.`)
} else {
  console.log('Dialogue already seeded.')
}
await prisma.$disconnect()
