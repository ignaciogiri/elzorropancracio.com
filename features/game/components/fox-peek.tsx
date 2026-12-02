'use client'

import { useRef } from 'react'

import { audio } from '@/features/audio/audio-engine'
import { copy } from '@/lib/copy/es-ar'
import { mediaUrl } from '@/lib/media'
import { gsap, useGSAP } from '@/lib/gsap'

/*
 * Pancracio is one painting (909 × 1376 px) animated like a hand-drawn
 * cartoon: small painted frames, generated from this same painting, swap in
 * over the parts that move. Nothing is rotated or stretched.
 *
 * The painting is cut in three pieces (percentages of the image box). The
 * forearm is one piece that rotates at the elbow, so the paw keeps the same
 * drawing as it waves; its cut ends in a soft round cap on the joint, which
 * turns onto itself, so no edge or gap shows. The tail is shown either as
 * the original piece (rest pose) or as one of its painted pose frames; the
 * body piece carries everything else. Frames are hidden by default, so
 * reduced motion and the pre-hydration render show the plain painting.
 */
/** The waving fox: his arm, tail and eye pieces are cut to match this drawing (the scenes use another pose). */
const FOX_ART = mediaUrl('characters/fox.webp')

/** The forearm above the elbow (painting px), plus the round joint cap it turns on. */
const FOREARM = { left: 0, top: 234, right: 150, bottom: 520 }
const ELBOW = { x: 122, y: 540, r: 50 }
const TAIL = [
  [57, 55],
  [100, 55],
  [100, 90],
  [57, 90],
  [55, 72],
] as const
const BODY = [
  [16.5, 0],
  [100, 0],
  [100, 55],
  [57, 55],
  [55, 72],
  [57, 90],
  [100, 90],
  [100, 100],
  [0, 100],
  [0, 37.8],
  [16.5, 37.8],
] as const

const PAINTING = { width: 909, height: 1376 }

/** CSS mask for the forearm piece: the forearm box plus a feathered joint cap. */
const FOREARM_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${PAINTING.width} ${PAINTING.height}' preserveAspectRatio='none'>` +
    `<filter id='f'><feGaussianBlur stdDeviation='4'/></filter>` +
    `<rect x='${FOREARM.left}' y='${FOREARM.top}' width='${FOREARM.right - FOREARM.left}' height='${FOREARM.bottom - FOREARM.top}' fill='white'/>` +
    `<circle cx='${ELBOW.x}' cy='${ELBOW.y}' r='${ELBOW.r}' fill='white' filter='url(#f)'/>` +
    `</svg>`
)}")`
const ELBOW_ORIGIN = `${(ELBOW.x / PAINTING.width) * 100}% ${(ELBOW.y / PAINTING.height) * 100}%`

interface Box {
  left: number
  top: number
  width: number
  height: number
}

/** Each frame's box in painting pixels. Tail frames fully cover the tail piece. */
const FRAMES = {
  tail: {
    box: { left: 470, top: 742, width: 439, height: 478 },
    poses: { up: mediaUrl('characters/fox-tail-up.webp'), down: mediaUrl('characters/fox-tail-down.webp') },
  },
  eyes: {
    box: { left: 245, top: 205, width: 200, height: 115 },
    poses: { look: mediaUrl('characters/fox-eyes-look.webp'), closed: mediaUrl('characters/fox-eyes-closed.webp') },
  },
} as const

type Part = keyof typeof FRAMES

function boxStyle({ left, top, width, height }: Box) {
  return {
    left: `${(left / PAINTING.width) * 100}%`,
    top: `${(top / PAINTING.height) * 100}%`,
    width: `${(width / PAINTING.width) * 100}%`,
    height: `${(height / PAINTING.height) * 100}%`,
  }
}

function polygon(points: readonly (readonly [number, number])[]): string {
  return `polygon(${points.map(([x, y]) => `${x}% ${y}%`).join(', ')})`
}

/** Selector for one pose of a part; 'rest' is the original painted piece. */
const pose = (part: Part, name: string) => `[data-pose="${part}-${name}"]`

