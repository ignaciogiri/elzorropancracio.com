import 'server-only'

import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'
import { list } from '@vercel/blob'

import { getClueAsks, getClueBook } from '@/features/clue/clue-queries'
import { getDialogueBook } from '@/features/dialogue/dialogue-queries'

import type { ProvinceCode } from '@/features/province/types/province'

import { ANIMAL_CALLS, callPathname } from './animal-calls'
import { VOICES, type VoiceName } from './audio-cast'
import { voiceManifest, type VoiceLine } from './voice-manifest'
import { MODEL_ID, VOICES_ROOT } from './voice-store'

/** A manifest line plus its recording (if any), for the admin. */
export interface VoiceRow extends VoiceLine {
  url: string | null
  /** ElevenLabs credits to record it. */
  credits: number
}

export interface VoiceAccount {
  tier: string
  used: number
  limit: number
  /** Cast voices not added to the ElevenLabs account yet (can't be recorded). */
  missingVoices: VoiceName[]
}

const CREDITS_PER_CHAR = MODEL_ID.includes('turbo') || MODEL_ID.includes('flash') ? 0.5 : 1

/** Stored recordings under a prefix, by pathname (one listing, not one request each). */
async function storedUnder(prefix: string): Promise<Map<string, string>> {
  const stored = new Map<string, string>()
  let cursor: string | undefined
  do {
    const page = await list({ prefix, limit: 1000, cursor })
    for (const blob of page.blobs) stored.set(blob.pathname, blob.url)
    cursor = page.hasMore ? page.cursor : undefined
  } while (cursor)
  return stored
}

/** An animal's call and its recording (if any), for the admin. */
export interface CallRow {
  code: ProvinceCode
  animal: string
  prompt: string
  url: string | null
}

export async function callRows(): Promise<CallRow[]> {
  const stored = await storedUnder('media/v1/audio/calls/')
  return (Object.entries(ANIMAL_CALLS) as [string, (typeof ANIMAL_CALLS)[ProvinceCode]][]).map(([key, call]) => {
    const code = Number(key) as ProvinceCode
    return { code, animal: call.animal, prompt: call.prompt, url: stored.get(callPathname(code)) ?? null }
  })
}

/** Every line the game says, with what's recorded. */
export async function voiceRows(): Promise<VoiceRow[]> {
  const manifest = voiceManifest(await getClueBook(), await getDialogueBook(), await getClueAsks())
  const stored = await storedUnder(`${VOICES_ROOT}/`)
  return manifest.map((line) => ({
    ...line,
    url: stored.get(line.pathname) ?? null,
    credits: Math.ceil(line.script.length * CREDITS_PER_CHAR),
  }))
}

/** The ElevenLabs balance and which cast voices are usable, or null without a key. */
export async function voiceAccount(): Promise<VoiceAccount | null> {
  if (!process.env.ELEVENLABS_API_KEY) return null
  const client = new ElevenLabsClient()
  try {
    const [subscription, ...checks] = await Promise.all([
      client.user.subscription.get(),
      ...Object.entries(VOICES).map(([name, id]) =>
        client.voices.get(id).then(
          () => null,
          () => name as VoiceName
        )
      ),
    ])
    return {
      tier: subscription.tier,
      used: subscription.characterCount,
      limit: subscription.characterLimit,
      missingVoices: checks.filter((name): name is VoiceName => name !== null),
    }
  } catch {
    return null
  }
}
