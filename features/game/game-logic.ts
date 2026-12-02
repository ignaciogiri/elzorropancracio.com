import { getProvince, PROVINCE_COUNT } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'

import type { ClueBook } from '@/features/clue/types/clue'

/**
 * Pure rules of "Where is Pancracio the fox?", ported from the 2011
 * `inicio.php` / `juego.php`:
 *
 * - The route has 8 different provinces. The ranger sends you to the first.
 * - Arriving at the right province: the local animal gives a clue about the
 *   next one. Arriving at the 8th: you found Pancracio.
 * - Arriving anywhere else: +1 error, and you try again from there (the 2011
 *   game forced a trip back to the last right province; that rule is gone).
 *
 * Randomness and time are always passed in, so every function is testable.
 */

export const ROUTE_LENGTH = 8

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

/** 8 distinct provinces, uniformly shuffled (partial Fisher–Yates). */
export function createRoute(random: RandomSource): ProvinceCode[] {
  const pool = Array.from(
    { length: PROVINCE_COUNT },
    (_, i) => (i + 1) as ProvinceCode
  )
  for (let i = 0; i < ROUTE_LENGTH; i++) {
    const j = i + Math.floor(random() * (pool.length - i))
    const a = pool[i]
    const b = pool[j]
    if (a === undefined || b === undefined) break
    pool[i] = b
    pool[j] = a
  }
  return pool.slice(0, ROUTE_LENGTH)
}

export function sanitizeName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, 24)
}

export function startGame(
  player: Player,
  route: ProvinceCode[],
  now: number
): GameState {
  if (route.length !== ROUTE_LENGTH) {
    throw new Error(`A route needs ${ROUTE_LENGTH} provinces`)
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
    if (step === ROUTE_LENGTH - 1) {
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

  return { ...landed, phase: 'wrong', errors: state.errors + 1 }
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
