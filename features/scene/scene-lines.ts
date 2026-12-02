import { copy } from '@/lib/copy/es-ar'
import type { ClueBook } from '@/features/clue/types/clue'
import { animalWithArticle, getProvince, PROVINCES } from '@/features/province/province-data'
import type { Province, ProvinceCode } from '@/features/province/types/province'
import type { Avatar } from '@/features/game/game-logic'
import type { DialogueLine } from '@/features/game/game-dialogue'

/** Captions carry asides in parentheses ("(capital)", heights); spoken lines drop them. */
export function spokenLandmark(caption: string): string {
  return caption.replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim().replace(/[.\s]+$/, '')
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
}

/**
 * The follow-up for the clue just heard ("¿Qué es el Glaciar Perito
 * Moreno?"). Only the original 2011 clues have one; clues added in the admin
 * don't, so the question simply isn't offered.
 */
export function clueTopic(next: ProvinceCode, heard: string | null): ClueTopic | null {
  if (!heard || heard !== getProvince(next).clue) return null
  const topics: Record<number, ClueTopic> = copy.dialogue.clueTopics
  return topics[next] ?? null
}

export function topicDialogue(here: ProvinceCode, topic: ClueTopic, avatar: Avatar | undefined): DialogueLine[] {
  return [
    { speaker: 'kid', avatar, text: topic.ask },
    { speaker: 'animal', province: here, text: topic.about },
  ]
}

/** "¿Y para qué lado queda eso?": the region Pancracio was heading to. */
export function whereDialogue(here: ProvinceCode, next: ProvinceCode, avatar: Avatar | undefined): DialogueLine[] {
  return [
    { speaker: 'kid', avatar, text: copy.dialogue.kidAsksWhere },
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

/** Every clue follow-up, for the voice allowlist. */
export function allClueTopics(): ClueTopic[] {
  return Object.values(copy.dialogue.clueTopics)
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
export function animalFactText(code: ProvinceCode): string {
  const facts: Record<number, string> = copy.dialogue.animalFacts
  return facts[code] ?? ''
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

/** The two questions about the province you are in. */
export function localTalk(code: ProvinceCode): readonly LocalTalk[] {
  const talk: Record<number, readonly LocalTalk[]> = copy.dialogue.localTalk
  return talk[code] ?? []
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
export function allLocalTalk(): LocalTalk[] {
  return PROVINCES.flatMap((p) => [...localTalk(p.code)])
}
