'use client'

import { cn } from 'cn'
import { useIntersectionObserver, useResizeObserver } from 'hamo'
import { useLenis } from 'lenis/react'
import { type HTMLAttributes, useId, useRef } from 'react'
import { useTempus } from 'tempus/react'

import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { FRAME_ORDER } from '@/lib/frame-order'
import { modulo } from '@/lib/utils/math'

import s from './marquee.module.css'

function getHash(input: string) {
  let hash = 0
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i)
    hash |= 0
  }
  return hash
}

interface MarqueeProps extends HTMLAttributes<HTMLElement> {
  repeat?: number
  speed?: number
  scrollVelocity?: boolean
  reversed?: boolean
  pauseOnHover?: boolean
}

/** Infinite marquee that speeds up with Lenis scroll velocity (satus). */
export function Marquee({
  children,
  className,
  repeat = 2,
  speed = 1,
  scrollVelocity = true,
  reversed = false,
  pauseOnHover = false,
  onPointerEnter,
  onPointerLeave,
  ...props
}: MarqueeProps) {
  const [setRectRef, getEntry] = useResizeObserver({ lazy: true })
  const id = useId()
  const elementsRef = useRef<(HTMLDivElement | undefined)[]>([])
  const transformRef = useRef(getHash(id) % 10000)
  const isHovered = useRef(false)
  const [setIntersectionRef, intersection] = useIntersectionObserver()
  const lenis = useLenis()
  const prefersReducedMotion = usePrefersReducedMotion()

  useTempus(
    ({ deltaTime }) => {
      const entry = getEntry()
      if (prefersReducedMotion) return
      if (!intersection?.isIntersecting) return
      if (pauseOnHover && isHovered.current) return
      const width = entry?.borderBoxSize[0]?.inlineSize
      if (!width) return

      const velocity = 1 + Math.abs((scrollVelocity ? (lenis?.velocity ?? 0) : 0) / 5)
      const offset = deltaTime * (speed * 0.1 * velocity)
      transformRef.current += reversed ? -offset : offset
      transformRef.current = modulo(transformRef.current, width)

      for (const node of elementsRef.current) {
        if (!node) continue
        node.style.transform = `translate3d(${-transformRef.current}px,0,0)`
      }
    },
    { order: FRAME_ORDER.marquee }
  )

  return (
    <section
      ref={setIntersectionRef}
      className={cn(className, s.marquee)}
      aria-live="off"
      onPointerEnter={(e) => {
        isHovered.current = true
        onPointerEnter?.(e)
      }}
      onPointerLeave={(e) => {
        isHovered.current = false
        onPointerLeave?.(e)
      }}
      {...props}
    >
      {Array.from({ length: repeat }, (_, i) => (
        <div
          // Static, never reordered copies.
          key={`marquee-copy-${i}`}
          className={s.inner}
          aria-hidden={i !== 0}
          ref={(node) => {
            if (!node) {
              elementsRef.current[i] = undefined
              return
            }
            elementsRef.current[i] = node
            if (i === 0) setRectRef(node)
          }}
        >
          {children}
        </div>
      ))}
    </section>
  )
}
