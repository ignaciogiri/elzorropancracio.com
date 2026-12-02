import { getProvince, PROVINCE_COUNT } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'

import type { ClueBook } from '@/features/clue/types/clue'

/**
 * Pure rules of "Where is Pancracio the fox?", ported from the 2011
 * `inicio.php` / `juego.php`:
 *
 * - The route has 3, 5 or 8 different provinces, by difficulty (the 2011
 *   game always had 8, now the hard one). The ranger sends you to the first.
 * - Arriving at the right province: the local animal gives a clue about the
 *   next one. Arriving at the last: you found Pancracio.
 * - Arriving anywhere else: +1 error, and you try again from there (the 2011
 *   game forced a trip back to the last right province; that rule is gone).
 *
 * Randomness and time are always passed in, so every function is testable.
 */

export type Difficulty = 'easy' | 'normal' | 'hard'

export const DIFFICULTIES = ['easy', 'normal', 'hard'] as const satisfies readonly Difficulty[]

/** Stops on the trail for each difficulty, Pancracio's own included. */
export const ROUTE_LENGTHS = { easy: 3, normal: 5, hard: 8 } as const satisfies Record<Difficulty, number>

export const DEFAULT_DIFFICULTY: Difficulty = 'normal'

export function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === 'string' && (DIFFICULTIES as readonly string[]).includes(value)
}

/** The difficulty a game is played at, read from the length of its route. */
export function difficultyOf(state: Pick<GameState, 'route'>): Difficulty {
  return DIFFICULTIES.find((d) => ROUTE_LENGTHS[d] === state.route.length) ?? DEFAULT_DIFFICULTY
}

/** Shown when the player leaves the name empty (player-facing, Spanish). */
export const DEFAULT_PLAYER_NAME = 'amigo'

export type Avatar = 'boy' | 'girl'

export type Phase =
  /** Landing page, no game yet. */
  | 'idle'
  /** The ranger explains where Pancracio was last seen. */
  | 'briefing'
  /** The paper plane is in the air. */
  | 'flying'
  /** At a correct province: an animal gives a clue. */
  | 'clue'
  /** At a wrong province: the animal sends you back. */
  | 'wrong'
  /** Found Pancracio. */
  | 'won'

export interface Player {
  name: string
  avatar: Avatar
}

export interface NotebookEntry {
  /** Where the clue was heard. */
  at: ProvinceCode
  clue: string
}

export interface GameState {
  phase: Phase
  player: Player | null
  route: ProvinceCode[]
  /** Index in `route` of the last province reached on the right trail; -1 before the first. */
  step: number
  location: ProvinceCode | null
  /** Set while flying. */
  destination: ProvinceCode | null
  /** Phase before take-off, so a return flight can be told from a new guess. */
  departedFrom: Phase | null
  errors: number
  /** Every province landed on, in order (for the trail on the map). */
  trail: ProvinceCode[]
  notebook: NotebookEntry[]
  /** The clue the current animal is saying (phase `clue`). */
  currentClue: string | null
  startedAt: number | null
  finishedAt: number | null
}

export const INITIAL_STATE: GameState = {
  phase: 'idle',
  player: null,
  route: [],
  step: -1,
  location: null,
  destination: null,
  departedFrom: null,
  errors: 0,
  trail: [],
  notebook: [],
  currentClue: null,
  startedAt: null,
  finishedAt: null,
}

export type RandomSource = () => number

/** `length` distinct provinces from `pool`, uniformly shuffled (partial Fisher–Yates). */
function drawProvinces(pool: ProvinceCode[], length: number, random: RandomSource): ProvinceCode[] {
  const drawn = [...pool]
  for (let i = 0; i < length; i++) {
    const j = i + Math.floor(random() * (drawn.length - i))
    const a = drawn[i]
    const b = drawn[j]
    if (a === undefined || b === undefined) break
    drawn[i] = b
    drawn[j] = a
  }
  return drawn.slice(0, length)
}

const ALL_PROVINCES = Array.from({ length: PROVINCE_COUNT }, (_, i) => (i + 1) as ProvinceCode)

/** A route of distinct provinces, uniformly shuffled. */
export function createRoute(random: RandomSource, length: number = ROUTE_LENGTHS[DEFAULT_DIFFICULTY]): ProvinceCode[] {
  return drawProvinces(ALL_PROVINCES, length, random)
}

/**
 * The same route made shorter or longer. Its start never changes, so the
 * ranger's directions stay right: a shorter trail ends sooner, a longer one
 * goes on to new provinces.
 */
export function resizeRoute(route: ProvinceCode[], length: number, random: RandomSource): ProvinceCode[] {
  if (length <= route.length) return route.slice(0, length)
  const unused = ALL_PROVINCES.filter((code) => !route.includes(code))
  return [...route, ...drawProvinces(unused, length - route.length, random)]
}

