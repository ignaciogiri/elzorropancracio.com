'use server'

import { updateTag } from 'next/cache'

import { requireAdmin } from '@/features/admin/admin-session'
import { isProvinceCode } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'
import { db } from '@/lib/db'

import type { DialogueKind } from './dialogue-book'
import { DIALOGUE_TAG } from './dialogue-cache'

export type DialogueResult = { error: string | null }

const KINDS: readonly DialogueKind[] = ['local', 'topic', 'who', 'fact', 'animal']
/** Kinds that are a single text, with no question: one per province for "who" and "animal". */
const ANSWER_ONLY: readonly DialogueKind[] = ['who', 'fact', 'animal']

/** Adds (no id) or edits one entry. "who", "fact" and "animal" have no question. */
export async function saveDialogue(entry: {
  id?: string
  kind: DialogueKind
  provinceCode: number
  ask: string
  answer: string
}): Promise<DialogueResult> {
  await requireAdmin()
  const ask = entry.ask.trim()
  const answer = entry.answer.trim()
  if (!KINDS.includes(entry.kind) || !isProvinceCode(entry.provinceCode)) return { error: copy.dialogues.invalid }
  const answerOnly = ANSWER_ONLY.includes(entry.kind)
  if (!answerOnly && (ask.length < 3 || ask.length > 200)) return { error: copy.dialogues.badAsk }
  if (answer.length < 3 || answer.length > 400) return { error: copy.dialogues.badAnswer }

  if (entry.id) {
    await db().dialogueEntry.update({ where: { id: entry.id }, data: { ask: answerOnly ? '' : ask, answer } })
  } else {
    const last = await db().dialogueEntry.findFirst({
      where: { provinceCode: entry.provinceCode, kind: entry.kind },
      orderBy: { position: 'desc' },
      select: { position: true },
    })
    await db().dialogueEntry.create({
      data: {
        kind: entry.kind,
        provinceCode: entry.provinceCode,
        ask: answerOnly ? '' : ask,
        answer,
        position: (last?.position ?? -1) + 1,
      },
    })
  }
  updateTag(DIALOGUE_TAG)
  return { error: null }
}

export async function deleteDialogue(id: string): Promise<DialogueResult> {
  await requireAdmin()
  await db().dialogueEntry.delete({ where: { id } })
  updateTag(DIALOGUE_TAG)
  return { error: null }
}

/** Puts a province's entries of one kind in the given order (drag and drop). */
export async function reorderDialogue(provinceCode: number, kind: DialogueKind, ids: string[]): Promise<DialogueResult> {
  await requireAdmin()
  if (!KINDS.includes(kind) || !isProvinceCode(provinceCode)) return { error: copy.dialogues.invalid }
  const siblings = await db().dialogueEntry.findMany({ where: { provinceCode, kind }, select: { id: true } })
  const known = new Set(siblings.map((s) => s.id))
  // The order must name exactly this province's entries of this kind.
  if (ids.length !== known.size || new Set(ids).size !== ids.length || !ids.every((id) => known.has(id))) {
    return { error: copy.dialogues.invalid }
  }
  await db().$transaction(ids.map((id, position) => db().dialogueEntry.update({ where: { id }, data: { position } })))
  updateTag(DIALOGUE_TAG)
  return { error: null }
}
