import { disconnectAfter, midiToFrequency } from './audio-graph'

/**
 * Synthesized folk instruments. Each function schedules one note at `time`
 * (AudioContext seconds) into `out` and cleans up after itself.
 */

/** Bright plucked string (charango-like): doubled, slightly detuned saws through a closing filter. */
export function pluck(
  ctx: AudioContext,
  out: AudioNode,
  midi: number,
  time: number,
  velocity = 0.5,
  length = 0.45
): void {
  const frequency = midiToFrequency(midi)
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.Q.value = 2
  filter.frequency.setValueAtTime(5200, time)
  filter.frequency.exponentialRampToValueAtTime(900, time + length * 0.6)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, time)
  gain.gain.linearRampToValueAtTime(velocity * 0.22, time + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0005, time + length)
  filter.connect(gain).connect(out)

  const nodes: AudioNode[] = [filter, gain]
  for (const detune of [-7, 7]) {
    const osc = ctx.createOscillator()
    osc.type = 'sawtooth'
    osc.frequency.value = frequency
    osc.detune.value = detune
    osc.connect(filter)
    osc.start(time)
    osc.stop(time + length + 0.05)
    nodes.push(osc)
    if (detune > 0) disconnectAfter(nodes, osc)
  }
}

/** Breathy Andean flute (quena-like): sine with delayed vibrato and a puff of noise. */
export function flute(
  ctx: AudioContext,
  out: AudioNode,
  noise: AudioBuffer,
  midi: number,
  time: number,
  duration: number,
  velocity = 0.5
): void {
  const frequency = midiToFrequency(midi)
  const release = 0.12
  const end = time + duration + release

  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.value = frequency
  const overtone = ctx.createOscillator()
  overtone.type = 'triangle'
  overtone.frequency.value = frequency * 2
  const overtoneGain = ctx.createGain()
  overtoneGain.gain.value = 0.08

  const vibrato = ctx.createOscillator()
  vibrato.frequency.value = 5.4
  const vibratoDepth = ctx.createGain()
  vibratoDepth.gain.setValueAtTime(0, time)
  vibratoDepth.gain.linearRampToValueAtTime(0, time + 0.14)
  vibratoDepth.gain.linearRampToValueAtTime(frequency * 0.006, time + 0.4)
  vibrato.connect(vibratoDepth)
  vibratoDepth.connect(osc.frequency)
  vibratoDepth.connect(overtone.frequency)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, time)
  gain.gain.linearRampToValueAtTime(velocity * 0.2, time + 0.07)
  gain.gain.setValueAtTime(velocity * 0.2, time + duration)
  gain.gain.linearRampToValueAtTime(0, end)

  const breath = ctx.createBufferSource()
  breath.buffer = noise
  breath.loop = true
  const breathFilter = ctx.createBiquadFilter()
  breathFilter.type = 'bandpass'
  breathFilter.frequency.value = frequency * 2.5
  breathFilter.Q.value = 1.2
  const breathGain = ctx.createGain()
  breathGain.gain.setValueAtTime(0, time)
  breathGain.gain.linearRampToValueAtTime(velocity * 0.09, time + 0.03)
  breathGain.gain.exponentialRampToValueAtTime(velocity * 0.012, time + 0.2)
  breathGain.gain.linearRampToValueAtTime(0, end)

  osc.connect(gain)
  overtone.connect(overtoneGain).connect(gain)
  breath.connect(breathFilter).connect(breathGain).connect(out)
  gain.connect(out)

  for (const source of [osc, overtone, vibrato, breath]) {
    source.start(time, source === breath ? Math.random() * 0.5 : 0)
    source.stop(end + 0.02)
  }
  disconnectAfter(
    [osc, overtone, overtoneGain, vibrato, vibratoDepth, gain, breath, breathFilter, breathGain],
    osc
  )
}

