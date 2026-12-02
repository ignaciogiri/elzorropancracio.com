import type { Metadata } from 'next'
import { connection } from 'next/server'
import { Suspense } from 'react'

import { verifyAdmin } from '@/features/admin/admin-session'
import { AdminSpinner } from '@/features/admin/components/admin-spinner'
import { charactersOverview } from '@/features/admin/character-admin'
import { CharactersOverview } from '@/features/admin/components/characters-overview'
import { PageHeader } from '@/features/admin/components/page-header'
import { copy } from '@/lib/copy/es-ar'

export const metadata: Metadata = { title: copy.characters.metaTitle }

async function Overview() {
  await verifyAdmin()
  await connection()
  return <CharactersOverview data={await charactersOverview()} />
}

/** The admin's home: every province's animal, and how complete each one is. */
export default function AdminHome() {
  return (
    <main className="mx-auto grid w-full grid-cols-[minmax(0,1fr)] max-w-7xl gap-6 py-2">
      <PageHeader title={copy.characters.title} description={copy.characters.lede} />
      <Suspense fallback={<AdminSpinner />}>
        <Overview />
      </Suspense>
    </main>
  )
}
