import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'

import { db, hasDatabase } from '@/lib/db'

import { DIALOGUE_TAG } from './dialogue-cache'
import { bookFromRows, type DialogueBook, type DialogueRow } from './dialogue-book'

/** Every row, in order (for the admin). */
export async function getDialogueRows(): Promise<DialogueRow[]> {
  if (!hasDatabase()) return []
  const rows = await db().dialogueEntry.findMany({
    orderBy: [{ provinceCode: 'asc' }, { kind: 'asc' }, { position: 'asc' }, { createdAt: 'asc' }],
    select: { id: true, kind: true, provinceCode: true, ask: true, answer: true, position: true },
  })
  return rows as DialogueRow[]
}

/** The game's dialogue (cached; refreshed when the admin edits it). */
export async function getDialogueBook(): Promise<DialogueBook> {
  'use cache'
  cacheTag(DIALOGUE_TAG)
  cacheLife('max')
  return bookFromRows(await getDialogueRows())
}
