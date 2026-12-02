import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'

import { CLUES_TAG } from '@/features/clue/clue-cache'
import { getClueAsks, getClueBook } from '@/features/clue/clue-queries'
import { DIALOGUE_TAG } from '@/features/dialogue/dialogue-cache'
import { getDialogueBook } from '@/features/dialogue/dialogue-queries'
import type { Avatar } from '@/features/game/game-logic'
import type { Speaker } from '@/features/game/game-dialogue'
import type { ProvinceCode } from '@/features/province/types/province'

import { voiceFor } from './audio-cast'
import { voiceManifest } from './voice-manifest'
import { storedClipUrl } from './voice-store'

export interface ClipRequest {
  speaker: Speaker
  text: string
  province?: ProvinceCode
  avatar?: Avatar
}

export type ClipResult =
  { status: 'ok'; url: string } | { status: 'unknown-line' } | { status: 'not-recorded' } | { status: 'not-configured' }

/** Recorded clips are read from Vercel Blob. */
export function hasVoiceProvider(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN)
}

/**
 * Every line the game says, by speaker, voice and words → its clip. Built once
 * and cached until clues or dialogue change (rebuilding the manifest and
 * reading the books on each request made every voice lookup slow).
 */
async function voiceIndex(): Promise<Record<string, string>> {
  'use cache'
  cacheTag(CLUES_TAG, DIALOGUE_TAG)
  cacheLife('max')
  const [clues, dialogue, asks] = await Promise.all([getClueBook(), getDialogueBook(), getClueAsks()])
  const index: Record<string, string> = {}
  for (const line of voiceManifest(clues, dialogue, asks)) index[indexKey(line.speaker, line.voice, line.text)] = line.pathname
  return index
}

function indexKey(speaker: string, voice: string, text: string): string {
  return `${speaker}|${voice}|${text}`
}

/**
 * The index, kept in this server's memory too: reading it back from the cache
 * on every request still cost about a second. Refreshed every 10 minutes, or
 * at once when a line isn't in it (it may have just been added in the admin).
 */
let memo: { at: number; index: Promise<Record<string, string>> } | null = null
const MEMO_MS = 10 * 60 * 1000

function currentIndex(refresh = false): Promise<Record<string, string>> {
  if (!memo || refresh || Date.now() - memo.at > MEMO_MS) {
    const index = voiceIndex()
    // A failed build mustn't stick: the next request tries again.
    index.catch(() => {
      if (memo?.index === index) memo = null
    })
    memo = { at: Date.now(), index }
  }
  return memo.index
}

/**
 * The recording of a line the game says, from Vercel Blob. Only lines in the
 * voice manifest are served, and only if they're recorded: recording happens
 * in `scripts/voices.ts`, never here, so the site never spends ElevenLabs
 * credits and keeps working without a subscription.
 */
export async function getVoiceClip(request: ClipRequest): Promise<ClipResult> {
  if (!hasVoiceProvider()) return { status: 'not-configured' }
  const key = indexKey(request.speaker, voiceFor(request.speaker, request), request.text)
  let pathname = (await currentIndex())[key]
  // Not there: maybe added since the index was built (at most once every 10s).
  if (!pathname && memo && Date.now() - memo.at > 10_000) pathname = (await currentIndex(true))[key]
  if (!pathname) return { status: 'unknown-line' }
  // Clips live at a known address in the media store: point there straight
  // away instead of asking Blob first (one round trip less per line). A clip
  // that isn't recorded just 404s there, and the line plays silently.
  const base = process.env.NEXT_PUBLIC_MEDIA_BASE_URL
  if (base) return { status: 'ok', url: `${base}/${pathname}` }
  const url = await storedClipUrl(pathname)
  return url ? { status: 'ok', url } : { status: 'not-recorded' }
}
