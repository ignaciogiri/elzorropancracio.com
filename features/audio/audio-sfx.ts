import type { AudioGraph } from './audio-graph'
import { disconnectAfter, midiToFrequency } from './audio-graph'
import { pluck } from './audio-instruments'
import type { SfxName } from './audio-engine'

/** Minimum spacing (ms) for sounds that can fire in bursts. */
const THROTTLE: Partial<Record<SfxName, number>> = {
  type: 35,
  hover: 60,
  click: 40,
}

const lastPlayed = new Map<SfxName, number>()
let lastFanfare = -Infinity

function tone(
  ctx: AudioContext,
  out: AudioNode,
  options: {
    type: OscillatorType
    from: number
    to?: number
    start: number
    duration: number
    level: number
    attack?: number
    filter?: number
  }
): void {
  const { type, from, to, start, duration, level, attack = 0.004, filter } = options
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(from, start)
  if (to !== undefined) osc.frequency.exponentialRampToValueAtTime(to, start + duration)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(level, start + attack)
  gain.gain.exponentialRampToValueAtTime(0.0004, start + duration)
  const nodes: AudioNode[] = [osc, gain]
  if (filter) {
    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.value = filter
    osc.connect(lowpass).connect(gain)
    nodes.push(lowpass)
  } else {
    osc.connect(gain)
  }
  gain.connect(out)
  osc.start(start)
  osc.stop(start + duration + 0.02)
  disconnectAfter(nodes, osc)
}

function noiseBurst(
  graph: AudioGraph,
  out: AudioNode,
  options: {
    start: number
    duration: number
    level: number
    type: BiquadFilterType
    from: number
    to?: number
    peakAt?: number
    pan?: [number, number]
  }
): void {
  const { ctx, noise } = graph
  const { start, duration, level, type, from, to, peakAt = 0.4, pan } = options
  const source = ctx.createBufferSource()
  source.buffer = noise
  source.loop = true
  const filter = ctx.createBiquadFilter()
  filter.type = type
  filter.Q.value = type === 'bandpass' ? 1.4 : 0.7
  filter.frequency.setValueAtTime(from, start)
  if (to !== undefined) filter.frequency.exponentialRampToValueAtTime(to, start + duration)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(level, start + duration * peakAt)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  const nodes: AudioNode[] = [source, filter, gain]
  source.connect(filter).connect(gain)
  if (pan) {
    const panner = ctx.createStereoPanner()
    panner.pan.setValueAtTime(pan[0], start)
    panner.pan.linearRampToValueAtTime(pan[1], start + duration)
    gain.connect(panner).connect(out)
    nodes.push(panner)
  } else {
    gain.connect(out)
  }
  source.start(start, Math.random() * 0.5)
  source.stop(start + duration + 0.02)
  disconnectAfter(nodes, source)
}

/** The victory fanfare. Deduplicated: music and sfx may both ask for it. */
export function playFanfare(graph: AudioGraph, out: AudioNode): void {
  const { ctx } = graph
  if (ctx.currentTime - lastFanfare < 2.5) return
  lastFanfare = ctx.currentTime
  const t = ctx.currentTime + 0.02
  // A major arpeggio, then a held chord: brassy saws and a plucked sparkle.
  const notes = [69, 73, 76, 81] as const
  notes.forEach((midi, i) => {
    tone(ctx, out, {
      type: 'sawtooth',
      from: midiToFrequency(midi),
      start: t + i * 0.13,
      duration: 0.28,
      level: 0.09,
      filter: 2600,
    })
    pluck(ctx, out, midi + 12, t + i * 0.13, 0.35, 0.3)
  })
  const chordAt = t + notes.length * 0.13 + 0.05
  for (const midi of [57, 64, 69, 73, 76, 81]) {
    tone(ctx, out, {
      type: 'sawtooth',
      from: midiToFrequency(midi),
      start: chordAt,
      duration: 1.5,
      level: 0.05,
      attack: 0.03,
      filter: 1900,
    })
  }
  noiseBurst(graph, out, {
    start: chordAt,
    duration: 0.9,
    level: 0.05,
    type: 'highpass',
    from: 6000,
    peakAt: 0.1,
  })
}

