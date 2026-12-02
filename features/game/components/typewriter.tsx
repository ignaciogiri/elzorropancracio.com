'use client'

import { useEffect, useState } from 'react'

import { audio } from '@/features/audio/audio-engine'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'

/** Reveals text letter by letter with a soft blip; the full text stays in the DOM for screen readers. */
export function Typewriter({
  text,
  instant = false,
  charsPerSecond = 40,
  paused = false,
}: {
  text: string
  instant?: boolean
  charsPerSecond?: number
  /** Hold at nothing shown (e.g. until the line's voice starts). */
  paused?: boolean
}) {
  const reduced = usePrefersReducedMotion()
  const [shown, setShown] = useState(0)
  const immediate = instant || reduced

  useEffect(() => {
    setShown(0)
    if (immediate || paused) return
    const started = performance.now()
    let raf = 0
    let lastBlip = 0
    const tick = (now: number) => {
      const count = Math.min(
        text.length,
        Math.floor(((now - started) / 1000) * charsPerSecond)
      )
      setShown(count)
      if (count - lastBlip >= 3) {
        lastBlip = count
        audio.playSfx('type')
      }
      if (count < text.length) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, immediate, charsPerSecond, paused])

  const visible = immediate ? text.length : shown

  return (
    <span className="relative">
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.slice(0, visible)}
        <span className="opacity-0">{text.slice(visible)}</span>
      </span>
    </span>
  )
}
