import 'server-only'

import { createHash } from 'node:crypto'

import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'
import { BlobNotFoundError, head, put } from '@vercel/blob'

import { getClueBook } from '@/features/clue/clue-queries'
import type { Avatar } from '@/features/game/game-logic'
import type { Speaker } from '@/features/game/game-dialogue'
import type { ProvinceCode } from '@/features/province/types/province'

import { VOICES, voiceFor } from './audio-cast'
import { classifyLine, scriptFor } from './audio-lines'

/** Highest-quality ElevenLabs model; supports audio tags like [laughs]. */
const MODEL_ID = 'eleven_v4'
const OUTPUT_FORMAT = 'mp3_44100_64'
const VOICE_SETTINGS = { stability: 0.4, similarityBoost: 0.8 }
const ONE_YEAR = 60 * 60 * 24 * 365

export interface ClipRequest {
  speaker: Speaker
  text: string
  province?: ProvinceCode
  avatar?: Avatar
}

export type ClipResult =
  | { status: 'ok'; url: string }
  | { status: 'unknown-line' }
  | { status: 'not-configured' }

export function hasVoiceProvider(): boolean {
  return Boolean(process.env.ELEVENLABS_API_KEY && process.env.BLOB_READ_WRITE_TOKEN)
}

let client: ElevenLabsClient | null = null
function elevenLabs(): ElevenLabsClient {
  // The SDK reads ELEVENLABS_API_KEY from the environment (.env, loaded by Next).
  client ??= new ElevenLabsClient()
  return client
}

async function synthesize(voiceId: string, script: string): Promise<ArrayBuffer> {
  const stream = await elevenLabs().textToSpeech.convert(voiceId, {
    text: script,
    modelId: MODEL_ID,
    languageCode: 'es',
    outputFormat: OUTPUT_FORMAT,
    voiceSettings: VOICE_SETTINGS,
  })
  return new Response(stream).arrayBuffer()
}

async function existingUrl(pathname: string): Promise<string | null> {
  try {
    return (await head(pathname)).url
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null
    throw error
  }
}

/**
 * The public URL of a voice line's MP3 in Vercel Blob. Each distinct (voice,
 * model, settings, script) is generated with ElevenLabs once and kept forever
 * under a content-addressed name, so a line is never paid for twice.
 */
export async function getVoiceClip(request: ClipRequest): Promise<ClipResult> {
  if (!hasVoiceProvider()) return { status: 'not-configured' }

  const kind = classifyLine(request.speaker, request.text, await getClueBook())
  if (!kind) return { status: 'unknown-line' }

  const voiceId = VOICES[voiceFor(request.speaker, request)]
  const script = scriptFor(kind, request.text)
  const hash = createHash('sha256')
    .update(JSON.stringify([voiceId, MODEL_ID, OUTPUT_FORMAT, VOICE_SETTINGS, script]))
    .digest('hex')
  const pathname = `voices/${hash}.mp3`

  const stored = await existingUrl(pathname)
  if (stored) return { status: 'ok', url: stored }

  const audio = await synthesize(voiceId, script)
  const blob = await put(pathname, audio, {
    access: 'public',
    contentType: 'audio/mpeg',
    addRandomSuffix: false,
    // A concurrent request may have written the same clip; same bytes either way.
    allowOverwrite: true,
    cacheControlMaxAge: ONE_YEAR,
  })
  return { status: 'ok', url: blob.url }
}
