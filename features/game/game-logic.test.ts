import { describe, expect, test } from 'bun:test'

import type { ProvinceCode } from '@/features/province/types/province'

import {
  allowedDestinations,
  createRoute,
  depart,
  elapsedMs,
  formatDuration,
  type GameState,
  land,
  pickClue,
  ROUTE_LENGTH,
  sanitizeName,
  starsFor,
  startGame,
} from './game-logic'

/** Deterministic PRNG (mulberry32) so routes are reproducible. */
function seeded(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const ROUTE: ProvinceCode[] = [18, 9, 24, 1, 6, 13, 21, 5]
const context = { clues: {}, random: () => 0, now: 5_000 }

function fly(state: GameState, code: ProvinceCode): GameState {
  return land(depart(state, code), context)
}

function newGame(): GameState {
  return startGame({ name: '  Juana  ', avatar: 'girl' }, ROUTE, 1_000)
}

describe('createRoute', () => {
  test('has 8 distinct valid provinces', () => {
    for (let seed = 0; seed < 200; seed++) {
      const route = createRoute(seeded(seed))
      expect(route).toHaveLength(ROUTE_LENGTH)
      expect(new Set(route).size).toBe(ROUTE_LENGTH)
      for (const code of route) {
        expect(code).toBeGreaterThanOrEqual(1)
        expect(code).toBeLessThanOrEqual(24)
      }
    }
  })

  test('reaches every province across seeds', () => {
    const seen = new Set<number>()
    for (let seed = 0; seed < 300; seed++) for (const c of createRoute(seeded(seed))) seen.add(c)
    expect(seen.size).toBe(24)
  })
})

describe('a game', () => {
  test('starts at the briefing with a sanitized name', () => {
    const game = newGame()
    expect(game.phase).toBe('briefing')
    expect(game.player?.name).toBe('Juana')
    expect(allowedDestinations(game)).toEqual([18])
  })

  test('an empty name falls back to the default', () => {
    expect(startGame({ name: '   ', avatar: 'boy' }, ROUTE, 0).player?.name).toBe('amigo')
    expect(sanitizeName('a'.repeat(40))).toHaveLength(24)
  })

  test('the briefing only lets you fly to the first province', () => {
    const game = newGame()
    expect(depart(game, 9)).toBe(game)
    expect(depart(game, 18).phase).toBe('flying')
  })

  test('a right guess gives the clue for the next province', () => {
    const game = fly(newGame(), 18)
    expect(game.phase).toBe('clue')
    expect(game.step).toBe(0)
    expect(game.location).toBe(18)
    // Jujuy's original clue, said in Mendoza.
    expect(game.currentClue).toBe('Quería conocer la Quebrada de Humahuaca.')
    expect(game.notebook).toEqual([{ at: 18, clue: game.currentClue ?? '' }])
  })

  test('a wrong guess costs an error, then you can try anywhere', () => {
    let game = fly(newGame(), 18)
    game = fly(game, 2)
    expect(game.phase).toBe('wrong')
    expect(game.errors).toBe(1)
    // No forced trip back: every province but this one is allowed.
    expect(allowedDestinations(game)).toHaveLength(23)
    expect(allowedDestinations(game)).not.toContain(2)
    // The clue to follow is still the one heard in Mendoza.
    expect(game.currentClue).toBe('Quería conocer la Quebrada de Humahuaca.')

    // Flying straight to the right province from the wrong one works.
    game = fly(game, 9)
    expect(game.phase).toBe('clue')
    expect(game.step).toBe(1)
    expect(game.errors).toBe(1)
  })

  test('going back to the last right province still repeats its clue', () => {
    let game = fly(newGame(), 18)
    game = fly(game, 2)
    game = fly(game, 18)
    expect(game.phase).toBe('clue')
    expect(game.step).toBe(0)
    expect(game.notebook).toHaveLength(1)
    expect(game.trail).toEqual([18, 2, 18])
  })

  test('you cannot fly to where you are', () => {
    const game = fly(newGame(), 18)
    expect(allowedDestinations(game)).not.toContain(18)
    expect(allowedDestinations(game)).toHaveLength(23)
  })

  test('the 8th province wins', () => {
    let game = newGame()
    for (const code of ROUTE) game = fly(game, code)
    expect(game.phase).toBe('won')
    expect(game.step).toBe(7)
    expect(game.finishedAt).toBe(5_000)
    expect(elapsedMs(game)).toBe(4_000)
    expect(game.notebook).toHaveLength(7)
  })

  test('landing outside a flight changes nothing', () => {
    const game = newGame()
    expect(land(game, context)).toBe(game)
  })
})

describe('clues', () => {
  test('picks among stored clues, falling back to the 2011 one', () => {
    const clues = { 1: ['a', 'b', 'c'] }
    expect(pickClue(clues, 1, () => 0.99)).toBe('c')
    expect(pickClue(clues, 1, () => 0)).toBe('a')
    expect(pickClue({}, 1, () => 0)).toBe('Me dijo que quería conocer la Casa Rosada.')
    expect(pickClue({ 1: [] }, 1, () => 0)).toBe('Me dijo que quería conocer la Casa Rosada.')
  })
})

describe('scoring', () => {
  test('stars', () => {
    expect(starsFor(0)).toBe(3)
    expect(starsFor(2)).toBe(2)
    expect(starsFor(3)).toBe(1)
  })

  test('duration format', () => {
    expect(formatDuration(0)).toBe('0:00')
    expect(formatDuration(65_400)).toBe('1:05')
  })
})

describe('wrong stops remind you of the clue', () => {
  test('the kid reads the clue back last, so it stays on screen', async () => {
    const { stopDialogue } = await import('./game-dialogue')
    let game = fly(newGame(), 18)
    game = fly(game, 2)
    const lines = stopDialogue(game)
    expect(lines.at(-1)?.speaker).toBe('kid')
    expect(lines.at(-1)?.text).toContain('Quería conocer la Quebrada de Humahuaca.')
  })
})
