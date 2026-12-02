import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'

import type { ProvinceCode } from '@/features/province/types/province'
import { db, hasDatabase } from '@/lib/db'

import { MUSIC_TAG } from './music-cache'
import type { MusicTrackInfo } from './music-library'

/** Every song in the library, oldest first (cached; refreshed on edits). */
export async function getMusicLibrary(): Promise<MusicTrackInfo[]> {
  'use cache'
  cacheTag(MUSIC_TAG)
  cacheLife('max')
  if (!hasDatabase()) return []
  const rows = await db().musicTrack.findMany({
    orderBy: { createdAt: 'asc' },
    select: { id: true, title: true, url: true, general: true, provinces: true, genre: true, credit: true, sourceUrl: true },
  })
  return rows.map((r) => ({ ...r, provinces: r.provinces as ProvinceCode[] }))
}
