'use server'

import { updateTag } from 'next/cache'

import { requireAdmin } from '@/features/admin/admin-session'
import { copy } from '@/lib/copy/es-ar'
import { db } from '@/lib/db'

import { SCORES_TAG } from './score-cache'

export type ModerationResult = { error: string | null }

/** Replaces a player's name with "Anónimo" (the score stays). Admin only. */
export async function anonymizeScore(id: string): Promise<ModerationResult> {
  await requireAdmin()
  await db().score.update({ where: { id }, data: { name: copy.scoresAdmin.anonymous } })
  updateTag(SCORES_TAG)
  return { error: null }
}

/** Removes a score from the board. Admin only. */
export async function deleteScore(id: string): Promise<ModerationResult> {
  await requireAdmin()
  await db().score.delete({ where: { id } }).catch(() => null)
  updateTag(SCORES_TAG)
  return { error: null }
}
