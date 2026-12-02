'use client'

import type { DialogueLine, Speaker } from '@/features/game/game-dialogue'

import { type AudioGraph, createGraph, MUSIC_LEVEL, rampTo } from './audio-graph'
import type { MusicPlace, MusicTrackInfo } from '@/features/music/music-library'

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


/** Silence before the tune restarts after the win fanfare. */
const FANFARE_SECONDS = 2.4

let graph: AudioGraph | null = null
let music: MusicPlayer | null = null
let voice: VoicePlayer | null = null
let mood: MusicMood = 'off'
let musicSuspendTimer: ReturnType<typeof setTimeout> | null = null
/** The music library and where the player is, kept until the music exists. */
let musicLibrary: MusicTrackInfo[] = []
let musicPlace: MusicPlace = 'general'
/** Decoded animal calls, by URL (null: missing, don't ask again). */
const calls = new Map<string, Promise<AudioBuffer | null>>()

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
      music.setLibrary(musicLibrary)
      music.setPlace(musicPlace)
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

  /** An animal's call (a recorded sound effect), on the effects channel. */
  async playCall(url: string): Promise<void> {
    if (!graph || !settings().sfx) return
    const g = graph
    let pending = calls.get(url)
    if (!pending) {
      pending = fetch(url)
        .then((response) => (response.ok ? response.arrayBuffer() : null))
        .then((data) => (data ? g.ctx.decodeAudioData(data) : null))
        .catch(() => null)
      calls.set(url, pending)
    }
    const buffer = await pending
    if (!buffer || g.ctx.state !== 'running' || !settings().sfx) return
    const source = g.ctx.createBufferSource()
    source.buffer = buffer
    const level = g.ctx.createGain()
    level.gain.value = 0.8
    source.connect(level).connect(g.sfx)
    source.onended = () => level.disconnect()
    source.start()
  },

  /** The songs from the music library (Admin → Música). */
  setMusicLibrary(library: MusicTrackInfo[]): void {
    musicLibrary = library
    music?.setLibrary(library)
  },

  /** A province's songs while you're in it; the general ones elsewhere. */
  setMusicPlace(place: MusicPlace): void {
    musicPlace = place
    music?.setPlace(place)
  },

  setMusicMood(next: MusicMood): void {
    const previous = mood
    mood = next
    if (previous === next) return
    applyMood(next, previous)
  },

  /**
   * Resolves when the line finished (or was stopped). `onStart` fires when it
   * is actually heard, with its length in seconds; with voices off it fires
   * at once with `null`, so subtitles never wait on silence.
   */
  async speak(line: DialogueLine, onStart?: (seconds: number | null) => void): Promise<void> {
    if (!voice || !settings().voice) {
      onStart?.(null)
      return
    }
    await voice.speak(line, onStart)
  },

  /** Loads lines about to be said, so their voices start without a wait. */
  prefetchVoices(lines: readonly DialogueLine[]): void {
    if (voice && settings().voice) voice.prefetch(lines)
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
