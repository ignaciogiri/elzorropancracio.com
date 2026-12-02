import { type MusicPlace, type MusicTrackInfo, tracksFor } from '@/features/music/music-library'

import type { AudioGraph } from './audio-graph'
import { rampTo } from './audio-graph'
import type { MusicMood } from './audio-engine'

/**
 * Background music from the music library (Admin → Música): the general
 * songs outside the provinces, each province's own songs inside it (one at
 * random when there are several), "Otra canción" to switch. Songs stream
 * through <audio> elements (no full download), crossfade when they change,
 * and stay low: a little louder over the map, quieter in the scenes, and
 * ducked further while a character speaks.
 */

/**
 * Mood levels, on top of the music channel's master (MUSIC_LEVEL in
 * audio-engine). A mixed track is far louder than a synthesized tune, so
 * these sit low.
 */
const LEVELS: Record<Exclude<MusicMood, 'off'>, number> = {
  title: 0.4,
  map: 0.4,
  flight: 0.45,
  province: 0.26,
  win: 0.45,
}
/** Multiplier while a character speaks. */
const DUCK = 0.4
const CROSSFADE_SECONDS = 0.9
/** How long two songs overlap when switching. */
const SONG_CROSSFADE_SECONDS = 1.6

interface Deck {
  track: MusicTrackInfo
  element: HTMLAudioElement
  node: MediaElementAudioSourceNode
  gain: GainNode
}

export class MusicPlayer {
  private graph: AudioGraph
  private library: MusicTrackInfo[] = []
  private place: MusicPlace = 'general'
  private deck: Deck | null = null
  private mood: MusicMood = 'off'
  private ducked = false
  private suspended = false
  private stopTimeout: ReturnType<typeof setTimeout> | null = null
  private holdTimeout: ReturnType<typeof setTimeout> | null = null

  constructor(graph: AudioGraph) {
    this.graph = graph
  }

  get currentMood(): MusicMood {
    return this.mood
  }

  /** The songs in the library (from the server). */
  setLibrary(library: MusicTrackInfo[]): void {
    this.library = library
    this.sync()
  }

  /** Where the player is: a province's songs, or the general ones. */
  setPlace(place: MusicPlace): void {
    if (place === this.place) return
    this.place = place
    this.sync()
  }

  setMood(mood: MusicMood, options: { holdSeconds?: number } = {}): void {
    const { ctx, musicMood } = this.graph
    if (mood === this.mood && !options.holdSeconds) return
    this.mood = mood
    this.clearTimers()

    if (mood === 'off') {
      rampTo(musicMood.gain, 0, ctx, CROSSFADE_SECONDS)
      this.stopTimeout = setTimeout(() => this.deck?.element.pause(), CROSSFADE_SECONDS * 1000 + 100)
      return
    }

    if (options.holdSeconds) {
      // Leave room (e.g. for a fanfare), then fade back in.
      rampTo(musicMood.gain, 0, ctx, 0.25)
      this.holdTimeout = setTimeout(() => this.applyLevel(CROSSFADE_SECONDS), options.holdSeconds * 1000)
    } else {
      this.applyLevel(CROSSFADE_SECONDS)
    }
    this.sync()
  }

  setDucked(ducked: boolean): void {
    if (ducked === this.ducked) return
    this.ducked = ducked
    if (!this.holdTimeout) this.applyLevel(ducked ? 0.25 : 0.8)
  }

  /** Stop playing (music toggled off) without forgetting the mood. */
  suspend(): void {
    this.suspended = true
    this.deck?.element.pause()
  }

  resume(): void {
    this.suspended = false
    if (this.mood === 'off') return
    this.applyLevel(0.3)
    this.sync()
  }

  dispose(): void {
    this.clearTimers()
    if (this.deck) this.retire(this.deck, 0)
    this.deck = null
  }

  /** Play the right song for the place: keep the current one if it belongs here. */
  private sync(): void {
    const choices = tracksFor(this.library, this.place)
    if (this.mood === 'off' || this.suspended) return
    if (choices.length === 0) {
      if (this.deck) this.retire(this.deck, SONG_CROSSFADE_SECONDS)
      this.deck = null
      return
    }
    const current = this.deck
    if (current && choices.some((t) => t.id === current.track.id)) {
      if (current.element.paused) void current.element.play().catch(() => undefined)
      return
    }
    const pick = choices[Math.floor(Math.random() * choices.length)]
    if (pick) this.playTrack(pick)
  }

  private playTrack(track: MusicTrackInfo): void {
    const { ctx, musicMood } = this.graph
    const element = new Audio()
    // Blob serves CORS headers; without this the analyser graph would mute it.
    element.crossOrigin = 'anonymous'
    element.src = track.url
    element.loop = true
    // Stream as it plays: downloading whole songs on arrival would compete
    // with the voices for the connection.
    element.preload = 'metadata'
    const node = ctx.createMediaElementSource(element)
    const gain = ctx.createGain()
    gain.gain.value = 0
    node.connect(gain).connect(musicMood)
    void element.play().catch(() => undefined)
    rampTo(gain.gain, 1, ctx, SONG_CROSSFADE_SECONDS)

    if (this.deck) this.retire(this.deck, SONG_CROSSFADE_SECONDS)
    this.deck = { track, element, node, gain }
  }

  /** Fades a song out, then lets it go. */
  private retire(deck: Deck, seconds: number): void {
    rampTo(deck.gain.gain, 0, this.graph.ctx, seconds)
    setTimeout(() => {
      deck.element.pause()
      deck.element.removeAttribute('src')
      deck.node.disconnect()
      deck.gain.disconnect()
    }, seconds * 1000 + 150)
  }

  private applyLevel(seconds: number): void {
    if (this.holdTimeout) {
      clearTimeout(this.holdTimeout)
      this.holdTimeout = null
    }
    if (this.mood === 'off') return
    const level = LEVELS[this.mood] * (this.ducked ? DUCK : 1)
    rampTo(this.graph.musicMood.gain, level, this.graph.ctx, seconds)
  }

  private clearTimers(): void {
    if (this.stopTimeout) clearTimeout(this.stopTimeout)
    if (this.holdTimeout) clearTimeout(this.holdTimeout)
    this.stopTimeout = null
    this.holdTimeout = null
  }
}
