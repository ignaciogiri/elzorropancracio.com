import { z } from 'zod'

import {
  type Avatar,
  DEFAULT_PLAYER_NAME,
  DIFFICULTIES,
  type Difficulty,
  depart,
  land,
  ROUTE_LENGTHS,
  sanitizeName,
  startGame,
} from '@/features/game/game-logic'
import { isProvinceCode, PROVINCE_COUNT } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'

/** How many finishes each difficulty's board shows. */
export const BOARD_SIZE = 10

/** A finished game as the board shows it. */
export interface ScoreEntry {
  id: string
  name: string
  avatar: Avatar
  difficulty: Difficulty
  errors: number
  ms: number
  route: ProvinceCode[]
  trail: ProvinceCode[]
  createdAt: Date
}

export type Scoreboard = Record<Difficulty, ScoreEntry[]>

const province = z.number().int().min(1).max(PROVINCE_COUNT)

/** What the browser sends when Pancracio is found. */
export const scoreSubmissionSchema = z.object({
  name: z.string().max(64),
  avatar: z.enum(['boy', 'girl']),
  difficulty: z.enum(DIFFICULTIES),
  errors: z.number().int().min(0).max(500),
  ms: z.number().int().min(0),
  route: z.array(province).min(1).max(PROVINCE_COUNT),
  trail: z.array(province).min(1).max(500),
})

export type ScoreSubmission = z.infer<typeof scoreSubmissionSchema>

/** No one finds Pancracio faster than this per stop: below it, it's a forged score. */
const MIN_MS_PER_STOP = 4_000
/** A game left open for a day isn't a time worth ranking. */
const MAX_MS = 24 * 60 * 60 * 1_000

/**
 * Words a kid's name on a public board can't contain (Argentine Spanish and
 * English; none that hide inside common names, like "pene" in Penélope).
 * Matched with accents, spaces, digits-for-letters and repeated letters
 * folded away, so "P u t 0" and "puuuta" are caught too.
 */
const BLOCKED = [
  'boludo', 'bolud', 'pelotud', 'forro', 'puto', 'puta', 'trola', 'mierda', 'concha', 'pija', 'verga',
  'choto', 'chota', 'orto', 'culo', 'garch', 'cogi', 'coger', 'sexo', 'vagina', 'nazi',
  'hitler', 'fuck', 'shit', 'bitch', 'dick', 'pussy', 'cunt', 'nigg', 'porn', 'idiota', 'imbecil', 'tarado',
  'mogolico',
]

function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/[^a-zñ]/g, '')
    .replace(/(.)\1+/g, '$1')
}

/** The name as the board shows it: cleaned, and the default for empty or rude ones. */
export function boardName(raw: string): string {
  const name = sanitizeName(raw)
  if (!name) return DEFAULT_PLAYER_NAME
  const folded = fold(name)
  return BLOCKED.some((word) => folded.includes(fold(word))) ? DEFAULT_PLAYER_NAME : name
}

/**
 * Checks a finish by replaying it through the game's own rules: the route
 * must fit the difficulty, every landing must be a flight the game allows,
 * the last one must find Pancracio, and the errors must be the ones the
 * replay counts. The time can't be checked, only kept within reason.
 */
export function verifySubmission(submission: ScoreSubmission): { ok: true; name: string } | { ok: false; reason: string } {
  const { route, trail, difficulty, errors, ms } = submission
  if (route.length !== ROUTE_LENGTHS[difficulty]) return { ok: false, reason: 'route-length' }
  if (new Set(route).size !== route.length) return { ok: false, reason: 'route-repeats' }
  if (ms < MIN_MS_PER_STOP * route.length || ms > MAX_MS) return { ok: false, reason: 'time' }

  let state = startGame({ name: submission.name, avatar: submission.avatar }, route.filter(isProvinceCode), 0)
  for (const code of trail) {
    if (state.phase === 'won') return { ok: false, reason: 'trail-continues' }
    const flying = depart(state, code as ProvinceCode)
    if (flying.phase !== 'flying') return { ok: false, reason: 'illegal-flight' }
    state = land(flying, { clues: {}, random: () => 0, now: 0 })
  }
  if (state.phase !== 'won') return { ok: false, reason: 'not-won' }
  if (state.errors !== errors) return { ok: false, reason: 'errors' }

  return { ok: true, name: boardName(submission.name) }
}

/** Fewest errors first, then fastest. */
export function compareScores(a: Pick<ScoreEntry, 'errors' | 'ms'>, b: Pick<ScoreEntry, 'errors' | 'ms'>): number {
  return a.errors - b.errors || a.ms - b.ms
}

export type Landing = { code: ProvinceCode; kind: 'right' | 'wrong' | 'back' }

/** Each landing of a finished game: on the trail, a wrong guess, or the flight back after one. */
export function trailLandings(route: ProvinceCode[], trail: ProvinceCode[]): Landing[] {
  let state = startGame({ name: '', avatar: 'girl' }, route, 0)
  return trail.map((code) => {
    const step = state.step
    const flying = depart(state, code)
    state = flying.phase === 'flying' ? land(flying, { clues: {}, random: () => 0, now: 0 }) : state
    const kind = state.phase === 'wrong' ? 'wrong' : state.step > step ? 'right' : 'back'
    return { code, kind }
  })
}

/** The stops of a finished game, each with the wrong guesses made on the way to it. */
export function pathStops(route: ProvinceCode[], trail: ProvinceCode[]): { code: ProvinceCode; misses: ProvinceCode[] }[] {
  const stops: { code: ProvinceCode; misses: ProvinceCode[] }[] = []
  let misses: ProvinceCode[] = []
  for (const landing of trailLandings(route, trail)) {
    if (landing.kind === 'wrong') misses.push(landing.code)
    if (landing.kind === 'right') {
      stops.push({ code: landing.code, misses })
      misses = []
    }
  }
  return stops
}
