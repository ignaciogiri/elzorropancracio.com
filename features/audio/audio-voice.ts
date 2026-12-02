import type { DialogueLine, Speaker } from '@/features/game/game-dialogue'

import type { AudioGraph } from './audio-graph'

/**
 * Character voices:
 *
 * 1. `/api/voice`: native Argentine ElevenLabs voices, played through an
 *    AnalyserNode so the 3D characters move their mouths to the real audio.
 * 2. No voice available (no key, offline, refused line): stay silent for a
 *    reading-length pause, still animating, so the dialogue keeps its rhythm.
 *    No robotic browser speech.
 *
 * Once the route answers 501 (no key configured), it isn't asked again.
 */

type VoiceSource = 'unknown' | 'route' | 'none'
type LevelMode = 'analyser' | 'synthetic' | null

const ROUTE = '/api/voice'
/**
 * Bumped when recordings move, so browsers don't follow redirects they cached
 * for the old place (the route ignores this parameter).
 */
const CLIP_VERSION = '2'
const BUFFER_CACHE_SIZE = 40
const LEVEL_CACHE_MS = 8

function estimateSeconds(text: string): number {
  return Math.min(10, Math.max(1.4, text.length * 0.062))
}

export class VoicePlayer {
  private graph: AudioGraph
  private analyser: AnalyserNode
  private samples: Float32Array<ArrayBuffer>
  private buffers = new Map<string, AudioBuffer>()
  private source: VoiceSource = 'unknown'
  private routeFailures = 0
  private generation = 0
  private abort: AbortController | null = null
  private node: AudioBufferSourceNode | null = null
  private safetyTimer: ReturnType<typeof setTimeout> | null = null
  private resolvePending: (() => void) | null = null
  private speaker: Speaker | null = null
  private mode: LevelMode = null
  private level = 0
  private levelAt = 0
  private boundaryAt = -Infinity
  private onSpeakingChange: (speaking: boolean) => void
  private onStart: ((seconds: number) => void) | null = null

  constructor(graph: AudioGraph, onSpeakingChange: (speaking: boolean) => void) {
    this.graph = graph
    this.onSpeakingChange = onSpeakingChange
    this.analyser = graph.ctx.createAnalyser()
    this.analyser.fftSize = 1024
    this.analyser.smoothingTimeConstant = 0.2
    this.analyser.connect(graph.voice)
    this.samples = new Float32Array(new ArrayBuffer(this.analyser.fftSize * 4))

  }

  /**
   * Plays a line; `onStart` fires the moment it's actually heard (after the
   * clip loads), with its length in seconds, so the subtitle can type along.
   */
  speak(line: DialogueLine, onStart?: (seconds: number) => void): Promise<void> {
    this.stop()
    this.onStart = onStart ?? null
    // The voice says `spoken` when it differs from the subtitle (no player name).
    const text = (line.spoken ?? line.text).trim()
    if (!text) return Promise.resolve()
    const generation = ++this.generation
    const finished = new Promise<void>((resolve) => {
      this.resolvePending = resolve
    })
    void this.run(line, text, generation)
    return finished
  }

  stop(): void {
    this.generation++
    this.abort?.abort()
    this.abort = null
    if (this.node) {
      this.node.onended = null
      try {
        this.node.stop()
      } catch {
        // Already stopped.
      }
      this.node.disconnect()
      this.node = null
    }
    this.settle()
  }

  currentSpeaker(): Speaker | null {
    return this.speaker
  }

  /** Smoothed 0..1 loudness; computed at most once per frame. */
  getLevel(): number {
    const now = performance.now()
    const elapsed = now - this.levelAt
    if (elapsed < LEVEL_CACHE_MS) return this.level
    const dt = Math.min(0.1, elapsed / 1000)
    this.levelAt = now

    let target = 0
    if (this.mode === 'analyser') {
      this.analyser.getFloatTimeDomainData(this.samples)
      let sum = 0
      for (const sample of this.samples) sum += sample * sample
      const rms = Math.sqrt(sum / this.samples.length)
      target = Math.min(1, rms * 4.5)
    } else if (this.mode === 'synthetic') {
      target = this.syntheticLevel(now)
    }

    // Fast attack, slower release, like a mouth.
    const tau = target > this.level ? 0.03 : 0.12
    this.level += (target - this.level) * (1 - Math.exp(-dt / tau))
    if (this.level < 0.002) this.level = 0
    return this.level
  }

