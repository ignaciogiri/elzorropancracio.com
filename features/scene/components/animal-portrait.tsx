'use client'

import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'

import { useTalking } from '../hooks/use-talking'
import { paintedImage } from '../scene-painter'

const INK = '#24110a'

/**
 * The animal as a painted portrait in a hand-inked frame with a name ribbon,
 * bobbing with its voice while it talks.
 */
export function AnimalPortrait({ photo, name }: { photo: string; name: string }) {
  const [painted, setPainted] = useState<string | null>(null)
  const { level } = useTalking('animal')
  const card = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    let alive = true
    void paintedImage(photo, { width: 960, height: 720, radius: 4, vignette: false }).then(
      (url) => alive && setPainted(url)
    )
    return () => {
      alive = false
    }
  }, [photo])

  // Talk bob + idle sway, written straight to the transform.
  useEffect(() => {
    let raf = 0
    let smooth = 0
    const tick = (now: number) => {
      smooth += (level.current - smooth) * 0.25
      const t = now / 1000
      const sway = reduced ? 0 : Math.sin(t * 0.9) * 0.8
      const lift = smooth * 14
      const squash = 1 + smooth * 0.035
      if (card.current) {
        card.current.style.transform = `translateY(${-lift}px) rotate(${2.5 + sway + smooth * -2}deg) scale(${squash}, ${2 - squash})`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [level, reduced])

  return (
    <div ref={card} className="relative aspect-[4/3] w-full origin-bottom">
      {/* Soft contact shadow on the ground. */}
      <div className="absolute -bottom-[9%] left-[8%] h-[10%] w-[84%] rounded-[50%] bg-black/35 blur-md" />
      <div className="absolute inset-0 overflow-hidden rounded-[22px] bg-[#f3e3c3] p-[3.2%] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55)]">
        <div className="relative size-full overflow-hidden rounded-[14px] bg-[#2a1710]">
          <img src={painted ?? photo} alt="" className="size-full object-cover" crossOrigin="anonymous" />
        </div>
      </div>
      {/* Hand-inked frame: a slightly wobbly double line. */}
      <svg className="pointer-events-none absolute -inset-[2%] size-[104%]" viewBox="0 0 416 312" aria-hidden>
        <path
          d="M 26 10 C 140 4, 280 7, 392 11 C 404 12, 408 20, 407 32 C 410 120, 405 200, 407 280 C 407 292, 398 302, 386 301 C 270 306, 150 303, 30 302 C 17 302, 9 294, 10 282 C 7 200, 11 110, 9 30 C 9 18, 15 10, 26 10 Z"
          fill="none"
          stroke={INK}
          strokeWidth="7"
          strokeLinejoin="round"
        />
        <path
          d="M 34 22 C 150 18, 270 20, 382 23 C 392 23, 396 30, 395 40 C 396 120, 393 200, 395 272 C 395 282, 388 289, 378 289 C 270 292, 150 290, 38 290 C 28 290, 22 284, 22 274 C 20 200, 23 110, 21 40 C 21 29, 26 22, 34 22 Z"
          fill="none"
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
          opacity="0.75"
        />
      </svg>
      {/* Name ribbon. */}
      <div className="absolute -bottom-[7%] left-1/2 -translate-x-1/2">
        <svg viewBox="0 0 300 70" className="h-[clamp(44px,6vh,64px)] w-auto drop-shadow-[0_4px_0_rgba(36,17,10,0.9)]" aria-hidden>
          <path d="M 10 22 L 52 14 L 52 58 L 10 66 L 26 42 Z" fill="#b5562a" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M 290 22 L 248 14 L 248 58 L 290 66 L 274 42 Z" fill="#b5562a" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M 40 8 C 110 2, 190 2, 260 8 L 260 54 C 190 48, 110 48, 40 54 Z" fill="#e8743b" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M 44 46 C 110 41, 190 41, 256 46 L 256 52 C 190 47, 110 47, 44 52 Z" fill="#b5562a" />
        </svg>
        <span className="absolute inset-x-0 top-[12%] text-center font-heading uppercase text-[clamp(16px,2.2vh,24px)] whitespace-nowrap text-[#fff3d6] [text-shadow:2px_2px_0_#24110a]">
          {name}
        </span>
      </div>
    </div>
  )
}
