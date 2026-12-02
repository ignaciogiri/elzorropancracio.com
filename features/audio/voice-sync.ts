import 'server-only'

import { VOICES } from './audio-cast'
import { voiceAccount, voiceRows } from './voice-admin'
import { recordClip } from './voice-store'

export interface VoiceStatus {
  recorded: number
  total: number
  missing: number
  /** ElevenLabs credits to record what's missing. */
  credits: number
}

/** How much of the game is voiced, from the manifest and what's in Blob. */
export async function voiceStatus(): Promise<VoiceStatus> {
  const rows = await voiceRows()
  const missing = rows.filter((r) => !r.url)
  return {
    recorded: rows.length - missing.length,
    total: rows.length,
    missing: missing.length,
    credits: missing.reduce((n, r) => n + r.credits, 0),
  }
}

export interface SyncResult extends VoiceStatus {
  recordedNow: number
  failed: { pathname: string; error: string }[]
}

/**
 * Records up to `limit` unrecorded lines (three at a time, ElevenLabs's
 * concurrency), skipping voices the account doesn't have. Call it again
 * until `missing` is 0; each call fits in a function's time limit.
 */
export async function syncVoices(limit = 30): Promise<SyncResult> {
  if (!process.env.ELEVENLABS_API_KEY) throw new Error('ELEVENLABS_API_KEY is not set')
  const [rows, account] = await Promise.all([voiceRows(), voiceAccount()])
  const unusable = new Set(account?.missingVoices ?? [])
  const queue = rows.filter((r) => !r.url && !unusable.has(r.voice)).slice(0, limit)
  const failed: SyncResult['failed'] = []
  let recordedNow = 0
  const worker = async () => {
    for (let line = queue.shift(); line; line = queue.shift()) {
      try {
        await recordClip(VOICES[line.voice], line.script, line.pathname)
        recordedNow++
      } catch (e) {
        failed.push({ pathname: line.pathname, error: e instanceof Error ? (e.message.split('\n')[0] ?? '') : 'failed' })
      }
    }
  }
  await Promise.all([worker(), worker(), worker()])
  return { ...(await voiceStatus()), recordedNow, failed }
}