  private async run(line: DialogueLine, text: string, generation: number): Promise<void> {
    if (this.source !== 'none') {
      const buffer = await this.fetchBuffer(line, text)
      if (generation !== this.generation) return
      if (buffer) {
        this.playBuffer(buffer, line.speaker, generation)
        return
      }
    }
    if (generation !== this.generation) return
    this.playSilently(line.speaker, text, generation)
  }

  private url(line: DialogueLine, text: string): string {
    const params = new URLSearchParams({ speaker: line.speaker, text, v: CLIP_VERSION })
    if (line.province !== undefined) params.set('province', String(line.province))
    if (line.avatar !== undefined) params.set('avatar', line.avatar)
    return `${ROUTE}?${params.toString()}`
  }

  private async fetchBuffer(line: DialogueLine, text: string): Promise<AudioBuffer | null> {
    const url = this.url(line, text)
    const cached = this.buffers.get(url)
    if (cached) {
      // Refresh its place in the LRU.
      this.buffers.delete(url)
      this.buffers.set(url, cached)
      return cached
    }

    const controller = new AbortController()
    this.abort = controller
    try {
      const response = await fetch(url, { signal: controller.signal })
      if (response.status === 501) {
        this.source = 'none'
        return null
      }
      // A line that just isn't recorded: silent this once, keep asking for others.
      if (response.status === 404) return null
      if (!response.ok) {
        this.noteRouteFailure()
        return null
      }
      const data = await response.arrayBuffer()
      const buffer = await this.graph.ctx.decodeAudioData(data)
      this.buffers.set(url, buffer)
      if (this.buffers.size > BUFFER_CACHE_SIZE) {
        const oldest = this.buffers.keys().next().value
        if (oldest !== undefined) this.buffers.delete(oldest)
      }
      this.source = 'route'
      this.routeFailures = 0
      return buffer
    } catch {
      if (!controller.signal.aborted) this.noteRouteFailure()
      return null
    } finally {
      if (this.abort === controller) this.abort = null
    }
  }

  private noteRouteFailure(): void {
    // One missing or failed clip only silences that line; voices only switch
    // off for the session when the route says they aren't configured (501).
    this.routeFailures++
  }

  private playBuffer(buffer: AudioBuffer, speaker: Speaker, generation: number): void {
    const { ctx } = this.graph
    if (ctx.state !== 'running') void ctx.resume()
    const node = ctx.createBufferSource()
    node.buffer = buffer
    node.connect(this.analyser)
    node.onended = () => {
      if (generation !== this.generation) return
      node.disconnect()
      this.node = null
      this.settle()
    }
    this.node = node
    this.startSpeaking(speaker, 'analyser')
    node.start()
    this.announceStart(buffer.duration)
  }

  private playSilently(speaker: Speaker, text: string, generation: number): void {
    this.startSpeaking(speaker, 'synthetic')
    const seconds = estimateSeconds(text)
    this.announceStart(seconds)
    this.safetyTimer = setTimeout(() => {
      if (generation === this.generation) this.settle()
    }, seconds * 1000)
  }

  private announceStart(seconds: number): void {
    const onStart = this.onStart
    this.onStart = null
    onStart?.(seconds)
  }

  private startSpeaking(speaker: Speaker, mode: Exclude<LevelMode, null>): void {
    this.speaker = speaker
    this.mode = mode
    this.boundaryAt = performance.now()
    this.onSpeakingChange(true)
  }

  /** Ends the current line (if any): clears state and resolves `speak()`. */
  private settle(): void {
    if (this.safetyTimer) {
      clearTimeout(this.safetyTimer)
      this.safetyTimer = null
    }
    const wasSpeaking = this.speaker !== null
    this.speaker = null
    this.mode = null
    if (wasSpeaking) this.onSpeakingChange(false)
    const resolve = this.resolvePending
    this.resolvePending = null
    resolve?.()
  }

  /** A plausible talking envelope: syllables, word gaps, bumps on word boundaries. */
  private syntheticLevel(now: number): number {
    const t = now / 1000
    const syllables = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 5.2 + Math.sin(t * 1.7) * 2)
    const jitter = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 8.7 + Math.sin(t * 0.6) * 3)
    const gap = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 1.25 + Math.sin(t * 0.9))
    const word = Math.exp(-((now - this.boundaryAt) / 1000) * 7)
    const gate = gap < 0.12 ? 0.25 : 1
    return Math.min(1, (0.2 + syllables * 0.45 + jitter * 0.15 + word * 0.35) * gate)
  }
}
