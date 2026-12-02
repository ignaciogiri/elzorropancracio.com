import { PROVINCES } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'
import { copy } from '@/lib/copy/es-ar'

/**
 * What the animals say about themselves and their province, the follow-ups
 * about each clue, and the Ficha's facts and animal note: editable in
 * Admin → Provincias (table `dialogue`), with lib/copy/es-ar.ts as the
 * starting point and fallback.
 */
export interface QA {
  ask: string
  answer: string
}

export interface DialogueBook {
  /** Questions about the province, asked there; its animal answers. */
  local: Partial<Record<ProvinceCode, QA[]>>
  /** About the clue that leads to this province: the first question, then follow-ups. */
  topics: Partial<Record<ProvinceCode, QA[]>>
  /** The animal introducing itself ("¿Y vos quién sos?"). */
  who: Partial<Record<ProvinceCode, string>>
  /** The Ficha's interesting facts about the province (read, not spoken). */
  facts: Partial<Record<ProvinceCode, string[]>>
  /** The Ficha's note on why the animal is typical of the province. */
  animal: Partial<Record<ProvinceCode, string>>
}

export type DialogueKind = 'local' | 'topic' | 'who' | 'fact' | 'animal'

/** The dialogue as written in the copy file: the seed and the fallback. */
export function defaultDialogueBook(): DialogueBook {
  const d = copy.dialogue
  const local: Record<number, readonly { ask: string; answer: string }[]> = d.localTalk
  const topics: Record<number, { ask: string; about: string; more?: readonly { ask: string; about: string }[] }> =
    d.clueTopics
  const facts: Record<number, string> = d.animalFacts
  const book: DialogueBook = { local: {}, topics: {}, who: {}, facts: {}, animal: {} }
  for (const p of PROVINCES) {
    book.local[p.code] = (local[p.code] ?? []).map((t) => ({ ask: t.ask, answer: t.answer }))
    const topic = topics[p.code]
    book.topics[p.code] = topic
      ? [{ ask: topic.ask, answer: topic.about }, ...(topic.more ?? []).map((m) => ({ ask: m.ask, answer: m.about }))]
      : []
    if (facts[p.code]) book.who[p.code] = facts[p.code]
  }
  fillFicha(book)
  return book
}

/** Provinces without their own Ficha text yet take the copy file's. */
function fillFicha(book: DialogueBook): void {
  const facts: Record<number, readonly string[]> = copy.dialogue.provinceFacts
  const notes: Record<number, string> = copy.dialogue.animalNotes
  for (const p of PROVINCES) {
    if (!book.facts[p.code]?.length && facts[p.code]) book.facts[p.code] = [...(facts[p.code] ?? [])]
    if (!book.animal[p.code] && notes[p.code]) book.animal[p.code] = notes[p.code]
  }
}

let active: DialogueBook | null = null
let fallback: DialogueBook | null = null

/** The game's dialogue (set from the server's copy once the game loads). */
export function setDialogueBook(book: DialogueBook): void {
  active = book
}

/** The dialogue in use: what the game loaded, else the copy file. */
export function dialogueBook(): DialogueBook {
  if (active) return active
  fallback ??= defaultDialogueBook()
  return fallback
}

export interface DialogueRow {
  id: string
  kind: DialogueKind
  provinceCode: ProvinceCode
  ask: string
  answer: string
  position: number
}


/** Rows to a book. An empty table means "not edited yet": the copy file. */
export function bookFromRows(rows: readonly DialogueRow[]): DialogueBook {
  if (rows.length === 0) return defaultDialogueBook()
  const book: DialogueBook = { local: {}, topics: {}, who: {}, facts: {}, animal: {} }
  for (const row of rows) {
    if (row.kind === 'who') book.who[row.provinceCode] = row.answer
    else if (row.kind === 'animal') book.animal[row.provinceCode] = row.answer
    else if (row.kind === 'fact') (book.facts[row.provinceCode] ??= []).push(row.answer)
    else if (row.kind === 'local') (book.local[row.provinceCode] ??= []).push({ ask: row.ask, answer: row.answer })
    else (book.topics[row.provinceCode] ??= []).push({ ask: row.ask, answer: row.answer })
  }
  fillFicha(book)
  return book
}

