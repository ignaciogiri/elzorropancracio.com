import { copy } from '@/lib/copy/es-ar'

import { getScoreboard } from '../score-queries'
import { Scoreboard } from './scoreboard'

/** The board on the landing page, from the cached query (refreshed by every new score). */
export async function ScoreboardSection() {
  const board = await getScoreboard()
  return (
    <section id="scoreboard" className="mx-auto grid w-full max-w-3xl gap-6 px-6 py-16">
      <header className="grid gap-2 text-center">
        <h2 className="type-heading text-4xl text-balance sm:text-5xl">{copy.scoreboard.title}</h2>
        <p className="text-pretty text-muted-foreground">{copy.scoreboard.lede}</p>
      </header>
      <div className="paper rounded-3xl p-4 sm:p-6">
        <Scoreboard board={board} />
      </div>
    </section>
  )
}
