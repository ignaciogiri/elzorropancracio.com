'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { audio } from '@/features/audio/audio-engine'
import type { DialogueLine } from '@/features/game/game-dialogue'
import { readingTimeMs } from '@/features/game/hooks/use-dialogue'

/**
 * Plays a list of lines like an adventure game: each line is spoken (or held
 * for its reading time), then the next starts. `advance()` cuts the current
 * line and moves on, the way a click does in the genre. A new `key` restarts.
 * `startDone` begins at the end (e.g. coming back from the map picker).
 */
export function useSceneDialogue(lines: DialogueLine[], key: string, startDone = false) {
  const [index, setIndex] = useState(startDone ? Math.max(0, lines.length - 1) : 0)
  const [done, setDone] = useState(startDone || lines.length === 0)
  const linesRef = useRef(lines)
  linesRef.current = lines
  const generation = useRef(0)
  const firstKey = useRef(key)
  // When the current line started being heard, and for how long it lasts
  // (null: no voice, read at reading speed). Null until it starts.
  const [timing, setTiming] = useState<{ seconds: number | null } | null>(null)

  // Restart on a new conversation (not on mount: state already starts right).
  useEffect(() => {
    if (firstKey.current === key) return
    firstKey.current = key
    generation.current++
    setIndex(0)
    setDone(linesRef.current.length === 0)
  }, [key])

  // Speak the current line, then move on by itself.
  useEffect(() => {
    if (done) return
    const line = linesRef.current[index]
    if (!line) return
    const mine = ++generation.current
    const started = performance.now()
    let timer: ReturnType<typeof setTimeout> | null = null
    setTiming(null)
    // Don't leave the subtitle waiting on a slow clip.
    const fallback = setTimeout(() => {
      if (generation.current === mine) setTiming((t) => t ?? { seconds: null })
    }, 2500)

    void audio.speak(line, (seconds) => {
      if (generation.current !== mine) return
      clearTimeout(fallback)
      setTiming({ seconds })
    }).then(() => {
      if (generation.current !== mine) return
      const left = Math.min(4000, readingTimeMs(line.text) - (performance.now() - started))
      timer = setTimeout(() => {
        if (generation.current !== mine) return
        if (index >= linesRef.current.length - 1) setDone(true)
        else setIndex(index + 1)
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
    setIndex((i) => {
      if (i >= linesRef.current.length - 1) {
        setDone(true)
        return i
      }
      return i + 1
    })
  }, [])

  // Done lines (or ones reached by skipping) are simply shown.
  return { index, line: lines[index] ?? null, done, advance, timing: done ? { seconds: null } : timing }
}
