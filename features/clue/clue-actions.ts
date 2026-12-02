'use server'

import { updateTag } from 'next/cache'

import { requireAdmin } from '@/features/admin/admin-session'
import { getProvince } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'
import { copy } from '@/lib/copy/es-ar'
import { db } from '@/lib/db'

import { CLUES_TAG } from './clue-cache'
import { createClueSchema, type ClueFormState } from './clue-schema'

export async function createClue(_prev: ClueFormState, formData: FormData): Promise<ClueFormState> {
  await requireAdmin()

  const parsed = createClueSchema.safeParse({
    provinceCode: formData.get('provinceCode'),
    text: formData.get('text'),
  })
  if (!parsed.success) {
    return {
      status: 'error',
      message: parsed.error.issues[0]?.message ?? copy.clueForm.invalid,
    }
  }

  await db().clue.create({ data: parsed.data })
  updateTag(CLUES_TAG)

  const province = getProvince(parsed.data.provinceCode as ProvinceCode)
  return { status: 'success', message: copy.clueForm.added(province.name) }
}

export async function deleteClue(id: string): Promise<{ error: string | null }> {
  await requireAdmin()

  const clue = await db().clue.findUnique({ where: { id } })
  if (!clue) return { error: copy.clueForm.gone }

  // Every province keeps at least one clue, or the trail would go cold.
  const remaining = await db().clue.count({
    where: { provinceCode: clue.provinceCode },
  })
  if (remaining <= 1) {
    return { error: copy.clueForm.lastOne }
  }

  await db().clue.delete({ where: { id } })
  updateTag(CLUES_TAG)
  return { error: null }
}

/** Rewrites a clue and the kid's echo of it (their voices are then recorded again from the admin). */
export async function updateClue(id: string, text: string, ask: string): Promise<{ error: string | null }> {
  await requireAdmin()
  const clue = await db().clue.findUnique({ where: { id } })
  if (!clue) return { error: copy.clueForm.gone }
  const parsed = createClueSchema.shape.text.safeParse(text)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? copy.clueForm.invalid }
  const echo = ask.trim().slice(0, 200)
  await db().clue.update({ where: { id }, data: { text: parsed.data, ask: echo || null } })
  updateTag(CLUES_TAG)
  return { error: null }
}