/** One guitar strum: chord tones staggered low→high (down) or high→low (up). */
export function strum(
  ctx: AudioContext,
  out: AudioNode,
  chord: readonly number[],
  time: number,
  direction: 'down' | 'up',
  velocity = 0.4
): void {
  const notes = direction === 'down' ? chord : [...chord].reverse()
  notes.forEach((midi, index) => {
    const start = time + index * (direction === 'down' ? 0.012 : 0.008)
    const osc = ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.value = midiToFrequency(midi)
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(2400, start)
    filter.frequency.exponentialRampToValueAtTime(700, start + 0.22)
    const gain = ctx.createGain()
    const level = velocity * (direction === 'down' ? 0.09 : 0.06)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(level, start + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0004, start + 0.32)
    osc.connect(filter).connect(gain).connect(out)
    osc.start(start)
    osc.stop(start + 0.36)
    disconnectAfter([osc, filter, gain], osc)
  })
}

/** Bass note on the guitar's low strings. */
export function bass(
  ctx: AudioContext,
  out: AudioNode,
  midi: number,
  time: number,
  velocity = 0.5
): void {
  const osc = ctx.createOscillator()
  osc.type = 'triangle'
  osc.frequency.value = midiToFrequency(midi)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, time)
  gain.gain.linearRampToValueAtTime(velocity * 0.32, time + 0.006)
  gain.gain.exponentialRampToValueAtTime(0.0005, time + 0.55)
  osc.connect(gain).connect(out)
  osc.start(time)
  osc.stop(time + 0.6)
  disconnectAfter([osc, gain], osc)
}

/** Bass drum hit on the skin: a pitch-dropping thump with a soft slap. */
export function drumHead(
  ctx: AudioContext,
  out: AudioNode,
  noise: AudioBuffer,
  time: number,
  velocity = 0.7
): void {
  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(115, time)
  osc.frequency.exponentialRampToValueAtTime(46, time + 0.14)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, time)
  gain.gain.linearRampToValueAtTime(velocity * 0.85, time + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.42)
  osc.connect(gain).connect(out)
  osc.start(time)
  osc.stop(time + 0.45)

  const slap = ctx.createBufferSource()
  slap.buffer = noise
  const slapFilter = ctx.createBiquadFilter()
  slapFilter.type = 'lowpass'
  slapFilter.frequency.value = 900
  const slapGain = ctx.createGain()
  slapGain.gain.setValueAtTime(velocity * 0.25, time)
  slapGain.gain.exponentialRampToValueAtTime(0.0005, time + 0.06)
  slap.connect(slapFilter).connect(slapGain).connect(out)
  slap.start(time, Math.random() * 0.8)
  slap.stop(time + 0.07)

  disconnectAfter([osc, gain], osc)
  disconnectAfter([slap, slapFilter, slapGain], slap)
}

/** Bass drum rim hit: the stick on the wooden rim. */
export function drumRim(
  ctx: AudioContext,
  out: AudioNode,
  noise: AudioBuffer,
  time: number,
  velocity = 0.5
): void {
  const click = ctx.createBufferSource()
  click.buffer = noise
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 2300
  filter.Q.value = 3
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(velocity * 0.5, time)
  gain.gain.exponentialRampToValueAtTime(0.0005, time + 0.045)
  click.connect(filter).connect(gain).connect(out)
  click.start(time, Math.random() * 0.8)
  click.stop(time + 0.05)

  const wood = ctx.createOscillator()
  wood.type = 'square'
  wood.frequency.value = 820
  const woodGain = ctx.createGain()
  woodGain.gain.setValueAtTime(velocity * 0.05, time)
  woodGain.gain.exponentialRampToValueAtTime(0.0004, time + 0.03)
  wood.connect(woodGain).connect(out)
  wood.start(time)
  wood.stop(time + 0.035)

  disconnectAfter([click, filter, gain], click)
  disconnectAfter([wood, woodGain], wood)
}
