'use server'

import { requireAdmin } from '@/features/admin/admin-session'
import { getClueAsks, getClueBook } from '@/features/clue/clue-queries'
import { getDialogueBook } from '@/features/dialogue/dialogue-queries'
import { copy } from '@/lib/copy/es-ar'

import type { ProvinceCode } from '@/features/province/types/province'

import { ANIMAL_CALLS, callPathname } from './animal-calls'
import { VOICES } from './audio-cast'
import { voiceManifest } from './voice-manifest'
import { listTakes, recordCall, recordClip, restoreTake, storedClipUrl } from './voice-store'

export type RecordResult = { url: string; error?: never } | { url?: never; error: string }

/**
 * Records (or re-records) one line of the voice manifest with ElevenLabs and
 * stores it. Admin only; one line per call so a batch never hits a time limit.
 */
export async function recordVoiceLine(pathname: string): Promise<RecordResult> {
  await requireAdmin()
  if (!process.env.ELEVENLABS_API_KEY) return { error: copy.voices.noKey }
  const line = voiceManifest(await getClueBook(), await getDialogueBook(), await getClueAsks()).find((l) => l.pathname === pathname)
  if (!line) return { error: copy.voices.unknownLine }
  try {
    const url = await recordClip(VOICES[line.voice], line.script, line.pathname)
    return { url }
  } catch (error) {
    const message = error instanceof Error ? error.message.split('\n')[0] : ''
    return { error: copy.voices.failed(message ?? '') }
  }
}

/** Generates (or regenerates) one animal's call. Admin only. */
export async function recordAnimalCall(code: ProvinceCode): Promise<RecordResult> {
  await requireAdmin()
  if (!process.env.ELEVENLABS_API_KEY) return { error: copy.voices.noKey }
  const call = ANIMAL_CALLS[code]
  if (!call) return { error: copy.voices.unknownLine }
  try {
    return { url: await recordCall(call.prompt, call.seconds, callPathname(code)) }
  } catch (error) {
    const message = error instanceof Error ? error.message.split('\n')[0] : ''
    return { error: copy.voices.failed(message ?? '') }
  }
}

/** A recording the admin may version: a manifest line or an animal call. */
async function isKnownRecording(pathname: string): Promise<boolean> {
  const calls = Object.keys(ANIMAL_CALLS).map((code) => callPathname(Number(code) as ProvinceCode))
  if (calls.includes(pathname)) return true
  const manifest = voiceManifest(await getClueBook(), await getDialogueBook(), await getClueAsks())
  return manifest.some((l) => l.pathname === pathname)
}

export type TakesResult = { takes: { pathname: string; url: string; at: string }[]; error?: never } | { takes?: never; error: string }

/** Earlier takes of a line or call, newest first. Admin only. */
export async function voiceTakes(pathname: string): Promise<TakesResult> {
  await requireAdmin()
  if (!(await isKnownRecording(pathname))) return { error: copy.voices.unknownLine }
  return { takes: await listTakes(pathname) }
}

/** Puts an earlier take back in use (the current one is kept as a take). Admin only. */
export async function restoreVoiceTake(pathname: string, takePathname: string): Promise<RecordResult> {
  await requireAdmin()
  if (!(await isKnownRecording(pathname))) return { error: copy.voices.unknownLine }
  try {
    return { url: await restoreTake(pathname, takePathname) }
  } catch (error) {
    const message = error instanceof Error ? error.message.split('\n')[0] : ''
    return { error: copy.voices.failed(message ?? '') }
  }
}

/**
 * After an edit: records every voice of these lines that isn't recorded yet
 * (a changed text is a new recording). Only lines the game says (the voice
 * manifest), a handful at a time. Admin only.
 */
export async function recordEditedLines(texts: string[]): Promise<{ recorded: number; error: string | null }> {
  await requireAdmin()
  if (!process.env.ELEVENLABS_API_KEY) return { recorded: 0, error: copy.voices.noKey }
  const wanted = new Set(texts.map((t) => t.trim()).filter(Boolean).slice(0, 12))
  const manifest = voiceManifest(await getClueBook(), await getDialogueBook(), await getClueAsks())
  const queue = manifest.filter((line) => wanted.has(line.text))
  let recorded = 0
  let error: string | null = null
  // Three at a time, like the batch recorder (ElevenLabs limits concurrency).
  const worker = async () => {
    for (let line = queue.shift(); line; line = queue.shift()) {
      try {
        if (await storedClipUrl(line.pathname)) continue
        await recordClip(VOICES[line.voice], line.script, line.pathname)
        recorded++
      } catch (e) {
        error = copy.voices.failed(e instanceof Error ? (e.message.split('\n')[0] ?? '') : '')
      }
    }
  }
  await Promise.all([worker(), worker(), worker()])
  return { recorded, error }
}
