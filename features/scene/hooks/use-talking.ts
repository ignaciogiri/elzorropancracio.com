'use client'

import { type RefObject, useEffect, useRef, useState } from 'react'

import { audio } from '@/features/audio/audio-engine'
import { nextMouth } from '@/features/characters/character-art'
import type { Eyes, Mouth } from '@/features/characters/ink'
import type { Speaker } from '@/features/game/game-dialogue'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'

/**
 * Lip-sync for a drawn character: the mouth frame follows the live voice
 * level while `speaker` is talking, and the eyes blink every 2–5 s (never
 * mid-word). `level` is a ref for per-frame transforms without re-renders.
 */
export function useTalking(speaker: Speaker): {
  mouth: Mouth
  eyes: Eyes
  level: RefObject<number>
} {
  const [mouth, setMouth] = useState<Mouth>('closed')
  const [eyes, setEyes] = useState<Eyes>('open')
  const level = useRef(0)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    let raf = 0
    let current: Mouth = 'closed'
    let nextBlink = performance.now() + 2000 + Math.random() * 3000
    let blinkingUntil = 0

    const tick = (now: number) => {
      const speaking = audio.currentSpeaker() === speaker
      const value = speaking ? audio.getVoiceLevel() : 0
      level.current = value
      const mouthNext = nextMouth(current, value)
      if (mouthNext !== current) {
        current = mouthNext
        setMouth(mouthNext)
      }
      if (!reduced) {
        if (blinkingUntil && now > blinkingUntil) {
          blinkingUntil = 0
          setEyes('open')
          nextBlink = now + 2000 + Math.random() * 3000
        } else if (!blinkingUntil && now > nextBlink && value < 0.05) {
          blinkingUntil = now + 130
          setEyes('closed')
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [speaker, reduced])

  return { mouth, eyes, level }
}
