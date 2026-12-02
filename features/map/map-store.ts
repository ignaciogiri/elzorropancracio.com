'use client'

import { create } from 'zustand'

import type { ProvinceCode } from '@/features/province/types/province'

/** Pointer state shared by the 3D board and the DOM province list. */
interface MapStore {
  hovered: ProvinceCode | null
  setHovered: (code: ProvinceCode | null) => void
  /** False until the WebGL world has drawn its first frame. */
  ready: boolean
  setReady: (ready: boolean) => void
  /**
   * True while the 2D adventure scene fully covers the screen: the world can
   * pause rendering and skip the stop diorama.
   */
  sceneCovering: boolean
  setSceneCovering: (covering: boolean) => void
}

export const useMap = create<MapStore>()((set) => ({
  hovered: null,
  setHovered: (hovered) => set({ hovered }),
  ready: false,
  setReady: (ready) => set({ ready }),
  sceneCovering: false,
  setSceneCovering: (sceneCovering) => set({ sceneCovering }),
}))
