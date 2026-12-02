'use server'

import { updateTag } from 'next/cache'

import { db, hasDatabase } from '@/lib/db'

import { SCORES_TAG } from './score-cache'
import { toEntry } from './score-queries'
import { BOARD_SIZE, type ScoreEntry, scoreSubmissionSchema, verifySubmission } from './score-rules'

export type SubmitScoreResult =
  | { status: 'saved'; id: string; rank: number; board: ScoreEntry[] }
  | { status: 'rejected' }
  | { status: 'offline' }

/**
 * Puts a finished game on the public board, once the server has replayed it
 * (see `verifySubmission`). Returns where it ranks and the board around it,
 * so the end card can show it without another request.
 */
export async function submitScore(input: unknown): Promise<SubmitScoreResult> {
  if (!hasDatabase()) return { status: 'offline' }

  const parsed = scoreSubmissionSchema.safeParse(input)
  if (!parsed.success) return { status: 'rejected' }
  const check = verifySubmission(parsed.data)
  if (!check.ok) return { status: 'rejected' }

  const { avatar, difficulty, errors, ms, route, trail } = parsed.data
  const saved = await db().score.create({
    data: { name: check.name, avatar, difficulty, errors, ms, route, trail },
  })
  updateTag(SCORES_TAG)

  const [ahead, top] = await Promise.all([
    db().score.count({
      where: {
        difficulty,
        OR: [{ errors: { lt: errors } }, { errors, ms: { lt: ms } }, { errors, ms, createdAt: { lt: saved.createdAt } }],
      },
    }),
    db().score.findMany({
      where: { difficulty },
      orderBy: [{ errors: 'asc' }, { ms: 'asc' }, { createdAt: 'asc' }],
      take: BOARD_SIZE,
    }),
  ])
  return { status: 'saved', id: saved.id, rank: ahead + 1, board: top.map(toEntry) }
}
