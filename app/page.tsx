import { Suspense } from 'react'

import { getClueAsks, getClueBook } from '@/features/clue/clue-queries'
import { getDialogueBook } from '@/features/dialogue/dialogue-queries'
import { getMusicLibrary } from '@/features/music/music-queries'
import { GameRoot } from '@/features/game/components/game-root'
import { Hero } from '@/features/game/components/hero'
import { LandingShell } from '@/features/game/components/landing-shell'
import { LandingSections } from '@/features/game/components/landing-sections'
import { ScoreboardSection } from '@/features/score/components/scoreboard-section'

export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <GameRoot
          clues={getClueBook()}
          clueAsks={getClueAsks()}
          dialogue={getDialogueBook()}
          music={getMusicLibrary()}
        />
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
