'use client'

import { useEffect, useEffectEvent } from 'react'

/** Keys that hurry the dialogue along, like a click. */
const KEYS = new Set([' ', 'Enter', 'Escape'])

/**
 * Space, Enter or Escape: show the whole line at once, then (pressed again)
 * go on to the next. Escape is left alone while a dialog is open (the rules,
 * the notebook, the Ficha), where it closes that instead.
 *
 * The listener is attached once; React's `useEffectEvent` lets it call the
 * latest `next` without re-subscribing on every render.
 */
export function useDialogueKeys(next: () => void) {
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (!KEYS.has(event.key) || event.defaultPrevented) return
    if (event.key !== 'Escape' && event.target instanceof HTMLButtonElement) return
    if (event.key === 'Escape' && document.querySelector('[role="dialog"], [role="alertdialog"]')) return
    event.preventDefault()
    next()
  })
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
}
