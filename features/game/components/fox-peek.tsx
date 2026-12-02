'use client'

import { useRef } from 'react'

import { audio } from '@/features/audio/audio-engine'
import { CHARACTER_ART } from '@/features/scene/components/scene-character'
import { copy } from '@/lib/copy/es-ar'
import { gsap, useGSAP } from '@/lib/gsap'

/*
 * Pancracio as a cut-paper puppet. One painting, three pieces cut with
 * shared seams (percentages of the image box): the waving forearm pivots at
 * the elbow, the tail at the hip, and the body carries everything else.
 * Seam points are listed once so the pieces always meet edge to edge.
 */
const ARM = [
  [0, 17],
  [16, 17],
  [16, 32],
  [19, 38],
  [17, 44],
  [8, 44],
  [5, 38],
  [0, 30],
] as const
const TAIL = [
  [57, 55],
  [100, 55],
  [100, 90],
  [57, 90],
  [55, 72],
] as const
const BODY = [
  [16, 0],
  [100, 0],
  [100, 55],
  [57, 55],
  [55, 72],
  [57, 90],
  [100, 90],
  [100, 100],
  [0, 100],
  [0, 30],
  [5, 38],
  [8, 44],
  [17, 44],
  [19, 38],
  [16, 32],
] as const

const ELBOW = '12% 42%'
const HIP = '55% 72%'

function polygon(points: readonly (readonly [number, number])[]): string {
  return `polygon(${points.map(([x, y]) => `${x}% ${y}%`).join(', ')})`
}

/**
 * Pancracio on the landing page, always in view: he leans in from past the
 * right edge (his back and tail stay off-screen), then waves, swishes his
 * tail and breathes. Point at him
 * and he hops and waves faster.
 */
export function FoxPeek() {
  const root = useRef<HTMLDivElement>(null)
  const puppet = useRef<HTMLDivElement>(null)
  const arm = useRef<HTMLImageElement>(null)
  const tail = useRef<HTMLImageElement>(null)
  const bubble = useRef<HTMLParagraphElement>(null)
  const wave = useRef<gsap.core.Timeline | null>(null)

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Enter once from the edge.
        // Explicit start and end values: a from() re-run by StrictMode would
        // read its own start as the end and leave him stuck off-screen.
        gsap.fromTo(
          puppet.current,
          { xPercent: 105, rotate: 4 },
          { xPercent: 0, rotate: -9, duration: 1.2, delay: 1.2, ease: 'back.out(1.3)' }
        )
        gsap.fromTo(
          bubble.current,
          { opacity: 0, scale: 0.6 },
          { opacity: 1, scale: 1, duration: 0.4, delay: 2, ease: 'back.out(2.4)' }
        )

        // Wave: three swings from the elbow, then a breath.
        wave.current = gsap
          .timeline({ repeat: -1, repeatDelay: 1.4, delay: 2 })
          .to(arm.current, { rotate: 12, duration: 0.24, ease: 'sine.inOut' })
          .to(arm.current, { rotate: -9, duration: 0.3, ease: 'sine.inOut', repeat: 4, yoyo: true })
          .to(arm.current, { rotate: 0, duration: 0.3, ease: 'sine.out' })

        // Tail swish and breathing, out of phase with the wave.
        gsap.to(tail.current, { rotate: 5, duration: 1.7, ease: 'sine.inOut', repeat: -1, yoyo: true })
        gsap.fromTo(
          puppet.current,
          { scaleY: 1, rotate: -9 },
          { scaleY: 1.012, rotate: -7, duration: 2.3, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 2.4 }
        )
      })
    },
    { scope: root }
  )

  // Point at him: a happy hop and a quicker wave.
  const excite = contextSafe(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    audio.playSfx('hover')
    gsap
      .timeline()
      .to(puppet.current, { y: -26, duration: 0.18, ease: 'power2.out' })
      .to(puppet.current, { y: 0, duration: 0.42, ease: 'bounce.out' })
    wave.current?.timeScale(2.2)
    gsap.delayedCall(1.6, () => wave.current?.timeScale(1))
  })

  const layer = 'absolute inset-0 size-full select-none'

  return (
    <div
      ref={root}
      className="pointer-events-none absolute top-[max(4vh,24px)] right-[-22%] hidden h-[min(128vh,1280px)] aspect-[909/1376] md:block lg:right-[-17%]"
    >
      {/* Speech, like the game's subtitles. */}
      <p
        ref={bubble}
        className="type-heading absolute top-[10%] right-[90%] z-10 origin-bottom-right rounded-2xl rounded-br-sm bg-[#f1e6c8] px-5 py-2.5 text-2xl whitespace-nowrap text-[#1c1809] shadow-[0_12px_30px_-10px_rgb(0_0_0/0.6)]"
      >
        {copy.hero.foxTaunt}
      </p>

      <div
        ref={puppet}
        role="img"
        aria-label={copy.hero.foxLabel}
        onPointerEnter={excite}
        className="pointer-events-auto relative size-full origin-bottom-right drop-shadow-[0_24px_34px_rgb(0_0_0/0.45)]"
      >
        {/* Three pieces of one painting (plain <img>: transparent art, clipped and rotated). */}
        <img
          ref={tail}
          src={CHARACTER_ART.fox}
          alt=""
          draggable={false}
          className={layer}
          style={{ clipPath: polygon(TAIL), transformOrigin: HIP }}
        />
        <img src={CHARACTER_ART.fox} alt="" draggable={false} className={layer} style={{ clipPath: polygon(BODY) }} />
        <img
          ref={arm}
          src={CHARACTER_ART.fox}
          alt=""
          draggable={false}
          className={layer}
          style={{ clipPath: polygon(ARM), transformOrigin: ELBOW }}
        />
      </div>
    </div>
  )
}
