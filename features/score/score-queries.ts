import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'

import { DIFFICULTIES, type Difficulty } from '@/features/game/game-logic'
import { isProvinceCode } from '@/features/province/province-data'
import { db, hasDatabase } from '@/lib/db'

import { SCORES_TAG } from './score-cache'
import { BOARD_SIZE, type ScoreEntry, type Scoreboard } from './score-rules'

type ScoreRow = Awaited<ReturnType<ReturnType<typeof db>['score']['findMany']>>[number]

export function toEntry(row: ScoreRow): ScoreEntry {
  return {
    id: row.id,
    name: row.name,
    avatar: row.avatar === 'boy' ? 'boy' : 'girl',
    difficulty: row.difficulty as Difficulty,
    errors: row.errors,
    ms: row.ms,
    route: row.route.filter(isProvinceCode),
    trail: row.trail.filter(isProvinceCode),
    createdAt: row.createdAt,
  }
}

/** The top finishes at every difficulty. Empty without a database. */
export async function getScoreboard(): Promise<Scoreboard> {
  'use cache'
  cacheTag(SCORES_TAG)
  cacheLife('max')

  const board: Scoreboard = { easy: [], normal: [], hard: [] }
  if (!hasDatabase()) return board

  const tops = await Promise.all(
    DIFFICULTIES.map((difficulty) =>
      db().score.findMany({
        where: { difficulty },
        orderBy: [{ errors: 'asc' }, { ms: 'asc' }, { createdAt: 'asc' }],
        take: BOARD_SIZE,
      })
    )
  )
  DIFFICULTIES.forEach((difficulty, i) => {
    board[difficulty] = (tops[i] ?? []).map(toEntry)
  })
  return board
}