/**
 * Adds a pose change to a timeline at `at`: hides every pose of the part,
 * then shows the one asked for, so exactly one tail pose is ever visible.
 */
function setPose(tl: gsap.core.Timeline, part: 'tail', name: string, at: number) {
  return tl.set(`[data-pose^="${part}-"]`, { autoAlpha: 0 }, at).set(pose(part, name), { autoAlpha: 1 }, at)
}

/**
 * Pancracio on the landing page, always in view: he leans in from past the
 * right edge (his back and tail stay off-screen), then waves, swishes his
 * tail, breathes, blinks and now and then looks at the player. Point at him
 * and he looks at you, hops and waves faster.
 */
export function FoxPeek() {
  const root = useRef<HTMLDivElement>(null)
  const puppet = useRef<HTMLDivElement>(null)
  const speech = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLParagraphElement>(null)
  const forearm = useRef<HTMLImageElement>(null)
  const wave = useRef<gsap.core.Timeline | null>(null)

  /** One blink: the closed-eye frame for a beat. */
  const blink = (delay = 0) => {
    gsap.timeline({ delay }).set(pose('eyes', 'closed'), { autoAlpha: 1 }).set(pose('eyes', 'closed'), { autoAlpha: 0 }, 0.13)
  }

  /** Eyes on the player for a while, then back to his sideways glance. */
  const lookAtPlayer = (hold: number) => {
    gsap.killTweensOf(pose('eyes', 'look'))
    gsap.timeline().set(pose('eyes', 'look'), { autoAlpha: 1 }).set(pose('eyes', 'look'), { autoAlpha: 0 }, hold)
  }

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', (_context, safe) => {
        // Blink every 2–5.5 s, sometimes twice in a row.
        const blinkLoop = safe!(() => {
          blink()
          if (Math.random() < 0.25) blink(0.3)
          gsap.delayedCall(gsap.utils.random(2, 5.5), blinkLoop)
        })
        gsap.delayedCall(3, blinkLoop)

        // Every 6–12 s he looks at the player for a couple of seconds.
        const lookLoop = safe!(() => {
          lookAtPlayer(gsap.utils.random(1.4, 2.6))
          gsap.delayedCall(gsap.utils.random(6, 12), lookLoop)
        })
        gsap.delayedCall(5, lookLoop)

        // Enter once from the edge.
        // Explicit start and end values: a from() re-run by StrictMode would
        // read its own start as the end and leave him stuck off-screen.
        // The speech layer moves exactly like him; the bubble inside turns
        // the other way so its text stays level.
        gsap.fromTo(
          [puppet.current, speech.current],
          { xPercent: 105, rotate: 4 },
          { xPercent: 0, rotate: -9, duration: 1.2, delay: 1.2, ease: 'back.out(1.3)' }
        )
        gsap.fromTo(
          bubble.current,
          { opacity: 0, scale: 0.6, rotate: 9 },
          { opacity: 1, scale: 1, duration: 0.4, delay: 2.2, ease: 'back.out(2.4)' }
        )

        // Wave: the forearm swings from the elbow three times, then a breath.
        wave.current = gsap
          .timeline({ repeat: -1, repeatDelay: 1.4, delay: 2 })
          .to(forearm.current, { rotate: -10, duration: 0.26, ease: 'sine.inOut' })
          .to(forearm.current, { rotate: 8, duration: 0.32, ease: 'sine.inOut', repeat: 4, yoyo: true })
          .to(forearm.current, { rotate: 0, duration: 0.3, ease: 'sine.out' })

        // Tail swish, slower and out of phase with the wave.
        const swish = gsap.timeline({ repeat: -1, delay: 2.6 })
        ;['up', 'rest', 'down', 'rest'].forEach((name, i) => setPose(swish, 'tail', name, i * 0.42))
        swish.set({}, {}, 4 * 0.42)

        // Breathing.
        const breath = { duration: 2.3, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 2.4 }
        gsap.fromTo(puppet.current, { scaleY: 1, rotate: -9 }, { scaleY: 1.012, rotate: -7, ...breath })
        gsap.fromTo(speech.current, { rotate: -9 }, { rotate: -7, ...breath })
        gsap.fromTo(bubble.current, { rotate: 9 }, { rotate: 7, ...breath })
      })
    },
    { scope: root }
  )

  // Point at him: he looks at you, blinks, hops and waves faster.
  const excite = contextSafe(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    audio.playSfx('hover')
    gsap
      .timeline()
      .to([puppet.current, speech.current], { y: -26, duration: 0.18, ease: 'power2.out' })
      .to([puppet.current, speech.current], { y: 0, duration: 0.42, ease: 'bounce.out' })
    lookAtPlayer(2.2)
    blink(0.05)
    wave.current?.timeScale(2)
    gsap.delayedCall(1.6, () => wave.current?.timeScale(1))
  })

  const layer = 'absolute inset-0 size-full select-none'
  const frame = 'invisible absolute select-none'

  return (
    <div
      ref={root}
      className="pointer-events-none absolute top-[max(4vh,24px)] right-[-22%] hidden aspect-[909/1376] h-[min(108vh,1080px)] md:block min-[1400px]:right-[-17%] min-[1400px]:h-[min(128vh,1280px)]"
    >
      {/*
        Speech bubble beside his face, just above the waving paw, its tail
        pointing at his mouth. Placed in the painting's box (unrotated), so
        it stays by his face whatever pose he's in.
      */}
      <div ref={speech} className="pointer-events-none absolute inset-0 z-10 origin-bottom-right">
        <p
          ref={bubble}
          className="type-heading absolute right-[76%] bottom-[83.5%] origin-bottom-right rounded-[1.75rem] border-[2.5px] border-[#1c1809] bg-[#f6ecd2] px-5 pt-2.5 pb-2 text-xl whitespace-nowrap text-[#1c1809] drop-shadow-[0_8px_16px_rgb(0_0_0/0.3)] min-[1400px]:px-6 min-[1400px]:pt-3 min-[1400px]:pb-2.5 min-[1400px]:text-2xl"
        >
          {copy.hero.foxTaunt}
          {/*
            The tail: a curved wedge off the underside, sweeping toward his
            mouth. It overlaps the bubble's bottom border so the outline runs
            unbroken from bubble to tail; only its two sides are inked.
          */}
          <svg
            aria-hidden
            viewBox="0 0 40 30"
            className="absolute top-[calc(100%-2.5px)] right-[14%] h-[30px] w-10 overflow-visible"
          >
            <path d="M0 0 C 10 10, 24 22, 40 28 C 30 18, 26 9, 24 0 Z" fill="#f6ecd2" />
            <path
              d="M0 0 C 10 10, 24 22, 40 28 C 30 18, 26 9, 24 0"
              fill="none"
              stroke="#1c1809"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
        </p>
      </div>

      <div
        ref={puppet}
        role="img"
        aria-label={copy.hero.foxLabel}
        onPointerEnter={excite}
        className="pointer-events-auto relative size-full origin-bottom-right drop-shadow-[0_24px_34px_rgb(0_0_0/0.45)]"
      >
        {/* Plain <img>s: transparent art, clipped and swapped. */}
        <img src={FOX_ART} alt="" draggable={false} className={layer} style={{ clipPath: polygon(BODY) }} />
        <img
          data-pose="tail-rest"
          src={FOX_ART}
          alt=""
          draggable={false}
          className={layer}
          style={{ clipPath: polygon(TAIL) }}
        />
        <img
          ref={forearm}
          src={FOX_ART}
          alt=""
          draggable={false}
          className={layer}
          style={{
            maskImage: FOREARM_MASK,
            WebkitMaskImage: FOREARM_MASK,
            maskSize: '100% 100%',
            WebkitMaskSize: '100% 100%',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
            transformOrigin: ELBOW_ORIGIN,
          }}
        />
        {(Object.keys(FRAMES) as Part[]).flatMap((part) =>
          Object.entries(FRAMES[part].poses).map(([name, src]) => (
            <img
              key={`${part}-${name}`}
              data-pose={`${part}-${name}`}
              src={src}
              alt=""
              draggable={false}
              className={frame}
              style={boxStyle(FRAMES[part].box)}
            />
          ))
        )}
      </div>
    </div>
  )
}
