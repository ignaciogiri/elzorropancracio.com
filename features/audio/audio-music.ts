import type { AudioGraph } from './audio-graph'
import { rampTo } from './audio-graph'
import {
  bass,
  drumHead,
  drumRim,
  pluck,
  flute,
  strum,
} from './audio-instruments'
import type { MusicMood } from './audio-engine'

/**
 * A little Argentine folk tune (chacarera style) in A minor, 6/8. Composed melody, generative only in
 * the details (velocities, who plays it), scheduled ahead on the audio clock
 * by a timer so it never depends on animation frames.
 */

const BEATS_PER_MINUTE = 110 // dotted quarters
const EIGHTH = 60 / BEATS_PER_MINUTE / 3
const STEPS_PER_BAR = 6
const BARS = 8
const LOOKAHEAD_SECONDS = 0.12
const TICK_MS = 25

/** `-` holds the previous note. */
type Cell = number | '-'

const MELODY: readonly (readonly Cell[])[] = [
  [69, 72, 76, 76, 74, 72], // Am
  [71, '-', 68, 71, 74, '-'], // E
  [72, 71, 69, 72, 76, '-'], // Am
  [74, 72, 71, 68, 64, '-'], // E
  [77, 76, 74, 69, 74, 77], // Dm
  [76, '-', 72, 69, 72, 76], // Am
  [74, 71, 68, 71, 76, 74], // E
  [72, 71, 69, '-', '-', '-'], // Am
]

const CHORDS: readonly (readonly number[])[] = [
  [57, 60, 64, 69], // Am
  [52, 56, 59, 64], // E
  [57, 60, 64, 69],
  [52, 56, 59, 62], // E7
  [50, 57, 62, 65], // Dm
  [57, 60, 64, 69],
  [52, 56, 59, 62],
  [57, 60, 64, 69],
]

const BASS_NOTES = [45, 40, 45, 40, 38, 45, 40, 45] as const

interface Arrangement {
  level: number
  melody: number
  strum: number
  drum: number
  /** Drum pattern intensity: 0 = beat one only, 1 = folk pattern, 2 = driving. */
  drive: 0 | 1 | 2
  /** Ducked level multiplier while a character speaks. */
  duck: number
}

const ARRANGEMENTS: Record<Exclude<MusicMood, 'off'>, Arrangement> = {
  title: { level: 0.5, melody: 1, strum: 0.8, drum: 0.55, drive: 0, duck: 0.45 },
  map: { level: 0.55, melody: 1, strum: 1, drum: 0.85, drive: 1, duck: 0.45 },
  flight: { level: 0.6, melody: 0.7, strum: 1, drum: 1, drive: 2, duck: 0.5 },
  province: { level: 0.32, melody: 0.7, strum: 0.75, drum: 0, drive: 0, duck: 0.3 },
  win: { level: 0.6, melody: 1, strum: 1, drum: 0.9, drive: 1, duck: 0.45 },
}

const CROSSFADE_SECONDS = 0.9

export class MusicPlayer {
  private graph: AudioGraph
  private melodyBus: GainNode
  private strumBus: GainNode
  private drumBus: GainNode
  private timer: ReturnType<typeof setInterval> | null = null
  private step = 0
  private nextTime = 0
  private mood: MusicMood = 'off'
  private ducked = false
  /** Audio time before which nothing new is scheduled (fanfare gap). */
  private holdUntil = 0
  private stopTimeout: ReturnType<typeof setTimeout> | null = null

  constructor(graph: AudioGraph) {
    this.graph = graph
    const { ctx, musicMood } = graph
    this.melodyBus = ctx.createGain()
    this.strumBus = ctx.createGain()
    this.drumBus = ctx.createGain()
    for (const bus of [this.melodyBus, this.strumBus, this.drumBus]) {
      bus.gain.value = 0
      bus.connect(musicMood)
    }
  }

  get currentMood(): MusicMood {
    return this.mood
  }

  setMood(mood: MusicMood, options: { holdSeconds?: number } = {}): void {
    const { ctx, musicMood } = this.graph
    if (mood === this.mood && !options.holdSeconds) return
    this.mood = mood

    if (this.stopTimeout) {
      clearTimeout(this.stopTimeout)
      this.stopTimeout = null
    }

    if (mood === 'off') {
      rampTo(musicMood.gain, 0, ctx, CROSSFADE_SECONDS)
      this.stopTimeout = setTimeout(() => this.stopScheduler(), CROSSFADE_SECONDS * 1000 + 100)
      return
    }

    const arrangement = ARRANGEMENTS[mood]
    rampTo(this.melodyBus.gain, arrangement.melody, ctx, CROSSFADE_SECONDS)
    rampTo(this.strumBus.gain, arrangement.strum, ctx, CROSSFADE_SECONDS)
    rampTo(this.drumBus.gain, arrangement.drum, ctx, CROSSFADE_SECONDS)
    this.applyLevel(CROSSFADE_SECONDS)

    if (options.holdSeconds) {
      // Leave room (e.g. for a fanfare), then restart from bar one.
      this.holdUntil = ctx.currentTime + options.holdSeconds
      this.step = 0
      this.nextTime = this.holdUntil
    }
    this.startScheduler()
  }

