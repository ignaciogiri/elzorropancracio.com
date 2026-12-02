'use client'

import 'lenis/dist/lenis.css'
import type { LenisOptions } from 'lenis'
import { type LenisRef, ReactLenis } from 'lenis/react'
import { type ReactNode, useRef } from 'react'
import { useTempus } from 'tempus/react'

import { FRAME_ORDER } from '@/lib/frame-order'

interface LenisProps {
  root?: boolean
  options?: LenisOptions
  children?: ReactNode
}

/** Smooth scroll driven by Tempus (see lib/frame-order.ts), after satus. */
export function Lenis({ root = true, options, children }: LenisProps) {
  const lenisRef = useRef<LenisRef>(null)

  useTempus(
    ({ time }) => {
      lenisRef.current?.lenis?.raf(time)
    },
    { order: FRAME_ORDER.lenis }
  )

  return (
    <ReactLenis
      ref={lenisRef}
      root={root}
      options={{
        ...options,
        wheel: { lerp: 0.12, ...options?.wheel },
        programmatic: { lerp: 0.12, ...options?.programmatic },
        autoRaf: false,
      }}
    >
      {children}
    </ReactLenis>
  )
}
