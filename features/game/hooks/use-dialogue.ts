'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { audio } from '@/features/audio/audio-engine'

import type { DialogueLine } from '../game-dialogue'

/** Minimum time a line stays up, so kids can read it even with voices off. */
export function readingTimeMs(text: string): number {
  return 1100 + text.length * 38
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal.aborted) return resolve()
    const id = setTimeout(resolve, ms)
    signal.addEventListener('abort', () => {
      clearTimeout(id)
      resolve()
    })
  })
}

/**
 * Plays a stop's lines one after the other: each is spoken (or shown for its
 * reading time) before the next starts. `key` identifies the stop; a new key
 * restarts, unmounting stops the voice.
 */
export function useDialogue(lines: DialogueLine[], key: string) {
  const [index, setIndex] = useState(0)
  const [done, setDone] = useState(lines.length === 0)
  const [run, setRun] = useState(0)
  const linesRef = useRef(lines)
  linesRef.current = lines
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    controllerRef.current = controller
    const all = linesRef.current
    setIndex(0)
    setDone(all.length === 0)

    void (async () => {
      for (let i = 0; i < all.length; i++) {
        const line = all[i]
        if (!line || controller.signal.aborted) return
        setIndex(i)
        const started = performance.now()
        await Promise.race([
          audio.speak(line),
          wait(30_000, controller.signal),
        ])
        if (controller.signal.aborted) return
        const left = readingTimeMs(line.text) - (performance.now() - started)
        if (left > 0) await wait(Math.min(left, 4000), controller.signal)
        if (controller.signal.aborted) return
        await wait(250, controller.signal)
      }
      if (!controller.signal.aborted) setDone(true)
    })()

    return () => {
      controller.abort()
      audio.stopSpeaking()
    }
  }, [key, run])

  const skip = useCallback(() => {
    controllerRef.current?.abort()
    audio.stopSpeaking()
    setIndex(Math.max(0, linesRef.current.length - 1))
    setDone(true)
  }, [])

  const replay = useCallback(() => setRun((n) => n + 1), [])

  return { index, line: lines[index] ?? null, done, skip, replay }
}
