import { PrismaPg } from '@prisma/adapter-pg'

import { PrismaClient } from '../generated/prisma/client'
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
await prisma.$disconnect()
