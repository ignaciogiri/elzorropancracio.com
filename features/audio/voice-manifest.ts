import type { ClueAsks, ClueBook } from '@/features/clue/types/clue'
import type { Avatar } from '@/features/game/game-logic'
import type { Speaker } from '@/features/game/game-dialogue'
import { PROVINCES, withArticle } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'
import { type DialogueBook, defaultDialogueBook } from '@/features/dialogue/dialogue-book'
import { allClueTopics, allHintTexts, animalFactText, localTalk } from '@/features/scene/scene-lines'
import { copy } from '@/lib/copy/es-ar'

import { ANIMAL_VOICES, KID_VOICES, openerFor, type VoiceName, voiceFor } from './audio-cast'
import { type LineKind, scriptFor } from './audio-lines'
import { clipPathname } from './voice-store'

/**
 * Every line the game can say out loud, in one place: who says it, in which
 * voice, the exact script ElevenLabs reads, and where its recording lives.
 *
 * - The voice route only serves lines from this list (nothing else can be
 *   requested, so nobody can spend credits on arbitrary text).
 * - `bun voices` checks, records and re-records exactly this list.
 *
 * A line said by different voices (the boy and the girl; animals of odd and
 * even provinces) is one entry per voice. Add a new spoken line to the game
 * by adding it here (usually via its copy in lib/copy/es-ar.ts).
 */
export interface VoiceLine {
  speaker: Speaker
  voice: VoiceName
  kind: LineKind
  /** What's said, word for word (and what the subtitle shows). */
  text: string
  /** What ElevenLabs reads: the delivery tag, then the text. */
  script: string
  /** The recording in Vercel Blob. */
  pathname: string
}

function line(speaker: Speaker, voice: VoiceName, kind: LineKind, text: string): VoiceLine {
  const script = scriptFor(kind, text)
  return { speaker, voice, kind, text, script, pathname: clipPathname(voice, script) }
}

/** The full list, for the game's clues (the 2011 ones plus any added in the admin). */
export function voiceManifest(
  clues: ClueBook,
  dialogue: DialogueBook = defaultDialogueBook(),
  clueAsks: ClueAsks = {}
): VoiceLine[] {
  const d = copy.dialogue
  const allClues = [...new Set(Object.values(clues).flat())]
  const lines: VoiceLine[] = []

  // The ranger: the name-free briefing, once per possible first stop.
  for (const p of PROVINCES) lines.push(line('ranger', 'carlos', 'briefing', d.rangerBriefingSpoken(withArticle(p))))

  // Pancracio, when you find him.
  lines.push(line('fox', 'ignacio', 'fox', d.foxFound))

  // The kid (boy or girl): every question and answer, said word for word.
  const asks = [
    ...d.kidQuestions,
    d.kidAsksMore,
    d.kidAsksWho,
    d.kidAsksWhere,
    copy.scene.askAgain,
    copy.scene.thanksTravel,
    copy.scene.tryElsewhere,
    ...allClueTopics(dialogue).map((t) => t.ask),
    ...PROVINCES.flatMap((p) => localTalk(p.code, dialogue).map((t) => t.ask)),
    ...allClues.map((clue) => d.kidRecallsClue(clue)),
    ...allClues.flatMap((clue) => (clueAsks[clue] ? [clueAsks[clue]] : [])),
  ]
  for (const voice of KID_VOICES) {
    for (const text of new Set(asks)) lines.push(line('kid', voice, 'ask', text))
    lines.push(line('kid', voice, 'found', d.kidFoundFox))
  }

  // Each animal, about its own province: one voice (its province's).
  for (const p of PROVINCES) {
    const voice = voiceFor('animal', { province: p.code })
    for (const text of [animalFactText(p.code, dialogue), ...localTalk(p.code, dialogue).map((t) => t.answer)]) {
      if (text) lines.push(line('animal', voice, 'fact', text))
    }
  }

  // What any animal can say, wherever you are (every animal voice): where
  // Pancracio went, hints, and what the clue's topic is about.
  for (const voice of ANIMAL_VOICES) {
    // Each voice tells a clue with its own opener (see openerFor).
    const home = PROVINCES.find((p) => voiceFor('animal', { province: p.code }) === voice)
    const opener = home ? openerFor(home.code, d.animalOpeners) : (d.animalOpeners[0] ?? '')
    lines.push(line('animal', voice, 'wrong', d.notSeenHere))
    lines.push(line('animal', voice, 'wrong', d.notYetHere))
    for (const text of new Set(allHintTexts())) lines.push(line('animal', voice, 'clue', text))
    for (const text of new Set([...allClues, ...allClues.map((clue) => `${opener} ${clue}`)])) {
      lines.push(line('animal', voice, 'clue', text))
    }
    for (const text of new Set(allClueTopics(dialogue).map((t) => t.about)))
      lines.push(line('animal', voice, 'fact', text))
  }

  // One entry per (voice, script).
  const seen = new Set<string>()
  return lines.filter((l) => {
    if (seen.has(l.pathname)) return false
    seen.add(l.pathname)
    return true
  })
}

/** The manifest entry for a line as the game asks for it, or null if it isn't one. */
export function findVoiceLine(
  manifest: readonly VoiceLine[],
  request: { speaker: Speaker; text: string; province?: ProvinceCode; avatar?: Avatar }
): VoiceLine | null {
  const voice = voiceFor(request.speaker, request)
  return manifest.find((l) => l.speaker === request.speaker && l.voice === voice && l.text === request.text) ?? null
}
