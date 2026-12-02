import { copy } from '@/lib/copy/es-ar'
import type { ClueBook } from '@/features/clue/types/clue'
import { animalWithArticle, getProvince, PROVINCES } from '@/features/province/province-data'
import type { Province, ProvinceCode } from '@/features/province/types/province'
import type { Avatar } from '@/features/game/game-logic'
import type { DialogueLine } from '@/features/game/game-dialogue'
import { type DialogueBook, dialogueBook } from '@/features/dialogue/dialogue-book'

/** Captions carry asides in parentheses ("(capital)", heights); spoken lines drop them. */
export function spokenLandmark(caption: string): string {
  return caption
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.\s]+$/, '')
}

export function factText(province: Province): string {
  return copy.dialogue.provinceFact(province.name, province.capital, spokenLandmark(province.caption))
}

/** "What's nice here?": the kid asks, the local animal answers from province data. */
export function factDialogue(code: ProvinceCode, avatar: Avatar | undefined): DialogueLine[] {
  const province = getProvince(code)
  return [
    { speaker: 'kid', avatar, text: copy.dialogue.kidAsksFact },
    { speaker: 'animal', province: code, text: factText(province) },
  ]
}

/**
 * "¿Y algo más?": hints about where Pancracio went next, vague to specific.
 * Other stored clues first (the admin can add several per province), then
 * the region, the province's animal, and finally the capital.
 */
export function hintLadder(next: ProvinceCode, clues: ClueBook, heard: string | null): string[] {
  const province = getProvince(next)
  const extraClues = (clues[next] ?? []).filter((clue) => clue !== heard)
  return [
    ...extraClues,
    copy.dialogue.hintAnimal(animalWithArticle(province)),
    copy.dialogue.hintCapital(province.capital),
  ]
}

export interface ClueTopic {
  ask: string
  about: string
  /** Deeper questions on the same topic, asked one after another. */
  more?: readonly { ask: string; about: string }[]
}

/** The topic's questions in the order they're offered: the first, then the follow-ups. */
export function topicChain(topic: ClueTopic): { ask: string; about: string }[] {
  return [{ ask: topic.ask, about: topic.about }, ...(topic.more ?? [])]
}

/**
 * The follow-up for the clue just heard ("¿Qué es el Glaciar Perito
 * Moreno?"). Only the original 2011 clues have one; clues added in the admin
 * don't, so the question simply isn't offered.
 */
export function clueTopic(
  next: ProvinceCode,
  heard: string | null,
  book: DialogueBook = dialogueBook()
): ClueTopic | null {
  if (!heard || heard !== getProvince(next).clue) return null
  const [first, ...more] = book.topics[next] ?? []
  if (!first) return null
  return { ask: first.ask, about: first.answer, more: more.map((m) => ({ ask: m.ask, about: m.answer })) }
}

export function topicDialogue(
  here: ProvinceCode,
  topic: { ask: string; about: string },
  avatar: Avatar | undefined
): DialogueLine[] {
  return [
    { speaker: 'kid', avatar, text: topic.ask },
    { speaker: 'animal', province: here, text: topic.about },
  ]
}

/**
 * The kid echoes the clue and asks where it is ("¿El cablecarril de
 * Chilecito? ¿Y eso dónde queda?"); the animal names the region Pancracio
 * was heading to.
 */
export function whereDialogue(
  here: ProvinceCode,
  next: ProvinceCode,
  avatar: Avatar | undefined,
  ask: string = copy.dialogue.kidAsksWhere
): DialogueLine[] {
  return [
    { speaker: 'kid', avatar, text: ask },
    {
      speaker: 'animal',
      province: here,
      text: copy.dialogue.hintRegion(copy.dialogue.regionPhrases[getProvince(next).region]),
    },
  ]
}

/** The kid asks for more; the animal gives hint `index`, or runs out. */
export function moreDialogue(
  here: ProvinceCode,
  hints: string[],
  index: number,
  avatar: Avatar | undefined
): DialogueLine[] {
  return [
    { speaker: 'kid', avatar, text: copy.dialogue.kidAsksMore },
    { speaker: 'animal', province: here, text: hints[index] ?? copy.dialogue.noMoreHints },
  ]
}

/** What the kid says when picking a choice is exactly the choice's label. */
export function kidSays(text: string, avatar: Avatar | undefined): DialogueLine {
  return { speaker: 'kid', avatar, text }
}

/** Every clue follow-up (and its deeper questions), for the voice allowlist. */
export function allClueTopics(book: DialogueBook = dialogueBook()): { ask: string; about: string }[] {
  return PROVINCES.flatMap((p) => (book.topics[p.code] ?? []).map((t) => ({ ask: t.ask, about: t.answer })))
}

/** Every hint line the game can say, for the voice allowlist. */
export function allHintTexts(): string[] {
  return [
    copy.dialogue.noMoreHints,
    ...PROVINCES.flatMap((p) => [
      copy.dialogue.hintRegion(copy.dialogue.regionPhrases[p.region]),
      copy.dialogue.hintAnimal(animalWithArticle(p)),
      copy.dialogue.hintCapital(p.capital),
    ]),
  ]
}

/** "¿Y vos quién sos?": the animal tells the kid about itself. */
export function animalFactText(code: ProvinceCode, book: DialogueBook = dialogueBook()): string {
  return book.who[code] ?? ''
}

export function whoDialogue(code: ProvinceCode, avatar: Avatar | undefined): DialogueLine[] {
  return [
    { speaker: 'kid', avatar, text: copy.dialogue.kidAsksWho },
    { speaker: 'animal', province: code, text: animalFactText(code) },
  ]
}

export interface LocalTalk {
  ask: string
  answer: string
}

/** The questions about the province you are in (edited in Admin → Diálogos). */
export function localTalk(code: ProvinceCode, book: DialogueBook = dialogueBook()): readonly LocalTalk[] {
  return book.local[code] ?? []
}

export function localDialogue(here: ProvinceCode, index: number, avatar: Avatar | undefined): DialogueLine[] {
  const item = localTalk(here)[index]
  if (!item) return []
  return [
    { speaker: 'kid', avatar, text: item.ask },
    { speaker: 'animal', province: here, text: item.answer },
  ]
}

/** Every local question and answer, for the voice allowlist. */
export function allLocalTalk(book: DialogueBook = dialogueBook()): LocalTalk[] {
  return PROVINCES.flatMap((p) => [...localTalk(p.code, book)])
}
