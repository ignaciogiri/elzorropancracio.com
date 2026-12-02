import { describe, expect, test } from 'bun:test'

import { boardName, compareScores, type ScoreSubmission, verifySubmission } from './score-rules'

const ROUTE = [18, 9, 24]

function finish(overrides: Partial<ScoreSubmission> = {}): ScoreSubmission {
  return { name: 'Juana', avatar: 'girl', difficulty: 'easy', errors: 0, ms: 60_000, route: ROUTE, trail: ROUTE, ...overrides }
}

describe('verifySubmission', () => {
  test('accepts a clean finish', () => {
    expect(verifySubmission(finish())).toEqual({ ok: true, name: 'Juana' })
  })

  test('counts wrong guesses and flights back like the game does', () => {
    // 18 → 9, then a wrong 5, back to 9 (no error), on to 24.
    const trail = [18, 9, 5, 9, 24]
    expect(verifySubmission(finish({ trail, errors: 1 })).ok).toBe(true)
    expect(verifySubmission(finish({ trail, errors: 0 })).ok).toBe(false)
  })

  test('refuses forged games', () => {
    expect(verifySubmission(finish({ trail: [18, 9] })).ok).toBe(false) // never found him
    expect(verifySubmission(finish({ trail: [9, 18, 24] })).ok).toBe(false) // skipped the ranger's province
    expect(verifySubmission(finish({ trail: [...ROUTE, 3] })).ok).toBe(false) // kept flying after winning
    expect(verifySubmission(finish({ difficulty: 'hard' })).ok).toBe(false) // route too short for hard
    expect(verifySubmission(finish({ route: [18, 18, 24], trail: [18, 18, 24] })).ok).toBe(false)
    expect(verifySubmission(finish({ ms: 2_000 })).ok).toBe(false) // impossibly fast
  })
})

describe('boardName', () => {
  test('cleans names and keeps real ones', () => {
    expect(boardName('  Penélope  ')).toBe('Penélope')
    expect(boardName('Roberto')).toBe('Roberto')
    expect(boardName('   ')).toBe('amigo')
  })

  test('replaces rude names, however they are spelled', () => {
    expect(boardName('boludo')).toBe('amigo')
    expect(boardName('P u T 0')).toBe('amigo')
    expect(boardName('puuuuta')).toBe('amigo')
  })
})

test('fewest errors rank first, then the fastest', () => {
  const board = [
    { errors: 1, ms: 10 },
    { errors: 0, ms: 50 },
    { errors: 0, ms: 20 },
  ].sort(compareScores)
  expect(board).toEqual([
    { errors: 0, ms: 20 },
    { errors: 0, ms: 50 },
    { errors: 1, ms: 10 },
  ])
})

test('marks each landing of a path', async () => {
  const { trailLandings } = await import('./score-rules')
  expect(trailLandings([18, 9, 24], [18, 9, 5, 9, 24]).map((l) => l.kind)).toEqual(['right', 'right', 'wrong', 'back', 'right'])
})

test('groups wrong guesses under the stop they were looking for', async () => {
  const { pathStops } = await import('./score-rules')
  expect(pathStops([18, 9, 24], [18, 9, 5, 9, 3, 24])).toEqual([
    { code: 18, misses: [] },
    { code: 9, misses: [] },
    { code: 24, misses: [5, 3] },
  ])
})
