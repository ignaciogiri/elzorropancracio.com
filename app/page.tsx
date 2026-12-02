import { Suspense } from 'react'

import { getClueBook } from '@/features/clue/clue-queries'
import { GameRoot } from '@/features/game/components/game-root'
import { Hero } from '@/features/game/components/hero'
import { LandingShell } from '@/features/game/components/landing-shell'
import { LandingSections } from '@/features/game/components/landing-sections'
import { ScoreboardSection } from '@/features/score/components/scoreboard-section'

export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <GameRoot clues={getClueBook()} />
      </Suspense>
      <LandingShell>
        <Hero />
        <LandingSections
          scoreboard={
            <Suspense fallback={null}>
              <ScoreboardSection />
            </Suspense>
          }
        />
      </LandingShell>
    </>
  )
}
