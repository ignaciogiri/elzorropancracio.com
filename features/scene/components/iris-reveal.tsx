'use client'

import { useEffect, useRef } from 'react'

import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { gsap } from '@/lib/gsap'

import './scene.css'

/**
 * After a scene irises closed, the map behind it irises open: the same black
 * sheet, its hole growing from the centre. Calls `onDone` when fully open.
 */
export function IrisReveal({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const full = Math.hypot(window.innerWidth, window.innerHeight) * 0.62
    if (reduced) {
      el.style.setProperty('--iris', `${full}px`)
      const fade = gsap.fromTo(el, { opacity: 1 }, { opacity: 0, duration: 0.3, onComplete: onDone })
      return () => {
        fade.kill()
      }
    }
    const state = { radius: 0 }
    el.style.setProperty('--iris', '0px')
    const tween = gsap.to(state, {
      radius: full,
      duration: 0.8,
      delay: 0.1,
      ease: 'power2.out',
      onUpdate: () => el.style.setProperty('--iris', `${state.radius}px`),
      onComplete: onDone,
    })
    return () => {
      tween.kill()
    }
  }, [onDone, reduced])

  return <div ref={ref} aria-hidden className="scene-iris z-30" />
}
