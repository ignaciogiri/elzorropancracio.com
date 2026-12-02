'use client'

import type { DialogueLine, Speaker } from '@/features/game/game-dialogue'

import { type AudioGraph, createGraph, rampTo } from './audio-graph'
import { MusicPlayer } from './audio-music'
import { playFanfare, playSfxOn } from './audio-sfx'
import { VoicePlayer } from './audio-voice'
import { useAudioSettings } from './hooks/use-audio-settings'

/**
 * One lazily created AudioContext for generated music, sound effects and the
 * characters' voices. Every method is a safe no-op on the server and before
 * `unlock()` (browsers need a user gesture before audio can start). A mood set
 * before unlocking is remembered and starts playing on unlock.
 */

export type SfxName =
  | 'click'
  | 'hover'
  | 'select'
  | 'whoosh'
  | 'land'
  | 'correct'
  | 'wrong'
  | 'win'
  | 'pop'
  | 'type'

export type MusicMood = 'title' | 'map' | 'province' | 'flight' | 'win' | 'off'

/** Background music sits well under voices and effects. */
const MUSIC_LEVEL = 0.35

/** Silence before the tune restarts after the win fanfare. */
const FANFARE_SECONDS = 2.4

let graph: AudioGraph | null = null
let music: MusicPlayer | null = null
let voice: VoicePlayer | null = null
let mood: MusicMood = 'off'
let musicSuspendTimer: ReturnType<typeof setTimeout> | null = null

function settings() {
  return useAudioSettings.getState()
}

function applySettings(): void {
  if (!graph || !music) return
  const { music: musicOn, sfx: sfxOn, voice: voiceOn } = settings()
  const { ctx } = graph

  if (musicSuspendTimer) {
    clearTimeout(musicSuspendTimer)
    musicSuspendTimer = null
  }
  rampTo(graph.music.gain, musicOn ? MUSIC_LEVEL : 0, ctx, 0.3)
  if (musicOn) {
    music.resume()
  } else {
    // Let the fade finish, then stop scheduling notes nobody hears.
    musicSuspendTimer = setTimeout(() => music?.suspend(), 400)
  }

  rampTo(graph.sfx.gain, sfxOn ? 1 : 0, ctx, 0.1)
  if (!voiceOn) voice?.stop()
}

function onVisibilityChange(): void {
  if (!graph) return
  if (document.hidden) {
    void graph.ctx.suspend()
  } else {
    void graph.ctx.resume()
  }
}

/** iOS only starts output after something plays inside the gesture. */
function primeOutput(ctx: AudioContext): void {
  const source = ctx.createBufferSource()
  source.buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
  source.connect(ctx.destination)
  source.start()
}

function applyMood(next: MusicMood, previous: MusicMood): void {
  if (!graph || !music) return
  if (next === 'win' && previous !== 'win') {
    if (settings().music) playFanfare(graph, graph.music)
    music.setMood('win', { holdSeconds: FANFARE_SECONDS })
  } else {
    music.setMood(next)
  }
  if (!settings().music) music.suspend()
}

export const audio = {
  /** Call from a user gesture (the start button). */
  async unlock(): Promise<void> {
    if (typeof window === 'undefined') return
    if (!graph) {
      graph = createGraph()
      if (!graph) return
      const created = graph
      music = new MusicPlayer(created)
      voice = new VoicePlayer(created, (speaking) => music?.setDucked(speaking))
      primeOutput(created.ctx)
      useAudioSettings.subscribe(applySettings)
      document.addEventListener('visibilitychange', onVisibilityChange)
      applySettings()
      applyMood(mood, 'off')
    }
    if (graph.ctx.state !== 'running') {
      await graph.ctx.resume().catch(() => undefined)
    }
  },

  playSfx(name: SfxName): void {
    if (!graph || graph.ctx.state !== 'running' || !settings().sfx) return
    playSfxOn(graph, name)
  },

  setMusicMood(next: MusicMood): void {
    const previous = mood
    mood = next
    if (previous === next) return
    applyMood(next, previous)
  },

  /** Resolves when the line finished (or was stopped). */
  async speak(line: DialogueLine): Promise<void> {
    if (!voice || !settings().voice) return
    await voice.speak(line)
  },

  stopSpeaking(): void {
    voice?.stop()
  },

  /** Smoothed 0..1 loudness of the voice playing now, for lip-sync. Cheap: call every frame. */
  getVoiceLevel(): number {
    return voice?.getLevel() ?? 0
  },

  currentSpeaker(): Speaker | null {
    return voice?.currentSpeaker() ?? null
  },
}
