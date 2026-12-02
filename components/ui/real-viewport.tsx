'use client'

import { useWindowSize } from 'hamo'
import { useEffect } from 'react'

/**
 * Sets `--scrollbar-width` on <html>, re-measured on resize (satus). Viewport
 * units stay native (`dvh`/`svh`). Render once at the root.
 */
export function RealViewport() {
  const { width } = useWindowSize()

  useEffect(() => {
    if (width === undefined) return
    const outer = document.createElement('div')
    outer.style.cssText = 'visibility:hidden;overflow:scroll;position:absolute'
    document.body.appendChild(outer)
    const inner = document.createElement('div')
    outer.appendChild(inner)
    const scrollbarWidth = outer.offsetWidth - inner.offsetWidth
    outer.remove()
    document.documentElement.style.setProperty(
      '--scrollbar-width',
      `${scrollbarWidth}px`
    )
  }, [width])

  return null
}
