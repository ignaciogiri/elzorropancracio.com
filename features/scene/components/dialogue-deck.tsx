'use client'

import { CaretDownIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

import { Typewriter } from '@/features/game/components/typewriter'
import type { Speaker } from '@/features/game/game-dialogue'
import { copy } from '@/lib/copy/es-ar'

import './scene.css'
import { SPEECH_COLOR } from './speech-text'

export const DECK_CHARS_PER_SECOND = 34

interface DeckLine {
  speaker: Speaker
  text: string
  /** Who says it (for screen readers; the colour says it on screen). */
  name: string
}

/**
 * Subtitles the way classic adventure games set them: no box, the words
 * straight on the painting in the speaker's colour with a thick dark outline.
 * A line being said sits centred near the bottom; while you choose, the last
 * line stays up, smaller, above what you can answer (bottom left). Phones
 * split the screen: the cast above, the words below on a dark fade.
 */
export function DialogueDeck({
  line,
  live,
  revealed,
  waiting = false,
  charsPerSecond = DECK_CHARS_PER_SECOND,
  take = 0,
  children,
  label,
}: {
  line: DeckLine | null
  /** Typing out now (vs. the last line, kept up while you choose). */
  live: boolean
  revealed: boolean
  /** The line's voice hasn't started yet: hold the subtitle. */
  waiting?: boolean
  /** Typing pace, matched to the voice. */
  charsPerSecond?: number
  /** Changes when the line must type again from the start (its voice came late). */
  take?: number
  /** What you can do next (choices), shown when nothing is being said. */
  children: ReactNode
  label: string
}) {
  return (
    <section
      aria-label={label}
      className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-[calc(4.25rem+env(safe-area-inset-bottom))] max-md:flex max-md:flex-col max-md:justify-end max-md:bg-linear-to-t max-md:from-[#120b06] max-md:via-[#120b06]/90 max-md:via-60% max-md:to-transparent max-md:pt-10 sm:px-10 sm:pb-24 lg:px-14"
    >
      {live && line ? (
        <figure aria-live="polite" className="mx-auto max-w-[min(40ch,94vw)] text-center md:max-w-[min(56ch,78vw)]">
          <figcaption className="sr-only">{line.name}</figcaption>
          <blockquote
            className="scene-speech text-[clamp(25px,2.9vw,44px)]"
            style={{ color: SPEECH_COLOR[line.speaker] }}
          >
            <Typewriter key={`${line.text}:${take}`} text={line.text} instant={revealed} paused={waiting} charsPerSecond={charsPerSecond} />
          </blockquote>
          {/* "Click to continue", centred under the line. Its slot is always
              there, so nothing moves when it appears. */}
          <div className="mt-1 flex h-[clamp(18px,1.6vw,26px)] justify-center">
            {revealed && (
              <CaretDownIcon
                weight="fill"
                aria-label={copy.scene.clickToContinue}
                className="h-full w-auto text-white [filter:drop-shadow(0_2px_0_#1d0f08)] motion-safe:animate-bounce"
              />
            )}
          </div>
        </figure>
      ) : (
        <div className="grid max-w-full gap-4 md:max-w-[min(64rem,78vw)]">
          {line && (
            <figure>
              <figcaption className="sr-only">{line.name}</figcaption>
              <blockquote
                className="scene-speech text-[clamp(19px,1.75vw,26px)] opacity-90"
                style={{ color: SPEECH_COLOR[line.speaker] }}
              >
                {line.text}
              </blockquote>
            </figure>
          )}
          {children}
        </div>
      )}
    </section>
  )
}
