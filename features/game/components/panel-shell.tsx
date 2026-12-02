'use client'

import { cn } from 'cn'
import { type ReactNode, useRef } from 'react'

import { gsap, useGSAP } from '@/lib/gsap'

/**
 * The paper card the in-game UI lives on: bottom sheet on phones, right
 * column on wide screens (the 3D camera frames its subject to the left).
 * Changing md:w-[460px] or md:right-5? Update SIDE_PANEL_PX in
 * features/map/components/camera-rig.tsx (their sum), or the map slides
 * under the panel.
 */
export function PanelShell({
  children,
  className,
  label,
}: {
  children: ReactNode
  className?: string
  label: string
}) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(ref.current, { y: 60, rotate: 1.5, opacity: 0, duration: 0.7, ease: 'back.out(1.6)' })
      })
    },
    { scope: ref }
  )

  return (
    <aside
      ref={ref}
      aria-label={label}
      className={cn(
        'paper pointer-events-auto fixed inset-x-3 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-20 grid max-h-[60dvh] grid-cols-[minmax(0,1fr)] gap-4 overflow-x-hidden overflow-y-auto rounded-3xl p-4 sm:p-5',
        'md:inset-x-auto md:top-24 md:right-5 md:bottom-auto md:max-h-[calc(100dvh-11rem)] md:w-[460px] md:content-start',
        className
      )}
    >
      {children}
    </aside>
  )
}