  setDucked(ducked: boolean): void {
    if (ducked === this.ducked) return
    this.ducked = ducked
    this.applyLevel(ducked ? 0.25 : 0.8)
  }

  /** Pause scheduling (music toggled off) without forgetting the mood. */
  suspend(): void {
    this.stopScheduler()
  }

  resume(): void {
    if (this.mood !== 'off') this.startScheduler()
  }

  dispose(): void {
    this.stopScheduler()
    if (this.stopTimeout) clearTimeout(this.stopTimeout)
  }

  private applyLevel(seconds: number): void {
    if (this.mood === 'off') return
    const arrangement = ARRANGEMENTS[this.mood]
    const level = arrangement.level * (this.ducked ? arrangement.duck : 1)
    rampTo(this.graph.musicMood.gain, level, this.graph.ctx, seconds)
  }

  private startScheduler(): void {
    if (this.timer) return
    const { ctx } = this.graph
    if (this.nextTime < ctx.currentTime) {
      this.nextTime = ctx.currentTime + 0.05
    }
    this.timer = setInterval(() => this.tick(), TICK_MS)
    this.tick()
  }

  private stopScheduler(): void {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
  }

  private tick(): void {
    const { ctx } = this.graph
    // A long stall (background tab) would otherwise flood the queue.
    if (this.nextTime < ctx.currentTime - 0.2) {
      this.nextTime = ctx.currentTime + 0.05
    }
    while (this.nextTime < ctx.currentTime + LOOKAHEAD_SECONDS) {
      if (this.nextTime >= this.holdUntil) this.scheduleStep(this.step, this.nextTime)
      this.step++
      this.nextTime += EIGHTH * this.swing(this.step)
    }
  }

  /** A hint of rubato: the 6/8 lilt leans a little on beats one and four. */
  private swing(step: number): number {
    const position = step % STEPS_PER_BAR
    return position === 0 || position === 3 ? 1.04 : 0.98
  }

  private scheduleStep(step: number, time: number): void {
    if (this.mood === 'off') return
    const arrangement = ARRANGEMENTS[this.mood]
    const { ctx, noise } = this.graph
    const bar = Math.floor(step / STEPS_PER_BAR) % BARS
    const position = step % STEPS_PER_BAR
    const loop = Math.floor(step / (STEPS_PER_BAR * BARS))
    const accent = position === 0 ? 1 : position === 3 ? 0.85 : 0.65
    const human = 0.9 + Math.random() * 0.2

    // Melody: plucked strings on even passes, flute on odd ones.
    const cell = MELODY[bar]?.[position]
    if (typeof cell === 'number' && arrangement.melody > 0) {
      let holds = 0
      const row = MELODY[bar] ?? []
      for (let i = position + 1; i < row.length && row[i] === '-'; i++) holds++
      const duration = EIGHTH * (holds + 1)
      if (loop % 2 === 0) {
        pluck(ctx, this.melodyBus, cell, time, 0.55 * accent * human, Math.max(0.35, duration + 0.15))
        // The plucked strings double the downbeat an octave up.
        if (position === 0) pluck(ctx, this.melodyBus, cell + 12, time + 0.006, 0.18 * human, 0.3)
      } else {
        flute(ctx, this.melodyBus, noise, cell, time, duration * 0.92, 0.6 * human)
      }
    }

    // Guitar: bass on the strong beats, strums in between.
    const chord = CHORDS[bar] ?? CHORDS[0] ?? []
    if (arrangement.strum > 0) {
      if (position === 0 || position === 3) {
        const root = BASS_NOTES[bar] ?? 45
        bass(ctx, this.strumBus, position === 0 ? root : root + 7, time, 0.6 * human)
      } else {
        const direction = position === 1 || position === 4 ? 'down' : 'up'
        strum(ctx, this.strumBus, chord, time, direction, 0.5 * accent * human)
      }
    }

    // Bass drum.
    if (arrangement.drum > 0) {
      switch (arrangement.drive) {
        case 0:
          if (position === 0) drumHead(ctx, this.drumBus, noise, time, 0.6 * human)
          break
        case 1:
          if (position === 0) drumHead(ctx, this.drumBus, noise, time, 0.75 * human)
          else if (position === 3) drumHead(ctx, this.drumBus, noise, time, 0.5 * human)
          else if (position !== 5) drumRim(ctx, this.drumBus, noise, time, 0.45 * human)
          break
        case 2:
          if (position === 0 || position === 3) drumHead(ctx, this.drumBus, noise, time, 0.8 * human)
          else if (position === 5) drumHead(ctx, this.drumBus, noise, time, 0.4 * human)
          else drumRim(ctx, this.drumBus, noise, time, 0.55 * human)
          break
      }
    }
  }
}
