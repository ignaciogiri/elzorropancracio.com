import { openerFor } from '@/features/audio/audio-cast'
import { copy } from '@/lib/copy/es-ar'
import { getProvince, withArticle } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'

import type { Avatar, GameState } from './game-logic'
import { DEFAULT_PLAYER_NAME, isAheadOnRoute, nextOnRoute } from './game-logic'

export type Speaker = 'kid' | 'animal' | 'ranger' | 'fox'

export interface DialogueLine {
  speaker: Speaker
  text: string
  /** Province whose animal speaks: picks the animal's voice. */
  province?: ProvinceCode
  /** The player's character: picks the kid's voice. */
  avatar?: Avatar
  /** What the voice says when it differs from the subtitle (e.g. without the player's name). */
  spoken?: string
}

/** Deterministic per stop, so re-renders never swap the line being read. */
function choose<T>(options: readonly T[], seed: number): T {
  const value = options[Math.abs(seed) % options.length]
  if (value === undefined) throw new Error('choose() needs options')
  return value
}

export function rangerBriefing(state: GameState): DialogueLine[] {
  const first = nextOnRoute(state)
  if (!first) return []
  const name = state.player?.name ?? DEFAULT_PLAYER_NAME
  return [
    {
      speaker: 'ranger',
      text: copy.dialogue.rangerBriefing(name, withArticle(getProvince(first))),
      spoken: copy.dialogue.rangerBriefingSpoken(withArticle(getProvince(first))),
    },
  ]
}

/** What is said on landing: the kid asks, the local animal answers. */
export function stopDialogue(state: GameState): DialogueLine[] {
  const here = state.location
  if (!here) return []
  const seed = state.trail.length + here
  const avatar = state.player?.avatar

  if (state.phase === 'won') {
    return [
      { speaker: 'kid', avatar, text: copy.dialogue.kidFoundFox },
      { speaker: 'fox', text: copy.dialogue.foxFound },
    ]
  }

  const ask: DialogueLine = {
    speaker: 'kid',
    avatar,
    text: choose(copy.dialogue.kidQuestions, seed),
  }

  if (state.phase === 'clue' && state.currentClue) {
    return [
      ask,
      {
        speaker: 'animal',
        province: here,
        text: `${openerFor(here, copy.dialogue.animalOpeners)} ${state.currentClue}`,
      },
    ]
  }

  if (state.phase === 'wrong') {
    // Further along his route, the animal can tell he's coming.
    const answer = isAheadOnRoute(state, here) ? copy.dialogue.notYetHere : copy.dialogue.notSeenHere
    const lines: DialogueLine[] = [ask, { speaker: 'animal', province: here, text: answer }]
    // Remind the player what they're following: it stays up while they choose.
    if (state.currentClue) {
      lines.push({ speaker: 'kid', avatar, text: copy.dialogue.kidRecallsClue(state.currentClue) })
    }
    return lines
  }

  return []
}
