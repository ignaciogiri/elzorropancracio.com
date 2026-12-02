'use client'

import { ArrowCounterClockwiseIcon, HouseIcon, StarIcon } from '@phosphor-icons/react'
import Image from 'next/image'

import { Button } from '@/components/ui/button'
import { audio } from '@/features/audio/audio-engine'
import { elapsedMs, formatDuration, starsFor } from '@/features/game/game-logic'
import { useGame } from '@/features/game/game-store'
import { animalPhoto, getProvince } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

/** The win: a parchment card with the score and Pancracio's whole route. */
export function EndCard({ onLeave }: { onLeave: (fn: () => void) => void }) {
  const state = useGame()
  const stars = starsFor(state.errors)
  const ms = elapsedMs(state)
  const isBest = state.best?.errors === state.errors && state.best.ms === ms

  return (
    <section
      aria-label={copy.scene.endCard}
      onClick={(event) => event.stopPropagation()}
      className="paper relative grid w-[min(440px,92vw)] gap-4 rounded-3xl p-6"
    >
      <header className="grid gap-1 text-center">
        <h2 className="type-heading text-4xl leading-none text-primary">{copy.win.title}</h2>
        <p className="type-heading text-xl">{copy.win.subtitle}</p>
        <div className="mt-1 flex justify-center gap-1" aria-label={copy.win.stars(stars)}>
          {[1, 2, 3].map((n) => (
            <StarIcon weight="fill"
              key={n}
              aria-hidden
              strokeWidth={2.5}
              className={`size-10 ${n <= stars ? 'text-[#f6b40e]' : 'text-foreground/20'}`}
              style={{ transform: `rotate(${(n - 2) * 12}deg) translateY(${n === 2 ? -6 : 0}px)` }}
            />
          ))}
        </div>
      </header>

      <dl className="grid grid-cols-3 gap-2 text-center">
        {[
          [copy.win.errors, String(state.errors)],
          [copy.win.time, formatDuration(ms)],
          [copy.win.best, state.best ? formatDuration(state.best.ms) : '—'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-border bg-white/[0.04] px-3 py-4">
            <dt className="type-meta text-muted-foreground">{label}</dt>
            <dd className="type-heading text-2xl tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {isBest && <p className="text-center font-heading uppercase text-primary">{copy.win.newBest}</p>}

      <section>
        <h3 className="mb-2 type-meta text-muted-foreground">{copy.win.route}</h3>
        <ol className="grid grid-cols-4 gap-2">
          {state.route.map((code, i) => (
            <li key={code} className="grid justify-items-center gap-1 text-center">
              <div className="relative size-12 overflow-hidden rounded-xl border border-border bg-card">
                <Image src={animalPhoto(code)} alt="" fill sizes="48px" className="object-cover" />
                <span className="absolute top-0 left-0 rounded-br-lg bg-primary px-1 text-[10px] font-bold text-white">
                  {i + 1}
                </span>
              </div>
              <span className="text-[11px] leading-tight">{getProvince(code).name}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="lg"
          className="h-12"
          onClick={() => {
            audio.playSfx('click')
            onLeave(() => state.quit())
          }}
        >
          <HouseIcon weight="fill" data-icon="inline-start" />
          {copy.win.home}
        </Button>
        <Button
          size="lg"
          variant="cta"
            className="h-12 flex-1 text-lg"
          onClick={() => {
            audio.playSfx('click')
            const player = state.player
            if (player) onLeave(() => state.start(player))
          }}
        >
          <ArrowCounterClockwiseIcon weight="bold" data-icon="inline-start" />
          {copy.win.playAgain}
        </Button>
      </div>
    </section>
  )
}
