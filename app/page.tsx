import { Suspense } from 'react'

import { getClueBook } from '@/features/clue/clue-queries'
import { GameRoot } from '@/features/game/components/game-root'
import { Hero } from '@/features/game/components/hero'
import { LandingShell } from '@/features/game/components/landing-shell'
import { LandingSections } from '@/features/game/components/landing-sections'

export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <GameRoot clues={getClueBook()} />
      </Suspense>
      <LandingShell>
        <Hero />
        <LandingSections />
      </LandingShell>
    </>
  )
}
