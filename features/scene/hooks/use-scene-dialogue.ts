'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { audio } from '@/features/audio/audio-engine'
import type { DialogueLine } from '@/features/game/game-dialogue'
import { readingTimeMs } from '@/features/game/hooks/use-dialogue'

/** Finished conversations show their lines in full (one stable object). */
const DONE_TIMING = { seconds: null }

/**
 * Plays a list of lines like an adventure game: each line is spoken (or held
 * for its reading time), then the next starts. `advance()` cuts the current
 * line and moves on, the way a click does in the genre. A new `key` restarts.
 * `startDone` begins at the end (e.g. coming back from the map picker).
 */
export function useSceneDialogue(lines: DialogueLine[], key: string, startDone = false) {
  // Where we are, for one conversation (`key`). A new key starts at its first
  // line on its very first render: resetting in an effect would show (and
  // even start speaking) the old position in the new conversation for a frame.
  const [pos, setPos] = useState({
    key,
    index: startDone ? Math.max(0, lines.length - 1) : 0,
    done: startDone || lines.length === 0,
  })
  const fresh = pos.key !== key
  const index = fresh ? 0 : pos.index
  const done = fresh ? lines.length === 0 : pos.done
  if (fresh) setPos({ key, index, done })
  const linesRef = useRef(lines)
  linesRef.current = lines
  const generation = useRef(0)
  // When the current line started being heard, and for how long it lasts
  // (null: no voice, read at reading speed). Null until it starts.
  // Keyed by line, so a new line never shows the previous line's timing on
  // its first frame (that would start it typing at the old pace).
  const [timingOf, setTimingOf] = useState<{ key: string; index: number; seconds: number | null } | null>(null)
  const current = timingOf && timingOf.key === key && timingOf.index === index ? timingOf : null
  const timing = useMemo(() => (current ? { seconds: current.seconds } : null), [current])
  // Bumped when a voice turns up after its subtitle already started on its
  // own: the subtitle starts over, in step with the voice.
  const [take, setTake] = useState(0)

  // Load the whole conversation's voices up front: every line after the
  // first then starts the instant it's due.
  useEffect(() => {
    audio.prefetchVoices(linesRef.current)
  }, [key, lines.length])

  // Speak the current line, then move on by itself.
  useEffect(() => {
    if (done) return
    const line = linesRef.current[index]
    if (!line) return
    const mine = ++generation.current
    const started = performance.now()
    let timer: ReturnType<typeof setTimeout> | null = null
    const setTiming = (seconds: number | null, onlyIfUnset = false) =>
      setTimingOf((t) => (onlyIfUnset && t?.key === key && t.index === index ? t : { key, index, seconds }))
    // Don't leave the subtitle waiting on a slow clip.
    let fellBack = false
    const fallback = setTimeout(() => {
      if (generation.current !== mine) return
      fellBack = true
      setTiming(null, true)
    }, 3000)

    void audio.speak(line, (seconds) => {
      if (generation.current !== mine) return
      clearTimeout(fallback)
      // The voice came late: type the subtitle again, from the start, with it.
      if (fellBack && seconds) setTake((n) => n + 1)
      setTiming(seconds)
    }).then(() => {
      if (generation.current !== mine) return
      const left = Math.min(4000, readingTimeMs(line.text) - (performance.now() - started))
      timer = setTimeout(() => {
        if (generation.current !== mine) return
        setPos((p) =>
          p.key !== key ? p : index >= linesRef.current.length - 1 ? { ...p, done: true } : { ...p, index: index + 1 }
        )
      }, Math.max(350, left))
    })

    return () => {
      if (timer) clearTimeout(timer)
      clearTimeout(fallback)
      audio.stopSpeaking()
    }
  }, [index, done, key])

  const advance = useCallback(() => {
    generation.current++
    audio.stopSpeaking()
    setPos((p) => (p.index >= linesRef.current.length - 1 ? { ...p, done: true } : { ...p, index: p.index + 1 }))
  }, [])

  // Done lines (or ones reached by skipping) are simply shown.
  return { index, line: lines[index] ?? null, done, advance, take, timing: done ? DONE_TIMING : timing }
}
