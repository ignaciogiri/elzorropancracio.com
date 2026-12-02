'use client'

import { useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { useTempus } from 'tempus/react'

import { FRAME_ORDER } from '@/lib/frame-order'

import { useMap } from '../map-store'

/**
 * Advances the R3F loop (the Canvas uses `frameloop="never"`) from Tempus,
 * after Lenis and GSAP have written this frame's state (lib/frame-order.ts).
 * A hidden tab, or a map hidden under a full-screen scene, draws nothing.
 */
export function WorldRaf() {
  const advance = useThree((state) => state.advance)
  const drewFirstFrame = useRef(false)

  useTempus(
    ({ time }) => {
      if (document.hidden) return
      // A full-screen scene covers the map: skip drawing to save the GPU.
      const map = useMap.getState()
      if ('sceneCovering' in map && map.sceneCovering === true) return
      advance(time / 1000)
      if (!drewFirstFrame.current) {
        drewFirstFrame.current = true
        useMap.getState().setReady(true)
      }
    },
    { order: FRAME_ORDER.webgl }
  )

  return null
}
