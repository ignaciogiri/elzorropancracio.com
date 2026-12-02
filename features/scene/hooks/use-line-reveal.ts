'use client'

import { useEffect, useState } from 'react'

const READING_CHARS_PER_SECOND = 34

/**
 * Keeps a subtitle in step with its voice: nothing shows until the line is
 * heard, then it types at a pace that finishes just before the voice does
 * (or at reading speed when there's no voice). `revealed` flips when it's all
 * out; a click can force it early.
 */
export function useLineReveal(text: string, timing: { seconds: number | null } | null, lineKey: string | number) {
  const [revealed, setRevealed] = useState(false)
  const typeSeconds = timing?.seconds
    ? Math.max(0.6, timing.seconds * 0.9)
    : Math.max(0.6, text.length / READING_CHARS_PER_SECOND)
  const charsPerSecond = text.length / typeSeconds

  useEffect(() => {
    setRevealed(false)
    if (!text || !timing) return
    const id = setTimeout(() => setRevealed(true), typeSeconds * 1000 + 100)
    return () => clearTimeout(id)
  }, [text, timing, typeSeconds, lineKey])

  return { revealed, setRevealed, charsPerSecond, waiting: !timing && !revealed }
}
