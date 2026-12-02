'use client'

import { ArrowRightIcon } from '@phosphor-icons/react'
import { useEffect } from 'react'

import { audio } from '@/features/audio/audio-engine'
import { copy } from '@/lib/copy/es-ar'

import './scene.css'

export interface SceneChoice {
  id: string
  label: string
  onSelect: () => void
}

/**
 * Numbered things to say, set straight on the painting like film
 * subtitles: no boxes, a hairline between lines, the hovered line lit in
 * the fox's colour. Picked with the pointer or keys 1–9.
 */
export function SceneChoices({ choices }: { choices: SceneChoice[] }) {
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
    <nav aria-label={copy.scene.choicesLabel} className="min-w-0">
      <ol className="grid border-b border-white/15">
        {choices.map((choice, i) => (
          <li key={choice.id} className="border-t border-white/15">
            <button
              type="button"
              onPointerEnter={() => audio.playSfx('hover')}
              onClick={(event) => {
                event.stopPropagation()
                audio.playSfx('click')
                choice.onSelect()
              }}
              className="group/choice flex w-full cursor-pointer items-baseline gap-4 py-3 text-left text-white outline-none [text-shadow:0_1px_12px_rgb(0_0_0/0.55)] focus-visible:text-[#e2b866]"
            >
              <span className="type-meta w-6 shrink-0 text-white/45 tabular-nums transition-colors group-hover/choice:text-[#e2b866] group-focus-visible/choice:text-[#e2b866]">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="text-[clamp(17px,1.45vw,21px)] leading-snug font-medium text-pretty transition-[color,translate] duration-200 group-hover/choice:translate-x-1.5 group-hover/choice:text-[#e2b866]">
                {choice.label}
              </span>
              <ArrowRightIcon
                weight="bold"
                aria-hidden
                className="ml-auto size-4 shrink-0 self-center text-[#e2b866] opacity-0 transition-all duration-200 group-hover/choice:translate-x-1 group-hover/choice:opacity-100 group-focus-visible/choice:opacity-100"
              />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
