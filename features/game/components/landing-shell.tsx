'use client'

import { cn } from 'cn'
import type { ReactNode } from 'react'

import { useGame } from '../game-store'

/**
 * Wraps the landing page. While a game is on, the landing is hidden and inert
 * (no focus, clicks or screen reader), so only the 3D world and game UI show.
 */
export function LandingShell({ children }: { children: ReactNode }) {
  const playing = useGame((s) => s.phase !== 'idle')

  return (
    <main
      data-landing
      inert={playing}
      aria-hidden={playing || undefined}
      className={cn(
        'relative z-10 transition-[opacity,visibility] duration-500',
        playing && 'pointer-events-none invisible opacity-0'
      )}
    >
      {children}
    </main>
  )
}
