'use client'

import { cn } from 'cn'
import { useEffect, useRef } from 'react'

import { audio } from '@/features/audio/audio-engine'
import type { Speaker } from '@/features/game/game-dialogue'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { mediaUrl } from '@/lib/media'

import './scene.css'

/** Painted character art (gouache storybook style), cut out on transparency. */
export const CHARACTER_ART = {
  boy: mediaUrl('characters/boy-2.webp'),
  girl: mediaUrl('characters/girl-3.webp'),
  fox: mediaUrl('characters/fox-2.webp'),
  ranger: mediaUrl('characters/ranger-3.webp'),
} as const

/** Painted head portraits, same style and characters. */
export const CHARACTER_FACE = {
  boy: mediaUrl('characters/boy-head.webp'),
  girl: mediaUrl('characters/girl-head-2.webp'),
} as const

export type CharacterId = keyof typeof CHARACTER_ART

/**
 * A painted character standing in the scene. While its voice plays it
 * leans in and bobs with the loudness of the words; at rest it breathes.
 */
export function SceneCharacter({
  who,
  speaker,
  hop = false,
  flip = false,
  className,
}: {
  who: CharacterId
  speaker: Speaker
  hop?: boolean
  flip?: boolean
  className?: string
}) {
  const body = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const node = body.current
    if (!node || reduced) return
    let raf = 0
    let smooth = 0
    let lean = 0
    const tick = (now: number) => {
      const speaking = audio.currentSpeaker() === speaker
      const level = speaking ? audio.getVoiceLevel() : 0
      // Fast attack, slower release: syllables read as little nods.
      smooth += (level - smooth) * (level > smooth ? 0.45 : 0.18)
      lean += ((speaking ? 1 : 0) - lean) * 0.06
      const t = now / 1000
      const breathe = Math.sin(t * 1.9) * 0.006
      const squash = smooth * 0.045
      const rise = smooth * 1.6
      const tilt = lean * 1.4 + Math.sin(t * 7.3) * smooth * 1.2
      node.style.transform = `translateY(${-rise}%) rotate(${flip ? -tilt : tilt}deg) scale(${1 - squash * 0.35}, ${1 + breathe + squash})`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      node.style.transform = ''
    }
  }, [speaker, flip, reduced])

  return (
    <div className={cn('relative', className)}>
      {/* Soft contact shadow under the feet. */}
      <div className="absolute bottom-[0.5%] left-1/2 h-[4%] w-[58%] -translate-x-1/2 rounded-[50%] bg-black/45 blur-[6px]" />
      <div className={cn('relative size-full', hop && 'scene-hop')}>
        <div ref={body} className="size-full origin-bottom will-change-transform">
          {/* biome-ignore lint/performance/noImgElement: transparent art sized by its box */}
          <img
            src={CHARACTER_ART[who]}
            alt=""
            draggable={false}
            className="size-full object-contain object-bottom drop-shadow-[0_10px_18px_rgba(0,0,0,0.35)]"
            style={flip ? { transform: 'scaleX(-1)' } : undefined}
          />
        </div>
      </div>
    </div>
  )
}
