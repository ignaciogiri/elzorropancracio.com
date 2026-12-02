'use client'

import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { browserStorage } from '@/lib/browser-storage'

import type { ClueBook } from '@/features/clue/types/clue'
import type { ProvinceCode } from '@/features/province/types/province'

import {
  createRoute,
  depart,
  elapsedMs,
  INITIAL_STATE,
  land,
  type GameState,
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
  best: BestScore | null

  setClueBook: (clues: ClueBook) => void
  start: (player: Player) => void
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
      best: null,

      setClueBook: (clueBook) => set({ clueBook }),

      start: (player) =>
        set({
          ...startGame(player, createRoute(Math.random), Date.now()),
          pickerOpen: false,
          selection: null,
          lineIndex: 0,
        }),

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
          const score = { errors: next.errors, ms: elapsedMs(next) }
          if (
            !best ||
            score.errors < best.errors ||
            (score.errors === best.errors && score.ms < best.ms)
          ) {
            best = score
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
      partialize: (s) => ({ best: s.best }),
      // Rehydrated from a client effect so the server render stays static.
      skipHydration: true,
    }
  )
)
