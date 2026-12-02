import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'

import { hasDatabase, db } from '@/lib/db'
import { isProvinceCode, PROVINCES } from '@/features/province/province-data'

import { CLUES_TAG } from './clue-cache'
import type { Clue, ClueAsks, ClueBook } from './types/clue'

function defaultClueBook(): ClueBook {
  const book: ClueBook = {}
  for (const province of PROVINCES) book[province.code] = [province.clue]
  return book
}

/** Every clue, grouped by province, for the game. Falls back to the 2011 clues without a database. */
export async function getClueBook(): Promise<ClueBook> {
  'use cache'
  cacheTag(CLUES_TAG)
  cacheLife('max')

  if (!hasDatabase()) return defaultClueBook()

  const rows = await db().clue.findMany({
    select: { provinceCode: true, text: true },
    orderBy: { createdAt: 'asc' },
  })
  const book: ClueBook = {}
  for (const row of rows) {
    if (!isProvinceCode(row.provinceCode)) continue
    ;(book[row.provinceCode] ??= []).push(row.text)
  }
  return book
}

/** The kid's echo of each clue that has one, keyed by the clue's text. */
export async function getClueAsks(): Promise<ClueAsks> {
  'use cache'
  cacheTag(CLUES_TAG)
  cacheLife('max')

  if (!hasDatabase()) return {}
  const rows = await db().clue.findMany({ where: { ask: { not: null } }, select: { text: true, ask: true } })
  return Object.fromEntries(rows.flatMap((row) => (row.ask ? [[row.text, row.ask]] : [])))
}

/** Every clue with its id, for the admin. */
export async function getClues(): Promise<Clue[]> {
  'use cache'
  cacheTag(CLUES_TAG)
  cacheLife('max')

  if (!hasDatabase()) return []

  const rows = await db().clue.findMany({
    orderBy: [{ provinceCode: 'asc' }, { createdAt: 'asc' }],
  })
  return rows.flatMap((row) => (isProvinceCode(row.provinceCode) ? [{ ...row, provinceCode: row.provinceCode }] : []))
}
