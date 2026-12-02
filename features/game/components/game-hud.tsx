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

import { useGame } from '../game-store'
import { NotebookDialog } from './notebook-dialog'

export function GameHud() {
  const step = useGame((s) => s.step)
  const errors = useGame((s) => s.errors)
  const quit = useGame((s) => s.quit)
  const stops = useGame((s) => s.route.length)
  const found = Math.max(0, step + 1)

  return (
    <header className="pointer-events-none fixed top-0 right-0 z-30 flex items-center gap-5 p-4 text-white sm:p-6 [text-shadow:0_1px_10px_rgb(0_0_0/0.5)]">
      <div className="flex items-center gap-3">
        {/* The trail as a timeline: one stop per province, filled up to the current one. */}
        <Tooltip>
          <TooltipTrigger
            render={
              <ol
                className="pointer-events-auto relative flex w-40 items-center justify-between py-2"
                aria-label={copy.hud.trailLabel(found, stops)}
              />
            }
          >
            <span aria-hidden className="absolute inset-x-1 h-0.5 rounded-full bg-white/25" />
            <span
              aria-hidden
              className="absolute left-1 h-0.5 rounded-full bg-fox shadow-[0_0_8px_var(--fox)] transition-[width] duration-700 ease-out"
              style={{ width: `calc((100% - 0.5rem) * ${Math.max(0, found - 1) / Math.max(1, stops - 1)})` }}
            />
            {Array.from({ length: stops }, (_, i) => {
              const current = i === found - 1
              return (
                <li
                  key={i}
                  aria-hidden
                  className={`relative rounded-full transition-all duration-500 ${
                    current
                      ? 'size-3 bg-fox shadow-[0_0_0_3px_color-mix(in_oklab,var(--fox)_35%,transparent),0_0_10px_var(--fox)]'
                      : i < found
                        ? 'size-2 bg-fox'
                        : 'size-1.5 bg-white/60'
                  }`}
                />
              )
            })}
          </TooltipTrigger>
          <TooltipContent side="bottom">{copy.hud.trailLabel(found, stops)}</TooltipContent>
        </Tooltip>
        <span className={`text-xs font-semibold tabular-nums ${errors ? 'text-[color-mix(in_oklab,var(--red)_55%,var(--foreground))]' : 'text-white/60'}`}>
          {copy.hud.errors(errors)}
        </span>
      </div>

      <div className="pointer-events-auto flex items-center text-white/80 [&_button]:bg-transparent [&_button]:hover:bg-white/10 [&_button]:hover:text-white">
        {/* Every control: a ghost icon button with a tooltip below it. */}
        <Tooltip>
          <NotebookDialog
            trigger={
              <TooltipTrigger
                render={
                  <Button variant="ghost" size="icon" aria-label={copy.hud.notebook}>
                    <BookOpenTextIcon weight="fill" className="size-5" />
                  </Button>
                }
              />
            }
          />
          <TooltipContent side="bottom">{copy.hud.notebook}</TooltipContent>
        </Tooltip>
        <SoundControls />
        <Tooltip>
          <TooltipTrigger
            render={
              <Button variant="ghost" size="icon" aria-label={copy.hud.quit} onClick={quit}>
                <SignOutIcon weight="fill" className="size-5" />
              </Button>
            }
          />
          <TooltipContent side="bottom">{copy.hud.quit}</TooltipContent>
        </Tooltip>
      </div>
    </header>
  )
}
