import type { Metadata } from 'next'
import { connection } from 'next/server'
import { Suspense } from 'react'

import { verifyAdmin } from '@/features/admin/admin-session'
import { AdminSpinner } from '@/features/admin/components/admin-spinner'
import { PageHeader } from '@/features/admin/components/page-header'
import { type ModerationRow, ScoreModeration } from '@/features/score/components/score-moderation'
import { copy } from '@/lib/copy/es-ar'
import { db, hasDatabase } from '@/lib/db'

export const metadata: Metadata = { title: copy.scoresAdmin.metaTitle }

async function Scores() {
  await verifyAdmin()
  await connection()
  const rows: ModerationRow[] = hasDatabase()
    ? (
        await db().score.findMany({
          orderBy: { createdAt: 'desc' },
          take: 300,
          select: {
            id: true,
            name: true,
            difficulty: true,
            errors: true,
            ms: true,
            createdAt: true,
          },
        })
      ).map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))
    : []
  return <ScoreModeration rows={rows} />
}

/** The public scoreboard, to keep it friendly: rename or remove names. */
export default function ScoresAdminPage() {
  return (
    <main className="mx-auto grid w-full grid-cols-[minmax(0,1fr)] max-w-5xl gap-6 py-2">
      <PageHeader title={copy.scoresAdmin.title} description={copy.scoresAdmin.lede} />
      <Suspense fallback={<AdminSpinner />}>
        <Scores />
      </Suspense>
    </main>
  )
}
