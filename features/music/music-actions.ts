'use server'

import { del, head } from '@vercel/blob'
import { updateTag } from 'next/cache'

import { requireAdmin } from '@/features/admin/admin-session'
import { isProvinceCode } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'
import { db } from '@/lib/db'

import { MUSIC_TAG } from './music-cache'
import { MUSIC_FOLDER } from './music-library'

export type MusicResult = { error: string | null }

function cleanTitle(title: string): string {
  return title.trim().replace(/\s+/g, ' ').slice(0, 120)
}

/** Registers a song uploaded to Blob (by the browser, through the upload route). */
export async function addMusicTrack(input: { pathname: string; title: string }): Promise<MusicResult> {
  await requireAdmin()
  if (!input.pathname.startsWith(MUSIC_FOLDER)) return { error: copy.music.invalid }
  const title = cleanTitle(input.title)
  if (title.length < 1) return { error: copy.music.noTitle }
  // Trust the file only once Blob confirms it's there.
  const blob = await head(input.pathname).catch(() => null)
  if (!blob) return { error: copy.music.uploadMissing }
  await db().musicTrack.upsert({
    where: { pathname: blob.pathname },
    update: { title, url: blob.url },
    create: { title, pathname: blob.pathname, url: blob.url, general: false, provinces: [] },
  })
  updateTag(MUSIC_TAG)
  return { error: null }
}

/** Renames a song or changes where it plays. */
export async function updateMusicTrack(
  id: string,
  changes: { title?: string; general?: boolean; provinces?: number[] }
): Promise<MusicResult> {
  await requireAdmin()
  const data: { title?: string; general?: boolean; provinces?: number[] } = {}
  if (changes.title !== undefined) {
    const title = cleanTitle(changes.title)
    if (!title) return { error: copy.music.noTitle }
    data.title = title
  }
  if (changes.general !== undefined) data.general = changes.general
  if (changes.provinces !== undefined) data.provinces = [...new Set(changes.provinces.filter(isProvinceCode))].sort((a, b) => a - b)
  await db().musicTrack.update({ where: { id }, data })
  updateTag(MUSIC_TAG)
  return { error: null }
}

/** Removes a song from the library and deletes its file. */
export async function deleteMusicTrack(id: string): Promise<MusicResult> {
  await requireAdmin()
  const track = await db().musicTrack.findUnique({ where: { id } })
  if (!track) return { error: null }
  await db().musicTrack.delete({ where: { id } })
  if (track.pathname.startsWith(MUSIC_FOLDER)) await del(track.url).catch(() => undefined)
  updateTag(MUSIC_TAG)
  return { error: null }
}
