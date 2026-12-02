'use client'

import { cn } from 'cn'
import type { ReactElement } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { audio } from '@/features/audio/audio-engine'
import { copy } from '@/lib/copy/es-ar'

import { canChangeDifficulty, DIFFICULTIES, isDifficulty, ROUTE_LENGTHS } from '../game-logic'
import { useGame } from '../game-store'

/** One disc color per step, taken from the map's regions. */
const STEP_COLORS = ['#d6a650', '#a3b29c', '#c8955f'] as const

/** The three steps of a game, each under a numbered disc. */
export function HowToPlaySteps({ className }: { className?: string }) {
  return (
    <ol className={cn('grid auto-rows-fr gap-4', className)}>
      {copy.landing.steps.map((step, i) => (
        <li
          key={step.title}
          className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4"
        >
          <span
            aria-hidden
            className="type-heading grid size-11 place-items-center rounded-full pt-0.5 text-xl text-[#1c1809] shadow-[inset_0_-3px_0_rgb(0_0_0/0.18)]"
            style={{ backgroundColor: STEP_COLORS[i % STEP_COLORS.length] }}
          >
            {i + 1}
          </span>
          <div className="grid gap-0.5 pt-0.5">
            <p className="text-base leading-snug font-medium text-[#f6eedb]">{step.title}</p>
            <p className="text-sm leading-snug text-pretty text-muted-foreground">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

/** Easy, normal or hard: each option shows its trail as a row of stops. */
function DifficultyPicker() {
  const difficulty = useGame((s) => s.difficulty)
  const setDifficulty = useGame((s) => s.setDifficulty)

  return (
    <fieldset className="grid gap-2.5">
      <legend className="mb-2.5 text-sm font-medium text-[#f6eedb]">{copy.howTo.difficulty}</legend>
      <RadioGroup
        value={difficulty}
        onValueChange={(value) => {
          if (!isDifficulty(value)) return
          setDifficulty(value)
          audio.playSfx('pop')
        }}
        className="grid grid-cols-3 gap-2.5"
      >
        {DIFFICULTIES.map((level) => (
          <label
            key={level}
            className="group relative grid cursor-pointer content-center justify-items-center gap-1.5 rounded-2xl border border-border bg-white/[0.03] px-2 py-3.5 text-center transition-[translate,background-color,border-color] hover:-translate-y-0.5 has-data-checked:border-[#8f7c3d] has-data-checked:bg-secondary/60 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            {/* The card is the control; its dot stays out of the layout. */}
            <RadioGroupItem value={level} className="pointer-events-none absolute top-0 left-0 opacity-0" />
            <span className="font-heading text-lg leading-none uppercase text-[#f6eedb]">{copy.howTo.levels[level]}</span>
            <span className="text-xs text-muted-foreground">{copy.howTo.stops(ROUTE_LENGTHS[level])}</span>
            <span aria-hidden className="mt-0.5 flex h-2 items-center gap-[3px]">
              {Array.from({ length: ROUTE_LENGTHS[level] }, (_, i) => (
                <span
                  key={i}
                  className="size-1.5 rounded-full bg-white/25 transition-colors group-has-data-checked:bg-fox"
                />
              ))}
            </span>
          </label>
        ))}
      </RadioGroup>
    </fieldset>
  )
}

/**
 * The rules in a dialog: opened by itself when a game starts (controlled,
 * with a button to begin) and from the HUD's "?" any time after (with a
 * trigger).
 */
export function HowToPlayDialog({
  trigger,
  open,
  onOpenChange,
}: {
  trigger?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  // While the ranger is still briefing, the trail's length can change.
  const stops = useGame((s) => (s.route.length > 0 ? s.route.length : ROUTE_LENGTHS[s.difficulty]))
  const choosable = useGame((s) => canChangeDifficulty(s))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent className="gap-7 p-7 sm:max-w-lg sm:p-8">
        <DialogHeader className="gap-3">
          <DialogTitle className="font-heading text-3xl uppercase">{copy.howTo.title}</DialogTitle>
          <DialogDescription className="text-[15px] text-pretty">{copy.howTo.description(stops)}</DialogDescription>
        </DialogHeader>
        <HowToPlaySteps />
        {choosable && <DifficultyPicker />}
        <DialogClose render={<Button variant="cta" size="lg" className="h-12 w-full text-lg" />}>
          {copy.howTo.ok}
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}
