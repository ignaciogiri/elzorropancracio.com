import type { Metadata } from 'next'
import { connection } from 'next/server'
import { Suspense } from 'react'

import { verifyAdmin } from '@/features/admin/admin-session'
import { AdminSpinner } from '@/features/admin/components/admin-spinner'
import { PageHeader } from '@/features/admin/components/page-header'
import { MusicManager } from '@/features/music/components/music-manager'
import { getMusicLibrary } from '@/features/music/music-queries'
import { copy } from '@/lib/copy/es-ar'

export const metadata: Metadata = { title: copy.music.metaTitle }

async function Library() {
  await verifyAdmin()
  await connection()
  return <MusicManager tracks={await getMusicLibrary()} />
}

/** The game's songs: upload, place them (general or per province), listen, remove. */
export default function MusicPage() {
  return (
    <main className="mx-auto grid w-full grid-cols-[minmax(0,1fr)] max-w-5xl gap-6 py-2">
      <PageHeader title={copy.music.title} description={copy.music.lede} />
      <Suspense fallback={<AdminSpinner />}>
        <Library />
      </Suspense>
    </main>
  )
}