/**
 * Switches the game being briefed to another difficulty. Only before the
 * first flight: after that the trail is already being followed.
 */
export function changeDifficulty(state: GameState, difficulty: Difficulty, random: RandomSource): GameState {
  if (!canChangeDifficulty(state)) return state
  return { ...state, route: resizeRoute(state.route, ROUTE_LENGTHS[difficulty], random) }
}

export function canChangeDifficulty(state: Pick<GameState, 'phase'>): boolean {
  return state.phase === 'briefing'
}

export function sanitizeName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, 24)
}

export function startGame(
  player: Player,
  route: ProvinceCode[],
  now: number
): GameState {
  if (!DIFFICULTIES.some((d) => ROUTE_LENGTHS[d] === route.length)) {
    throw new Error(`A route needs ${DIFFICULTIES.map((d) => ROUTE_LENGTHS[d]).join(', ')} provinces`)
  }
  if (new Set(route).size !== route.length) {
    throw new Error('A route never repeats a province')
  }
  return {
    ...INITIAL_STATE,
    phase: 'briefing',
    player: { ...player, name: sanitizeName(player.name) || DEFAULT_PLAYER_NAME },
    route,
    startedAt: now,
  }
}

/** The province the trail continues to. */
export function nextOnRoute(state: GameState): ProvinceCode | null {
  return state.route[state.step + 1] ?? null
}

/**
 * A province Pancracio will reach later on (beyond the next stop): landing
 * there is early, not wrong. No error, no cross; he just isn't there yet.
 */
export function isAheadOnRoute(state: Pick<GameState, 'route' | 'step'>, code: ProvinceCode): boolean {
  return state.route.indexOf(code) > state.step + 1
}

/** Where a wrong guess sends you back to. */
export function lastRightProvince(state: GameState): ProvinceCode | null {
  return state.route[state.step] ?? null
}

/** Which provinces the player may fly to right now. */
export function allowedDestinations(state: GameState): ProvinceCode[] {
  switch (state.phase) {
    case 'briefing': {
      const first = state.route[0]
      return first ? [first] : []
    }
    case 'wrong':
    case 'clue':
      return Array.from(
        { length: PROVINCE_COUNT },
        (_, i) => (i + 1) as ProvinceCode
      ).filter((code) => code !== state.location)
    default:
      return []
  }
}

export function canFlyTo(state: GameState, code: ProvinceCode): boolean {
  return allowedDestinations(state).includes(code)
}

export function depart(state: GameState, code: ProvinceCode): GameState {
  if (!canFlyTo(state, code)) return state
  return {
    ...state,
    phase: 'flying',
    destination: code,
    departedFrom: state.phase,
  }
}

/** Picks one of the clues stored for a province, falling back to the original one. */
export function pickClue(
  clues: ClueBook,
  code: ProvinceCode,
  random: RandomSource
): string {
  const options = clues[code]
  if (options && options.length > 0) {
    return options[Math.floor(random() * options.length)] ?? options[0] ?? ''
  }
  return getProvince(code).clue
}

export function land(
  state: GameState,
  context: { clues: ClueBook; random: RandomSource; now: number }
): GameState {
  const code = state.destination
  if (state.phase !== 'flying' || code === null) return state

  const landed: GameState = {
    ...state,
    location: code,
    destination: null,
    departedFrom: null,
    trail: [...state.trail, code],
  }

  // Flying back after a wrong guess: the trail picks up where it was.
  if (state.departedFrom === 'wrong' && code === lastRightProvince(state)) {
    return { ...landed, phase: 'clue' }
  }

  if (code === nextOnRoute(state)) {
    const step = state.step + 1
    if (step === state.route.length - 1) {
      return {
        ...landed,
        step,
        phase: 'won',
        currentClue: null,
        finishedAt: context.now,
      }
    }
    const upcoming = state.route[step + 1]
    const clue = upcoming
      ? pickClue(context.clues, upcoming, context.random)
      : ''
    return {
      ...landed,
      step,
      phase: 'clue',
      currentClue: clue,
      notebook: [...state.notebook, { at: code, clue }],
    }
  }

  // Off the trail. Too early on his route doesn't count as a mistake.
  return { ...landed, phase: 'wrong', errors: isAheadOnRoute(state, code) ? state.errors : state.errors + 1 }
}

/** 3 stars with no mistakes, 2 with up to 2, otherwise 1. */
export function starsFor(errors: number): 1 | 2 | 3 {
  if (errors === 0) return 3
  if (errors <= 2) return 2
  return 1
}

export function elapsedMs(state: GameState): number {
  if (state.startedAt === null) return 0
  return (state.finishedAt ?? state.startedAt) - state.startedAt
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}
