'use client'

import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { browserStorage } from '@/lib/browser-storage'

export type AudioSettingKey = 'music' | 'sfx' | 'voice'

interface AudioSettings {
  music: boolean
  sfx: boolean
  voice: boolean
  toggle: (key: AudioSettingKey) => void
  setSetting: (key: AudioSettingKey, value: boolean) => void
}

export const useAudioSettings = create<AudioSettings>()(
  persist(
    (set) => ({
      music: true,
      sfx: true,
      voice: true,
      toggle: (key) => set((state) => ({ [key]: !state[key] })),
      setSetting: (key, value) => set({ [key]: value }),
    }),
    {
      name: 'pancracio:audio',
      storage: createJSONStorage(browserStorage),
      partialize: ({ music, sfx, voice }) => ({ music, sfx, voice }),
      // Rehydrated from a client effect so the server render stays static.
      skipHydration: true,
    }
  )
)

/** Loads the saved toggles. Call once from a client effect; repeat calls are harmless. */
export function rehydrate(): void {
  void useAudioSettings.persist.rehydrate()
}
