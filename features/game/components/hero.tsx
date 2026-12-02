'use client'

import { useRef } from 'react'

import { HangingText } from '@/components/typography/hanging-text'
import { copy } from '@/lib/copy/es-ar'
import { gsap, SplitText, useGSAP } from '@/lib/gsap'

import { FoxPeek } from './fox-peek'
import { StartForm } from './start-form'

/** Landing hero over the slowly orbiting 3D board. */
export function Hero() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const split = SplitText.create('[data-hero-title]', { type: 'chars,words' })
        gsap
          .timeline({ defaults: { ease: 'back.out(2)' } })
          .from('[data-hero-kicker]', { y: 16, opacity: 0, duration: 0.5 })
          .from(
            split.chars,
            { yPercent: 120, rotate: () => gsap.utils.random(-25, 25), opacity: 0, stagger: 0.025, duration: 0.6 },
            '<0.1'
          )
          .from('[data-hero-lede]', { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out' }, '-=0.3')
          .from('[data-hero-form]', { y: 40, opacity: 0, rotate: -2, duration: 0.8 }, '-=0.4')
        return () => split.revert()
      })
    },
    { scope: root }
  )

  return (
    <section
      ref={root}
      className="relative flex min-h-svh items-center overflow-clip px-5 pt-16 pb-10 sm:px-10 lg:px-16"
    >
      {/* Soft scrim so the copy reads over the sea without boxing it in. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-full bg-linear-to-r from-[oklch(0.28_0.05_245/0.55)] via-[oklch(0.28_0.05_245/0.22)] to-transparent sm:w-3/4 lg:w-[55%]"
      />
      {/* The star of the show, sneaking in from the edge. */}
      <FoxPeek />
      <div className="relative grid w-full max-w-xl gap-6">
        <p data-hero-kicker className="type-meta w-fit text-white/85">
          {copy.hero.kicker}
        </p>
        <h1
          data-hero-title
          className="type-title text-[clamp(48px,6.4vw,92px)] text-white [text-shadow:0_2px_24px_rgb(20_32_48/0.35)] sm:text-6xl lg:text-7xl"
        >
          <HangingText>{copy.hero.title}</HangingText>
        </h1>
        <p data-hero-lede className="max-w-md text-xl leading-relaxed text-pretty text-white/90 [text-shadow:0_1px_12px_rgb(20_32_48/0.4)]">
          {copy.hero.lede}
        </p>
        <div data-hero-form>
          <StartForm />
        </div>
      </div>
    </section>
  )
}
