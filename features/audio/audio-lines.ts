import type { ClueBook } from '@/features/clue/types/clue'
import type { Speaker } from '@/features/game/game-dialogue'
import { PROVINCES, withArticle } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'
import {
  allClueTopics,
  allHintTexts,
  allLocalTalk,
  animalFactText,
  factText,
} from '@/features/scene/scene-lines'

/**
 * The voice route only speaks lines the game can actually say. Anything else
 * is refused, so the endpoint can't be used to spend ElevenLabs credits on
 * arbitrary text.
 */

export type LineKind = 'briefing' | 'ask' | 'found' | 'clue' | 'wrong' | 'fox' | 'fact'

/** Eleven v4 audio tags: how each kind of line is delivered. */
export const DELIVERY: Record<LineKind, string> = {
  briefing: '[worried]',
  ask: '[curious]',
  found: '[excited]',
  clue: '[cheerful]',
  wrong: '[apologetic]',
  fox: '[laughs]',
  fact: '[warm]',
}

const PLACES = PROVINCES.map(withArticle)

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Turns a copy template into a regex with one group per placeholder. */
function templatePattern(
  template: (...args: string[]) => string,
  groups: string[]
): RegExp {
  const markers = groups.map((_, i) => `\u0000${i}\u0000`)
  let source = escapeRegExp(template(...markers))
  groups.forEach((group, i) => {
    source = source.replace(escapeRegExp(markers[i] ?? ''), group)
  })
  return new RegExp(`^${source}$`, 'u')
}

const PLACE_GROUP = `(?:${PLACES.map(escapeRegExp).join('|')})`
// Mirrors sanitizeName(): up to 24 visible characters, no markup.
const NAME_GROUP = '[^<>\\[\\]\\u0000-\\u001f]{1,24}'

// Exact strings: one fact line and one kid question per province.
const FACTS = new Set([
  ...PROVINCES.map(factText),
  ...PROVINCES.map((p) => animalFactText(p.code)),
  ...allClueTopics().map((t) => t.about),
  ...allLocalTalk().map((t) => t.answer),
])
const FACT_QUESTIONS = new Set<string>([copy.dialogue.kidAsksFact])
const HINTS = new Set(allHintTexts())
// Choices are said out loud by the kid, word for word.
const KID_CHOICES = new Set([
  copy.dialogue.kidAsksMore,
  copy.dialogue.kidAsksWho,
  copy.dialogue.kidAsksWhere,
  ...allClueTopics().map((t) => t.ask),
  ...allLocalTalk().map((t) => t.ask),
  copy.scene.askAgain,
  copy.scene.thanksTravel,
  copy.scene.tryElsewhere,
])

const BRIEFING = templatePattern(copy.dialogue.rangerBriefing, [NAME_GROUP, PLACE_GROUP])

export function classifyLine(
  speaker: Speaker,
  text: string,
  clues: ClueBook
): LineKind | null {
  switch (speaker) {
    case 'ranger':
      return BRIEFING.test(text) ? 'briefing' : null
    case 'kid':
      if (text === copy.dialogue.kidFoundFox) return 'found'
      // "Mi pista dice: «…»" with a clue the game actually has.
      for (const clue of Object.values(clues).flat()) {
        if (text === copy.dialogue.kidRecallsClue(clue)) return 'ask'
      }
      if (FACT_QUESTIONS.has(text) || KID_CHOICES.has(text)) return 'ask'
      return (copy.dialogue.kidQuestions as readonly string[]).includes(text) ? 'ask' : null
    case 'fox':
      return text === copy.dialogue.foxFound ? 'fox' : null
    case 'animal': {
      if (text === copy.dialogue.notSeenHere) return 'wrong'
      if (FACTS.has(text)) return 'fact'
      if (HINTS.has(text)) return 'clue'
      const known = Object.values(clues).flat()
      // Extra stored clues are also said on their own, as hints.
      if (known.includes(text)) return 'clue'
      for (const opener of copy.dialogue.animalOpeners) {
        if (!text.startsWith(`${opener} `)) continue
        const clue = text.slice(opener.length + 1)
        if (known.includes(clue)) return 'clue'
      }
      return null
    }
  }
}

/** What ElevenLabs receives: the delivery tag, then the line. */
export function scriptFor(kind: LineKind, text: string): string {
  return `${DELIVERY[kind]} ${text}`
}
