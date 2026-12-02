import 'server-only'

import { getClueBook } from '@/features/clue/clue-queries'
import type { ClueBook } from '@/features/clue/types/clue'
import type { DialogueBook } from '@/features/dialogue/dialogue-book'
import { getDialogueBook } from '@/features/dialogue/dialogue-queries'
import type { Avatar } from '@/features/game/game-logic'
import type { Speaker } from '@/features/game/game-dialogue'
import type { ProvinceCode } from '@/features/province/types/province'

import { findVoiceLine, type VoiceLine, voiceManifest } from './voice-manifest'
import { storedClipUrl } from './voice-store'

export interface ClipRequest {
  speaker: Speaker
  text: string
  province?: ProvinceCode
  avatar?: Avatar
}

export type ClipResult =
  | { status: 'ok'; url: string }
  | { status: 'unknown-line' }
  | { status: 'not-recorded' }
  | { status: 'not-configured' }

/** Recorded clips are read from Vercel Blob. */
export function hasVoiceProvider(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN)
}

let cached: { book: ClueBook; dialogue: DialogueBook; manifest: VoiceLine[] } | null = null
function manifestFor(book: ClueBook, dialogue: DialogueBook): VoiceLine[] {
  if (cached?.book !== book || cached.dialogue !== dialogue) {
    cached = { book, dialogue, manifest: voiceManifest(book, dialogue) }
  }
  return cached.manifest
}

/**
 * The recording of a line the game says, from Vercel Blob. Only lines in the
 * voice manifest are served, and only if they're recorded: recording happens
 * in `scripts/voices.ts`, never here, so the site never spends ElevenLabs
 * credits and keeps working without a subscription.
 */
export async function getVoiceClip(request: ClipRequest): Promise<ClipResult> {
  if (!hasVoiceProvider()) return { status: 'not-configured' }
  const [clues, dialogue] = await Promise.all([getClueBook(), getDialogueBook()])
  const entry = findVoiceLine(manifestFor(clues, dialogue), request)
  if (!entry) return { status: 'unknown-line' }
  const url = await storedClipUrl(entry.pathname)
  return url ? { status: 'ok', url } : { status: 'not-recorded' }
}