export function playSfxOn(graph: AudioGraph, name: SfxName): void {
  const { ctx, sfx: out } = graph
  const nowMs = performance.now()
  const throttle = THROTTLE[name]
  if (throttle !== undefined) {
    const last = lastPlayed.get(name) ?? -Infinity
    if (nowMs - last < throttle) return
  }
  lastPlayed.set(name, nowMs)
  const t = ctx.currentTime + 0.005

  switch (name) {
    case 'click':
      tone(ctx, out, { type: 'square', from: 880, to: 620, start: t, duration: 0.05, level: 0.07, filter: 2400 })
      break
    case 'hover':
      tone(ctx, out, { type: 'sine', from: 1250, start: t, duration: 0.035, level: 0.02 })
      break
    case 'select':
      tone(ctx, out, { type: 'triangle', from: 660, start: t, duration: 0.1, level: 0.12 })
      tone(ctx, out, { type: 'triangle', from: 990, start: t + 0.07, duration: 0.16, level: 0.12 })
      break
    case 'whoosh':
      noiseBurst(graph, out, {
        start: t,
        duration: 1.2,
        level: 0.32,
        type: 'bandpass',
        from: 280,
        to: 2600,
        peakAt: 0.45,
        pan: [-0.7, 0.7],
      })
      break
    case 'land':
      tone(ctx, out, { type: 'sine', from: 140, to: 55, start: t, duration: 0.3, level: 0.4 })
      tone(ctx, out, { type: 'triangle', from: midiToFrequency(88), start: t + 0.08, duration: 0.6, level: 0.06 })
      tone(ctx, out, { type: 'triangle', from: midiToFrequency(93), start: t + 0.14, duration: 0.7, level: 0.05 })
      break
    case 'correct':
      ;[81, 85, 88, 93].forEach((midi, i) => {
        tone(ctx, out, { type: 'triangle', from: midiToFrequency(midi), start: t + i * 0.07, duration: 0.32, level: 0.11 })
      })
      break
    case 'wrong': {
      // "wah-wah": two descending, sliding notes through a wobbling filter.
      const pairs: [number, number, number][] = [
        [392, 370, 0],
        [330, 262, 0.3],
      ]
      for (const [from, to, offset] of pairs) {
        const start = t + offset
        const length = offset === 0 ? 0.28 : 0.6
        const osc = ctx.createOscillator()
        osc.type = 'sawtooth'
        osc.frequency.setValueAtTime(from, start)
        osc.frequency.linearRampToValueAtTime(to, start + length)
        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.Q.value = 6
        filter.frequency.setValueAtTime(500, start)
        filter.frequency.linearRampToValueAtTime(1500, start + length * 0.35)
        filter.frequency.linearRampToValueAtTime(400, start + length)
        const gain = ctx.createGain()
        gain.gain.setValueAtTime(0, start)
        gain.gain.linearRampToValueAtTime(0.12, start + 0.02)
        gain.gain.setValueAtTime(0.12, start + length * 0.7)
        gain.gain.linearRampToValueAtTime(0, start + length)
        osc.connect(filter).connect(gain).connect(out)
        osc.start(start)
        osc.stop(start + length + 0.02)
        disconnectAfter([osc, filter, gain], osc)
      }
      break
    }
    case 'win':
      playFanfare(graph, out)
      break
    case 'pop':
      tone(ctx, out, { type: 'sine', from: 380, to: 920, start: t, duration: 0.08, level: 0.16 })
      noiseBurst(graph, out, { start: t, duration: 0.03, level: 0.05, type: 'highpass', from: 3000, peakAt: 0.2 })
      break
    case 'type':
      tone(ctx, out, {
        type: 'square',
        from: 1500 + Math.random() * 300,
        start: t,
        duration: 0.018,
        level: 0.018,
        filter: 3000,
      })
      break
  }
}
