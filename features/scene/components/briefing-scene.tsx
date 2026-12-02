'use client'

import { cn } from 'cn'
import { useCallback, useEffect, useRef, useState } from 'react'

import { audio } from '@/features/audio/audio-engine'
import { HowToPlayDialog } from '@/features/game/components/how-to-play'
import { rangerBriefing } from '@/features/game/game-dialogue'
import { nextOnRoute } from '@/features/game/game-logic'
import { useGame } from '@/features/game/game-store'
import { getProvince } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

import { STAND_ON_DECK, useDeckTop } from '../hooks/use-deck-top'
import { useLineReveal } from '../hooks/use-line-reveal'
import { useSceneDialogue } from '../hooks/use-scene-dialogue'
import { SceneCharacter } from './scene-character'
import { DialogueDeck } from './dialogue-deck'
import { SceneChoices } from './scene-choices'

/**
 * The opening. First the rules, in a dialog over the dimmed map (how the
 * game works, how many stops). Once they're read, the ranger asks for help
 * in subtitles, the same way the province scenes talk.
 */
export function BriefingScene() {
  const startedAt = useGame((s) => s.startedAt)
  const [rulesRead, setRulesRead] = useState(false)
  // A new game shows the rules again.
  useEffect(() => setRulesRead(false), [startedAt])
  // While the rules are up, load the ranger's lines: he speaks the moment
  // they're closed instead of after a cold fetch.
  useEffect(() => {
    audio.prefetchVoices(rangerBriefing(useGame.getState()))
  }, [startedAt])

  if (!rulesRead) {
    return (
      <div className="fixed inset-0 z-20">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-black/40" />
        <HowToPlayDialog open onOpenChange={(open) => !open && setRulesRead(true)} />
      </div>
    )
  }
  return <RangerBriefing />
}

function RangerBriefing() {
  const state = useGame()
  const first = nextOnRoute(state)
  const lines = rangerBriefing(state)
  const dialogue = useSceneDialogue(lines, `briefing-${state.startedAt}`)

  // The subtitle types along with the voice: it waits for the line to be
  // heard, then keeps pace with it.
  const text = dialogue.line?.text ?? ''
  const { revealed, setRevealed, charsPerSecond, waiting } = useLineReveal(text, dialogue.timing, `${dialogue.index}:${dialogue.take}`)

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

  // Phones: the ranger stands on top of whatever the dialogue shows.
  const sceneRoot = useRef<HTMLDivElement>(null)
  const deckSlot = useRef<HTMLDivElement>(null)
  useDeckTop(sceneRoot, deckSlot, first)

  if (!first) return null
  const province = getProvince(first)

  const talking = !dialogue.done && dialogue.line
  const shown = talking ? dialogue.line : (lines.at(-1) ?? null)

  return (
    <div
      ref={sceneRoot}
      className="fixed inset-0 z-20 cursor-pointer select-none [--headroom:4.5rem]"
      onClick={next}
      role="presentation"
    >
      {/* Dim the map so the ranger and his words read. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/70 via-black/25 to-black/10" />

      <SceneCharacter
        who="ranger"
        speaker="ranger"
        className={cn('absolute left-[4vw] aspect-[1/2] sm:left-[6vw] md:bottom-[1vh] md:h-[min(84vh,880px)]', STAND_ON_DECK)}
      />

      <div ref={deckSlot} className="contents">
      <DialogueDeck
        label={copy.howTo.title}
        live={Boolean(talking)}
        revealed={revealed}
        waiting={waiting}
        charsPerSecond={charsPerSecond}
        take={dialogue.take}
        line={shown ? { ...shown, name: copy.speakers.ranger } : null}
      >
        {/* Then the way in: one thing to say. */}
        {!talking && (
          <div onClick={(event) => event.stopPropagation()}>
            <SceneChoices
              choices={[
                {
                  id: 'go',
                  label: copy.briefing.letsGo(province.name),
                  onSelect: () => state.flyTo(first),
                },
              ]}
            />
          </div>
        )}
      </DialogueDeck>
      </div>
    </div>
  )
}
