'use client'

import { BookOpenTextIcon, PawPrintIcon, QuestionIcon, SignOutIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { SoundControls } from '@/features/audio/components/sound-controls'
import { copy } from '@/lib/copy/es-ar'

import { useGame } from '../game-store'
import { HowToPlayDialog } from './how-to-play'
import { NotebookDialog } from './notebook-dialog'

export function GameHud() {
  const step = useGame((s) => s.step)
  const errors = useGame((s) => s.errors)
  const quit = useGame((s) => s.quit)
  const stops = useGame((s) => s.route.length)
  // Before the first landing you're headed to stop 1.
  const stopNumber = Math.min(stops, Math.max(1, step + 1))

  return (
    <>
      {/*
        Where you are on the trail: floating at the bottom right on wide
        screens, a bar along the bottom edge on phones.
      */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#14120a]/85 px-5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-white backdrop-blur-md sm:inset-x-auto sm:right-8 sm:bottom-7 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none sm:[filter:drop-shadow(0_1px_6px_rgb(0_0_0/0.6))]">
        <div className="flex items-center gap-4">
        {/*
          The trail as a timeline: one dot per stop. The current stop carries
          its number; the last dot is Pancracio's paw, where the trail ends.
        */}
        <Tooltip>
          <TooltipTrigger
            render={
              <ol
                className="pointer-events-auto relative flex flex-1 items-center justify-between py-1.5 sm:w-52 sm:flex-none"
                aria-label={copy.hud.stopOf(stopNumber, stops)}
              />
            }
          >
            <span aria-hidden className="absolute inset-x-1 h-px bg-white/30" />
            <span
              aria-hidden
              className="absolute left-1 h-0.5 rounded-full bg-fox transition-[width] duration-700 ease-out"
              style={{ width: `calc((100% - 0.5rem) * ${(stopNumber - 1) / Math.max(1, stops - 1)})` }}
            />
            {Array.from({ length: stops }, (_, i) => {
              const n = i + 1
              const current = n === stopNumber
              const done = n < stopNumber
              const goal = n === stops
              if (current) {
                return (
                  <li
                    key={i}
                    aria-hidden
                    className="type-heading relative grid size-6 place-items-center rounded-full bg-fox pt-px text-[13px] leading-none text-[#1c1809] [text-shadow:none] shadow-[0_0_0_4px_color-mix(in_oklab,var(--fox)_30%,transparent)] transition-all duration-500"
                  >
                    {n}
                  </li>
                )
              }
              if (goal) {
                return (
                  <li key={i} aria-hidden className="relative grid size-5 place-items-center rounded-full bg-[#14120a]/80 ring-1 ring-white/40">
                    <PawPrintIcon weight="fill" className="size-3 text-white/80" />
                  </li>
                )
              }
              return (
                <li
                  key={i}
                  aria-hidden
                  className={`relative size-2 rounded-full transition-colors duration-500 ${
                    done ? 'bg-fox' : 'bg-[#14120a] ring-1 ring-white/60'
                  }`}
                />
              )
            })}
          </TooltipTrigger>
          <TooltipContent side="bottom">{copy.hud.stopOf(stopNumber, stops)}</TooltipContent>
        </Tooltip>
        <span className={`shrink-0 text-xs font-medium tabular-nums ${errors ? 'text-[color-mix(in_oklab,var(--red)_55%,var(--foreground))]' : 'text-white/60'}`}>
          {copy.hud.errors(errors)}
        </span>
        </div>
      </div>

      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-end px-3 py-3 text-white sm:left-auto sm:p-6 [text-shadow:0_1px_10px_rgb(0_0_0/0.5)]">
      <div className="pointer-events-auto flex items-center text-white/80 max-sm:[&_button]:size-8 [&_button]:bg-transparent [&_button]:hover:bg-white/10 [&_button]:hover:text-white">
        {/* Every control: a ghost icon button with a tooltip below it. */}
        <Tooltip>
          <HowToPlayDialog
            trigger={
              <TooltipTrigger
                render={
                  <Button variant="ghost" size="icon" aria-label={copy.hud.help}>
                    <QuestionIcon weight="fill" className="size-5" />
                  </Button>
                }
              />
            }
          />
          <TooltipContent side="bottom">{copy.hud.help}</TooltipContent>
        </Tooltip>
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
    </>
  )
}
