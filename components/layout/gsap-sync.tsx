'use client'

import { useLenis } from 'lenis/react'
import { useEffect } from 'react'
import { useTempus } from 'tempus/react'

import { FRAME_ORDER } from '@/lib/frame-order'
import { gsap, ScrollTrigger } from '@/lib/gsap'

/**
 * Hands GSAP's ticker to Tempus so tweens, Lenis and the WebGL canvas advance
 * in the same frame, in a known order (lib/frame-order.ts). Unmounting gives
 * GSAP its own ticker back, or every tween in flight would freeze.
 */
export function GsapSync() {
  useEffect(() => {
    gsap.ticker.remove(gsap.updateRoot)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.add(gsap.updateRoot)
    }
  }, [])

  // Lenis moves the page; ScrollTrigger re-reads it after Lenis wrote it.
  useLenis(() => ScrollTrigger.update())

  useTempus(({ time }) => gsap.updateRoot(time / 1000), {
    order: FRAME_ORDER.gsap,
  })

  return null
}
