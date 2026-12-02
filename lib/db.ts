import 'server-only'

import { PrismaPg } from '@prisma/adapter-pg'
import { attachDatabasePool } from '@vercel/functions'
import { Pool } from 'pg'

import { PrismaClient } from '@/generated/prisma/client'

const globalForDb = globalThis as typeof globalThis & {
  prisma?: PrismaClient
}

/**
 * Neon requires TLS. pg treats `sslmode=require` as `verify-full` today and
 * warns that this changes in pg 9, so say `verify-full` explicitly.
 */
export function withVerifiedTls(url: string): string {
  const parsed = new URL(url)
  if (parsed.searchParams.get('sslmode') !== 'disable') {
    parsed.searchParams.set('sslmode', 'verify-full')
  }
  return parsed.toString()
}

/** True when a database is configured (local `.env.local` or Vercel env). */
export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL)
}

/**
 * Prisma over node-postgres, per Neon's guidance for Vercel Fluid compute:
 * the pooled (`-pooler`) URL for app traffic, and the pool registered with
 * `attachDatabasePool` so idle clients are released before a function
 * instance is suspended. Lazy, so builds without a database still work.
 */
export function db(): PrismaClient {
  // After `prisma generate` (a new migration) the module brings a new class:
  // a client cached by an earlier version of it lacks the new models.
  if (globalForDb.prisma instanceof PrismaClient) return globalForDb.prisma

  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set. Run `neon env pull`.')
  }

  const pool = new Pool({
    connectionString: withVerifiedTls(connectionString),
    max: 5,
    idleTimeoutMillis: 5_000,
  })
  attachDatabasePool(pool)

  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) })
  globalForDb.prisma = prisma
  return prisma
}
