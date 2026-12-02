'use client'

import { useCallback, useEffect, useState } from 'react'

const READING_CHARS_PER_SECOND = 34

/**
 * Keeps a subtitle in step with its voice: nothing shows until the line is
 * heard, then it types at a pace that finishes just before the voice does
 * (or at reading speed when there's no voice). `revealed` flips when it's all
 * out; a click can force it early.
 */
export function useLineReveal(text: string, timing: { seconds: number | null } | null, lineKey: string | number) {
  // "Fully shown" belongs to one line: a new line starts hidden on its very
  // first frame (resetting it in an effect would flash the whole new line
  // for a frame before it types).
  const [revealedKey, setRevealedKey] = useState<string | number | null>(null)
  const revealed = revealedKey === lineKey
  const setRevealed = useCallback((value: boolean) => setRevealedKey(value ? lineKey : null), [lineKey])
  const typeSeconds = timing?.seconds
    ? Math.max(0.6, timing.seconds * 0.9)
    : Math.max(0.6, text.length / READING_CHARS_PER_SECOND)
  const charsPerSecond = text.length / typeSeconds

  useEffect(() => {
    if (!text || !timing) return
    const id = setTimeout(() => setRevealedKey(lineKey), typeSeconds * 1000 + 100)
    return () => clearTimeout(id)
  }, [text, timing, typeSeconds, lineKey])

  return { revealed, setRevealed, charsPerSecond, waiting: !timing && !revealed }
}
