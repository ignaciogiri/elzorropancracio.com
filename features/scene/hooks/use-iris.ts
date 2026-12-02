'use client'

import { useCallback, useEffect, useRef } from 'react'

import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { gsap } from '@/lib/gsap'

/** Radius that clears every corner from the iris centre. */
function fullRadius(): number {
  return Math.hypot(window.innerWidth, window.innerHeight) * 0.62
}

/**
 * The genre's iris wipe on an element with the `.iris` style: opens on
 * mount, `closeThen(fn)` closes it and then runs `fn` (leaving the scene).
 * Reduced motion: a quick fade instead.
 */
export function useIris(onOpened?: () => void, onClosing?: () => void, onCovered?: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  const state = useRef({ radius: 0 })
  const reduced = usePrefersReducedMotion()
  const callbacks = useRef({ onOpened, onClosing, onCovered })
  callbacks.current = { onOpened, onClosing, onCovered }

  const apply = useCallback(() => {
    ref.current?.style.setProperty('--iris', `${state.current.radius}px`)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced) {
      callbacks.current.onCovered?.()
      el.style.setProperty('--iris', `${fullRadius()}px`)
      gsap.fromTo(el, { opacity: 1 }, { opacity: 0, duration: 0.35, onComplete: () => callbacks.current.onOpened?.() })
      return
    }
    // One continuous shot: close over the map (the scene is still hidden),
    // hold on black, then open on the scene.
    state.current.radius = fullRadius()
    apply()
    const timeline = gsap
      .timeline()
      .to(state.current, { radius: 0, duration: 0.55, ease: 'power2.in', onUpdate: apply })
      .call(() => callbacks.current.onCovered?.())
      .to(state.current, {
        radius: fullRadius(),
        duration: 0.85,
        delay: 0.25,
        ease: 'power2.out',
        onUpdate: apply,
        onComplete: () => callbacks.current.onOpened?.(),
      })
    return () => {
      timeline.kill()
    }
  }, [apply, reduced])

  const closeThen = useCallback(
    (fn: () => void) => {
      const el = ref.current
      callbacks.current.onClosing?.()
      if (!el) return fn()
      if (reduced) {
        gsap.to(el, { opacity: 1, duration: 0.25, onComplete: fn })
        return
      }
      gsap.killTweensOf(state.current)
      gsap.to(state.current, {
        radius: 0,
        duration: 0.7,
        ease: 'power2.in',
        onUpdate: apply,
        onComplete: fn,
      })
    },
    [apply, reduced]
  )

  return { ref, closeThen }
}
