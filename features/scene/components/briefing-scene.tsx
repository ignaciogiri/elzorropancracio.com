'use client'

import { CaretDownIcon } from '@phosphor-icons/react'
import { cn } from 'cn'
import { useCallback, useEffect, useState } from 'react'

import { audio } from '@/features/audio/audio-engine'
import { Typewriter } from '@/features/game/components/typewriter'
import { rangerBriefing } from '@/features/game/game-dialogue'
import { nextOnRoute } from '@/features/game/game-logic'
import { useGame } from '@/features/game/game-store'
import { getProvince } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

import { useSceneDialogue } from '../hooks/use-scene-dialogue'
import { SceneCharacter } from './scene-character'
import { SceneChoices } from './scene-choices'
import { SPEECH_COLOR } from './speech-text'

const CHARS_PER_SECOND = 34

/**
 * The opening, in the same cinematic language as the province scenes: the
 * ranger over the dimmed map, his words as subtitles, one way to start.
 */
export function BriefingScene() {
  const state = useGame()
  const first = nextOnRoute(state)
  const lines = rangerBriefing(state)
  const dialogue = useSceneDialogue(lines, `briefing-${state.startedAt}`)

  const [revealed, setRevealed] = useState(false)
  const text = dialogue.line?.text ?? ''
  useEffect(() => {
    setRevealed(false)
    if (!text) return
    const id = setTimeout(() => setRevealed(true), (text.length / CHARS_PER_SECOND) * 1000 + 100)
    return () => clearTimeout(id)
  }, [text])

  const next = useCallback(() => {
    if (dialogue.done) return
    if (!revealed) setRevealed(true)
    else dialogue.advance()
  }, [dialogue, revealed])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== ' ' && event.key !== 'Enter') return
      if (event.target instanceof HTMLButtonElement) return
      event.preventDefault()
      next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next])

  if (!first) return null
  const province = getProvince(first)

  return (
    <div className="fixed inset-0 z-20 cursor-pointer select-none" onClick={next} role="presentation">
      {/* Dim the map so the ranger and his words read. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/85 via-black/35 to-black/10" />

      <SceneCharacter
        who="ranger"
        speaker="ranger"
        className="absolute bottom-[4vh] left-[4vw] aspect-[1/2] h-[min(62vh,640px)] sm:left-[7vw]"
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center px-6 sm:bottom-10">
        <div className="w-full max-w-3xl sm:ml-[18vw]">
          {!dialogue.done && dialogue.line ? (
            <figure aria-live="polite" className="grid gap-2">
              <blockquote className="type-dialogue text-[clamp(22px,2.3vw,32px)] text-white [text-shadow:0_2px_18px_rgb(0_0_0/0.6)]">
                <span aria-hidden className="text-white/40">«</span>
                <Typewriter key={text} text={text} instant={revealed} charsPerSecond={CHARS_PER_SECOND} />
                {/* The closing mark is always laid out (just invisible while typing), and the
                    caret takes no width, so the line never re-wraps when it finishes. */}
                <span aria-hidden className={cn('text-white/40', !revealed && 'opacity-0')}>»</span>
                <span className="relative inline-block w-0">
                  {revealed && (
                    <CaretDownIcon
                      weight="fill"
                      aria-label={copy.scene.clickToContinue}
                      className="absolute bottom-[0.15em] left-2 size-[0.6em] text-fox motion-safe:animate-bounce"
                    />
                  )}
                </span>
              </blockquote>
              <figcaption className="type-meta" style={{ color: SPEECH_COLOR.ranger }}>
                — {copy.speakers.ranger}
              </figcaption>
            </figure>
          ) : (
            <div className="grid gap-5">
              {/* The ranger's words stay up while you decide. */}
              {lines.at(-1) && (
                <figure className="grid gap-2">
                  <blockquote className="type-dialogue text-[clamp(22px,2.3vw,32px)] text-white [text-shadow:0_2px_18px_rgb(0_0_0/0.6)]">
                    <span aria-hidden className="text-white/40">«</span>
                    {lines.at(-1)?.text}
                    <span aria-hidden className="text-white/40">»</span>
                  </blockquote>
                  <figcaption className="type-meta" style={{ color: SPEECH_COLOR.ranger }}>
                    — {copy.speakers.ranger}
                  </figcaption>
                </figure>
              )}
              <div className="pointer-events-auto" onClick={(event) => event.stopPropagation()}>
                <SceneChoices
                  choices={[
                    {
                      id: 'go',
                      label: copy.briefing.letsGo(province.name),
                      onSelect: () => {
                        audio.playSfx('click')
                        state.flyTo(first)
                      },
                    },
                  ]}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
