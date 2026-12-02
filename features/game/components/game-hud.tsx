'use client'

import { BookOpenTextIcon, SignOutIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { SoundControls } from '@/features/audio/components/sound-controls'
import { copy } from '@/lib/copy/es-ar'

import { ROUTE_LENGTH } from '../game-logic'
import { useGame } from '../game-store'
import { NotebookDialog } from './notebook-dialog'

export function GameHud() {
  const step = useGame((s) => s.step)
  const errors = useGame((s) => s.errors)
  const quit = useGame((s) => s.quit)
  const found = Math.max(0, step + 1)

  return (
    <header className="pointer-events-none fixed top-0 right-0 z-30 flex items-center gap-5 p-4 text-white sm:p-6 [text-shadow:0_1px_10px_rgb(0_0_0/0.5)]">
      {/* The trail: one dot per province, filled as the chase advances. */}
      <div className="flex items-center gap-3">
        <ol className="flex items-center gap-1.5" aria-label={copy.hud.trailLabel(found, ROUTE_LENGTH)}>
          {Array.from({ length: ROUTE_LENGTH }, (_, i) => (
            <li
              key={i}
              className={`size-2 rounded-full transition-all duration-500 ${
                i < found ? 'scale-110 bg-fox shadow-[0_0_10px_var(--fox)]' : 'bg-white/30'
              }`}
            />
          ))}
        </ol>
        <span className={`text-xs font-semibold tabular-nums ${errors ? 'text-red-300' : 'text-white/60'}`}>
          {copy.hud.errors(errors)}
        </span>
      </div>

      <div className="pointer-events-auto flex items-center text-white/80 [&_button]:bg-transparent [&_button]:hover:bg-white/10 [&_button]:hover:text-white [&_button[data-pressed]]:bg-transparent [&_button[data-pressed]]:text-white [&_button[aria-pressed=false]]:text-white/40">
        <NotebookDialog
          trigger={
            <Button variant="ghost" size="icon" aria-label={copy.hud.notebook}>
              <BookOpenTextIcon weight="duotone" />
            </Button>
          }
        />
        <SoundControls />
        <Tooltip>
          <TooltipTrigger
            render={
              <Button variant="ghost" size="icon" aria-label={copy.hud.quit} onClick={quit}>
                <SignOutIcon weight="bold" />
              </Button>
            }
          />
          <TooltipContent>{copy.hud.quit}</TooltipContent>
        </Tooltip>
      </div>
    </header>
  )
}
