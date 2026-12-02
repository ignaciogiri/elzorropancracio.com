'use client'

import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { browserStorage } from '@/lib/browser-storage'

import type { ClueBook } from '@/features/clue/types/clue'
import type { ProvinceCode } from '@/features/province/types/province'

import {
  changeDifficulty,
  createRoute,
  DEFAULT_DIFFICULTY,
  type Difficulty,
  difficultyOf,
  depart,
  elapsedMs,
  INITIAL_STATE,
  isDifficulty,
  land,
  type GameState,
  ROUTE_LENGTHS,
  type Player,
  startGame,
} from './game-logic'

export interface BestScore {
  errors: number
  ms: number
}

interface GameStore extends GameState {
  /** Clues from the database (or the 2011 defaults), set once by the page. */
  clueBook: ClueBook
  /** The "where to?" picker over the 3D map. */
  pickerOpen: boolean
  /** Province highlighted in the picker, before confirming the flight. */
  selection: ProvinceCode | null
  /** Which line of the current stop's dialogue is showing. */
  lineIndex: number
  /** How long the next trail is; remembered between games. */
  difficulty: Difficulty
  /** Best finish at each difficulty: a short trail isn't compared with a long one. */
  best: Partial<Record<Difficulty, BestScore>>

  setClueBook: (clues: ClueBook) => void
  start: (player: Player) => void
  /** Picks the difficulty; the game being briefed (before its first flight) follows. */
  setDifficulty: (difficulty: Difficulty) => void
  openPicker: () => void
  closePicker: () => void
  select: (code: ProvinceCode | null) => void
  flyTo: (code: ProvinceCode) => void
  /** Called by the 3D world when the plane touches down. */
  landed: () => void
  nextLine: () => void
  /** Writes an extra hint into the notebook (heard at the current stop). */
  noteHint: (clue: string) => void
  quit: () => void
}

export const useGame = create<GameStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,
      clueBook: {},
      pickerOpen: false,
      selection: null,
      lineIndex: 0,
      difficulty: DEFAULT_DIFFICULTY,
      best: {},

      setClueBook: (clueBook) => set({ clueBook }),

      start: (player) =>
        set({
          ...startGame(player, createRoute(Math.random, ROUTE_LENGTHS[get().difficulty]), Date.now()),
          pickerOpen: false,
          selection: null,
          lineIndex: 0,
        }),

      setDifficulty: (difficulty) => {
        const state = get()
        set({ ...changeDifficulty(state, difficulty, Math.random), difficulty })
      },

      openPicker: () => set({ pickerOpen: true, selection: null }),
      closePicker: () => set({ pickerOpen: false, selection: null }),
      select: (selection) => set({ selection }),

      flyTo: (code) => {
        const next = depart(get(), code)
        if (next.phase !== 'flying') return
        set({ ...next, pickerOpen: false, selection: null, lineIndex: 0 })
      },

      landed: () => {
        const state = get()
        const next = land(state, {
          clues: state.clueBook,
          random: Math.random,
          now: Date.now(),
        })
        let best = state.best
        if (next.phase === 'won') {
          const level = difficultyOf(next)
          const score = { errors: next.errors, ms: elapsedMs(next) }
          const record = best[level]
          if (
            !record ||
            score.errors < record.errors ||
            (score.errors === record.errors && score.ms < record.ms)
          ) {
            best = { ...best, [level]: score }
          }
        }
        set({ ...next, lineIndex: 0, best })
      },

      nextLine: () => set((s) => ({ lineIndex: s.lineIndex + 1 })),

      noteHint: (clue) =>
        set((s) => {
          if (!s.location || s.notebook.some((n) => n.at === s.location && n.clue === clue)) return s
          return { notebook: [...s.notebook, { at: s.location, clue }] }
        }),

      quit: () =>
        set({
          ...INITIAL_STATE,
          pickerOpen: false,
          selection: null,
          lineIndex: 0,
        }),
    }),
    {
      name: 'pancracio:records',
      storage: createJSONStorage(browserStorage),
      partialize: (s) => ({ best: s.best, difficulty: s.difficulty }),
      // v0 kept one best score, from the days every trail had 8 stops: hard.
      version: 1,
      migrate: (persisted, version) => {
        const saved = (persisted ?? {}) as { best?: unknown; difficulty?: unknown }
        const difficulty = isDifficulty(saved.difficulty) ? saved.difficulty : DEFAULT_DIFFICULTY
        if (version === 0) {
          const old = saved.best as BestScore | null | undefined
          return { difficulty, best: old ? { hard: old } : {} }
        }
        return { difficulty, best: (saved.best ?? {}) as Partial<Record<Difficulty, BestScore>> }
      },
      // Rehydrated from a client effect so the server render stays static.
      skipHydration: true,
    }
  )
)
