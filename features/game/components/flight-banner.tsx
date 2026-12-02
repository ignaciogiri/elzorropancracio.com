'use client'

import { AirplaneTiltIcon } from '@phosphor-icons/react'

import { getProvince } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

import { useGame } from '../game-store'

export function FlightBanner() {
  const destination = useGame((s) => s.destination)
  if (!destination) return null
  return (
    <div
      role="status"
      className="pointer-events-none fixed bottom-20 left-1/2 z-20 sm:bottom-8 flex -translate-x-1/2 items-center gap-2 font-heading uppercase text-xl text-white [text-shadow:0_2px_16px_rgb(0_0_0/0.55)]"
    >
      <AirplaneTiltIcon weight="fill" className="size-5 text-fox" aria-hidden />
      {copy.flight.flyingTo(getProvince(destination).name)}
    </div>
  )
}
