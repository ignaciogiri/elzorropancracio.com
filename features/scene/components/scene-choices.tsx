'use client'

import { CaretRightIcon } from '@phosphor-icons/react'
import { useEffect } from 'react'

import { audio } from '@/features/audio/audio-engine'
import type { DialogueLine } from '@/features/game/game-dialogue'
import { copy } from '@/lib/copy/es-ar'

import './scene.css'

export interface SceneChoice {
  id: string
  label: string
  onSelect: () => void
}

/**
 * Things to say, as in the classic adventure games: the kid's lines in the
 * kid's colour with the same thick outline as speech, the one you're on lit
 * white with a pointer in the margin. Picked with the pointer or keys 1–9.
 */
export function SceneChoices({
  choices,
  voiceLines = [],
}: {
  choices: SceneChoice[]
  /** What the kid will say for each choice: loaded now, so it plays the moment it's picked. */
  voiceLines?: DialogueLine[]
}) {
  const voiceKey = voiceLines.map((l) => l.text).join('|')
  useEffect(() => {
    audio.prefetchVoices(voiceLines)
    // Only when the choices change, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceKey])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const n = Number(event.key)
      const choice = Number.isInteger(n) ? choices[n - 1] : undefined
      if (!choice) return
      event.preventDefault()
      audio.playSfx('click')
      choice.onSelect()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [choices])

  return (
    <nav aria-label={copy.scene.choicesLabel} className="pointer-events-auto min-w-0">
      <ol className="grid gap-0.5 max-md:gap-0 md:justify-items-start">
        {choices.map((choice) => (
          <li key={choice.id}>
            <button
              type="button"
              onPointerEnter={() => audio.playSfx('hover')}
              onClick={(event) => {
                event.stopPropagation()
                audio.playSfx('click')
                choice.onSelect()
              }}
              className="group/choice scene-speech relative w-full cursor-pointer font-[family-name:var(--font-dialogue)] font-bold py-1 text-left text-[clamp(20px,2vw,30px)] max-md:py-2 md:w-auto text-[#ffe7a3] outline-none transition-[color,translate] duration-150 hover:translate-x-2 hover:text-white focus-visible:translate-x-2 focus-visible:text-white"
            >
              {/* The font is set again as utilities: buttons get Tailwind's
                  `font: inherit` reset, which can outrank the .scene-speech layer. */}
              {/* A pointer hangs in the margin next to the line you're on. */}
              <CaretRightIcon
                weight="fill"
                aria-hidden
                className="absolute top-1/2 -left-[1.1em] size-[0.7em] -translate-y-1/2 text-white opacity-0 [filter:drop-shadow(0_2px_0_#1d0f08)] transition-opacity group-hover/choice:opacity-100 group-focus-visible/choice:opacity-100"
              />
              {choice.label}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
