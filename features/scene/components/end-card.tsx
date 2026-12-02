'use client'

import { ArrowCounterClockwiseIcon, HouseIcon, RankingIcon, StarIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { audio } from '@/features/audio/audio-engine'
import { difficultyOf, elapsedMs, formatDuration, starsFor } from '@/features/game/game-logic'
import { useGame } from '@/features/game/game-store'
import { BoardTable } from '@/features/score/components/scoreboard'
import { TrailPhotos } from '@/features/score/components/trail-path'
import { useSubmitScore } from '@/features/score/hooks/use-submit-score'
import { copy } from '@/lib/copy/es-ar'

/** The win: a parchment card with the score and Pancracio's whole route. */
export function EndCard({ onLeave }: { onLeave: (fn: () => void) => void }) {
  const state = useGame()
  const stars = starsFor(state.errors)
  const ms = elapsedMs(state)
  const record = state.best[difficultyOf(state)]
  const isBest = record?.errors === state.errors && record.ms === ms
  const level = difficultyOf(state)
  const score = useSubmitScore()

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
          [copy.win.best, record ? formatDuration(record.ms) : '—'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-border bg-white/[0.04] px-3 py-4">
            <dt className="type-meta text-muted-foreground">{label}</dt>
            <dd className="type-heading text-2xl tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {isBest && <p className="text-center font-heading uppercase text-primary">{copy.win.newBest}</p>}

      <section className="grid gap-3 rounded-2xl border border-border bg-white/[0.03] px-3 pt-3 pb-3.5">
        <h3 className="text-center type-meta text-muted-foreground">{copy.win.route}</h3>
        <TrailPhotos route={state.route} trail={state.trail} />
      </section>

      {/* The public board: saved as the card appears. */}
      <div aria-live="polite" className="flex min-h-9 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-sm">
        {score.status === 'saving' && <span className="text-muted-foreground">{copy.scoreboard.saving}</span>}
        {(score.status === 'failed' || score.status === 'rejected') && (
          <span className="text-muted-foreground">{copy.scoreboard.failed}</span>
        )}
        {score.status === 'saved' && (
          <>
            <span className="font-medium">{copy.scoreboard.place(score.rank, copy.howTo.levels[level])}</span>
            <Dialog>
              <DialogTrigger
                render={
                  <Button variant="outline" size="sm" onClick={() => audio.playSfx('click')}>
                    <RankingIcon weight="fill" data-icon="inline-start" />
                    {copy.scoreboard.open}
                  </Button>
                }
              />
              <DialogContent className="gap-5 p-6 sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="font-heading text-3xl uppercase">
                    {copy.scoreboard.title} · {copy.howTo.levels[level]}
                  </DialogTitle>
                </DialogHeader>
                <BoardTable entries={score.board} highlight={score.id} />
              </DialogContent>
            </Dialog>
          </>
        )}
      </div>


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
