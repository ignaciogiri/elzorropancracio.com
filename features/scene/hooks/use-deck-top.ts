'use client'

import { type RefObject, useEffect } from 'react'

/**
 * Keeps `--deck-top` on `scope` up to date: the distance in px from the
 * bottom of the viewport to the top of the dialogue deck's visible content
 * (the line or the choices). On phones the characters stand on that line, so
 * they sit right above whatever is being said, however tall it is.
 *
 * `slot` wraps the deck (`display: contents`); its first child is the deck,
 * whose children are the visible blocks. `mounted` changes when the deck may
 * have appeared or been replaced (the scene renders nothing until it has a
 * place), so the observers attach to the live element.
 */
export function useDeckTop(
  scope: RefObject<HTMLElement | null>,
  slot: RefObject<HTMLElement | null>,
  mounted: unknown
) {
  useEffect(() => {
    const root = scope.current
    const deck = slot.current?.firstElementChild
    if (!root || !deck) return

    const measure = () => {
      let top = Infinity
      for (const child of deck.children) {
        const rect = child.getBoundingClientRect()
        if (rect.height > 0) top = Math.min(top, rect.top)
      }
      if (top === Infinity) top = deck.getBoundingClientRect().bottom
      root.style.setProperty('--deck-top', `${Math.round(window.innerHeight - top)}px`)
    }

    const resize = new ResizeObserver(measure)
    const watch = () => {
      resize.disconnect()
      resize.observe(deck)
      for (const child of deck.children) resize.observe(child)
      measure()
    }
    // Lines and choices swap in and out: re-observe whatever is there now.
    const mutations = new MutationObserver(watch)
    mutations.observe(deck, { childList: true })
    window.addEventListener('resize', measure)
    watch()

    return () => {
      resize.disconnect()
      mutations.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [scope, slot, mounted])
}

/*
 * Phone placement for whatever stands on the deck. Each keeps a steady size
 * and stands on --deck-top, gliding as the dialogue grows or shrinks; when
 * space runs out it stops below --headroom (set by the scene: the title or
 * the HUD) and the deck's dark fade covers its feet instead.
 */
/** A full-height character (1:2 box). */
export const STAND_ON_DECK =
  '[--h:min(38dvh,82vw,360px)] max-md:h-(--h) max-md:bottom-[min(calc(var(--deck-top,46dvh)+4px),calc(100dvh-var(--h)-var(--headroom)))] max-md:transition-[bottom] max-md:duration-500 max-md:ease-out'
/** The animal's photo card (4:3 plus its ribbon), a little above the line. */
export const CARD_ON_DECK =
  '[--w:min(48vw,30dvh,280px)] max-md:w-(--w) max-md:bottom-[min(calc(var(--deck-top,46dvh)+2.5rem),calc(100dvh-var(--w)*0.82-var(--headroom)))] max-md:transition-[bottom] max-md:duration-500 max-md:ease-out'
