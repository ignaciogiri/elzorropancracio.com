/**
 * The Web Audio graph, created once on the first user gesture:
 *
 *   music ─┐                         ┌─> reverb (convolver) ─┐
 *   sfx   ─┼─> (dry) ──────────────> │                       ├─> compressor ─> master ─> out
 *   voice ─┘    music/sfx sends ─────┘                       │
 *   (voice: source ─> analyser ─> voice gain, dry only)      ┘
 */

/** Background music master level: it sits well under voices and effects. */
export const MUSIC_LEVEL = 0.035

export interface AudioGraph {
  ctx: AudioContext
  master: GainNode
  /** Settings toggle for music (0 or 1, ramped). */
  music: GainNode
  /** Mood level for the music, ducked under voices. */
  musicMood: GainNode
  sfx: GainNode
  voice: GainNode
  /** Feed this to add room; music and sfx already send a little. */
  reverb: GainNode
  /** One second of white noise, reused by every noisy instrument. */
  noise: AudioBuffer
}

type AudioContextConstructor = new () => AudioContext

function audioContextClass(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null
  const w = window as Window & { webkitAudioContext?: AudioContextConstructor }
  return window.AudioContext ?? w.webkitAudioContext ?? null
}

function impulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel)
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay)
    }
  }
  return buffer
}

function whiteNoise(ctx: AudioContext): AudioBuffer {
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return buffer
}

export function createGraph(): AudioGraph | null {
  const Ctor = audioContextClass()
  if (!Ctor) return null
  const ctx = new Ctor()

  const compressor = ctx.createDynamicsCompressor()
  compressor.threshold.value = -18
  compressor.knee.value = 12
  compressor.ratio.value = 4
  compressor.attack.value = 0.005
  compressor.release.value = 0.2

  const master = ctx.createGain()
  master.gain.value = 0.9
  compressor.connect(master).connect(ctx.destination)

  const convolver = ctx.createConvolver()
  convolver.buffer = impulse(ctx, 1.8, 2.6)
  const reverb = ctx.createGain()
  reverb.gain.value = 1
  reverb.connect(convolver).connect(compressor)

  const musicMood = ctx.createGain()
  musicMood.gain.value = 0
  const music = ctx.createGain()
  music.gain.value = MUSIC_LEVEL
  musicMood.connect(music)
  music.connect(compressor)
  // The music is a finished, mixed track: no added room.
  const musicSend = ctx.createGain()
  musicSend.gain.value = 0
  music.connect(musicSend).connect(reverb)

  const sfx = ctx.createGain()
  sfx.gain.value = 1
  sfx.connect(compressor)
  const sfxSend = ctx.createGain()
  sfxSend.gain.value = 0.15
  sfx.connect(sfxSend).connect(reverb)

  const voice = ctx.createGain()
  voice.gain.value = 1
  voice.connect(compressor)

  return {
    ctx,
    master,
    music,
    musicMood,
    sfx,
    voice,
    reverb,
    noise: whiteNoise(ctx),
  }
}

/** Smoothly moves a param to `value` (no clicks), from whatever it is now. */
export function rampTo(
  param: AudioParam,
  value: number,
  ctx: AudioContext,
  seconds = 0.25
): void {
  const now = ctx.currentTime
  param.cancelScheduledValues(now)
  param.setValueAtTime(param.value, now)
  param.linearRampToValueAtTime(value, now + seconds)
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

/** Fire-and-forget node cleanup once a voice finished. */
export function disconnectAfter(
  nodes: AudioNode[],
  source: AudioScheduledSourceNode
): void {
  source.onended = () => {
    for (const node of nodes) node.disconnect()
  }
}
