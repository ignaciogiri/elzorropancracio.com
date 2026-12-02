import { createHash } from 'node:crypto'

import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'
import { BlobNotFoundError, copy, head, list, put } from '@vercel/blob'

import { VOICES, type VoiceName } from './audio-cast'

/**
 * Where recorded voice lines live: Vercel Blob, one MP3 per (voice, model,
 * settings, script), under a content-addressed name. Used by the voice route
 * (reading) and by `scripts/voices.ts` (recording). No server-only import, so
 * the script can use it too.
 */

/**
 * Eleven v4 Turbo: the v4 voice (audio tags like [laughs]) at half the
 * credits, so the whole cast fits in one month of the Starter plan.
 */
export const MODEL_ID = 'eleven_v4_turbo'
const OUTPUT_FORMAT = 'mp3_44100_64'
const VOICE_SETTINGS = { stability: 0.4, similarityBoost: 0.8 }
/** A week, not a year: a re-recorded line (same name) reaches players soon. */
const CLIP_MAX_AGE = 60 * 60 * 24 * 7

/** Where all the game's audio lives in Blob, next to the images. */
export const AUDIO_ROOT = 'media/v1/audio'
/** Voice clips, one folder per voice (`…/voices/carlos/<hash>.mp3`). */
export const VOICES_ROOT = `${AUDIO_ROOT}/voices`
/** Takes no longer in the game: kept here instead of deleted. */
export const UNUSED_VOICES = `${VOICES_ROOT}/_unused`

/** A clip's content hash: changing voice, model, settings or words changes it. */
export function clipHash(voiceId: string, script: string): string {
  return createHash('sha256')
    .update(JSON.stringify([voiceId, MODEL_ID, OUTPUT_FORMAT, VOICE_SETTINGS, script]))
    .digest('hex')
}

/** The clip's Blob pathname, in its voice's folder. */
export function clipPathname(voice: VoiceName, script: string): string {
  return `${VOICES_ROOT}/${voice}/${clipHash(VOICES[voice], script)}.mp3`
}

/** The public URL of a recorded clip, or null if it isn't recorded. */
export async function storedClipUrl(pathname: string): Promise<string | null> {
  try {
    return (await head(pathname)).url
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null
    throw error
  }
}

let client: ElevenLabsClient | null = null

/**
 * Earlier takes of a recording: `…/voices/agus/<hash>.mp3` keeps its history
 * in `…/voices/agus/takes/<hash>/<time>.mp3` (calls likewise, next to them).
 */
export function takesFolder(pathname: string): string {
  const slash = pathname.lastIndexOf('/')
  const name = pathname.slice(slash + 1).replace(/\.mp3$/, '')
  return `${pathname.slice(0, slash)}/takes/${name}/`
}

/** Before a recording is replaced, its current take is kept as a version. */
async function keepCurrentTake(pathname: string): Promise<void> {
  const current = await storedClipUrl(pathname)
  if (!current) return
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  await copy(current, `${takesFolder(pathname)}${stamp}.mp3`, {
    access: 'public',
    contentType: 'audio/mpeg',
    addRandomSuffix: false,
    cacheControlMaxAge: CLIP_MAX_AGE,
  })
}

/** Earlier takes of a recording, newest first. */
export async function listTakes(pathname: string): Promise<{ pathname: string; url: string; at: string }[]> {
  const { blobs } = await list({ prefix: takesFolder(pathname), limit: 100 })
  return blobs
    .map((b) => ({ pathname: b.pathname, url: b.url, at: b.uploadedAt.toISOString() }))
    .sort((a, b) => b.at.localeCompare(a.at))
}

/** Brings an earlier take back (the one it replaces is kept as a take too). */
export async function restoreTake(pathname: string, takePathname: string): Promise<string> {
  if (!takePathname.startsWith(takesFolder(pathname))) throw new Error('not a take of this recording')
  const take = await head(takePathname)
  await keepCurrentTake(pathname)
  const blob = await copy(take.url, pathname, {
    access: 'public',
    contentType: 'audio/mpeg',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: CLIP_MAX_AGE,
  })
  return blob.url
}

/** Records a script with ElevenLabs (reads ELEVENLABS_API_KEY) and stores it. */
export async function recordClip(voiceId: string, script: string, pathname: string): Promise<string> {
  client ??= new ElevenLabsClient()
  const stream = await client.textToSpeech.convert(voiceId, {
    text: script,
    modelId: MODEL_ID,
    languageCode: 'es',
    outputFormat: OUTPUT_FORMAT,
    voiceSettings: VOICE_SETTINGS,
  })
  const audio = await new Response(stream).arrayBuffer()
  await keepCurrentTake(pathname)
  const blob = await put(pathname, audio, {
    access: 'public',
    contentType: 'audio/mpeg',
    addRandomSuffix: false,
    // Re-recording a line replaces it in place (the old take was kept above).
    allowOverwrite: true,
    cacheControlMaxAge: CLIP_MAX_AGE,
  })
  return blob.url
}

/** Generates an animal call (ElevenLabs Sound Effects) and stores it. */
export async function recordCall(prompt: string, seconds: number, pathname: string): Promise<string> {
  client ??= new ElevenLabsClient()
  const stream = await client.textToSoundEffects.convert({
    text: prompt,
    durationSeconds: seconds,
    promptInfluence: 0.6,
    outputFormat: OUTPUT_FORMAT,
  })
  const audio = await new Response(stream).arrayBuffer()
  await keepCurrentTake(pathname)
  const blob = await put(pathname, audio, {
    access: 'public',
    contentType: 'audio/mpeg',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: CLIP_MAX_AGE,
  })
  return blob.url
}
