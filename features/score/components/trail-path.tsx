'use client'

import { PawPrintIcon, XIcon } from '@phosphor-icons/react'
import { cn } from 'cn'
import Image from 'next/image'
import type { CSSProperties } from 'react'

import { animalPhoto, getProvince } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'
import { copy } from '@/lib/copy/es-ar'

import { pathStops } from '../score-rules'

function names(codes: ProvinceCode[]): string {
  return codes.map((code) => getProvince(code).name).join(', ')
}

/**
 * Pancracio's route as the player flew it, for the end card: each stop's
 * animal on a dashed trail, numbered, his paw on the last. A red badge marks
 * the stops the player missed before finding.
 */
export function TrailPhotos({ route, trail }: { route: ProvinceCode[]; trail: ProvinceCode[] }) {
  const stops = pathStops(route, trail)
  const missed = stops.flatMap((stop) => stop.misses)
  // Up to five stops fit one row; eight go in two rows of four, so the
  // photos stay big and the names whole.
  const perRow = stops.length > 5 ? 4 : stops.length

  return (
    <div className="grid gap-2">
      <ol className="flex flex-wrap items-start gap-y-3" style={{ '--stop': '52px', '--per-row': perRow } as CSSProperties}>
        {stops.map((stop, i) => {
          const last = i === stops.length - 1
          return (
            <li key={stop.code} className="relative flex min-w-0 basis-[calc(100%/var(--per-row))] flex-col items-center gap-1.5 text-center">
              {/* The trail from the previous stop, along the row. */}
              {i % perRow > 0 && (
                <span
                  aria-hidden
                  className="absolute top-[calc(var(--stop)/2)] right-1/2 w-full border-t-2 border-dashed border-fox/60"
                />
              )}
              <span className="relative size-(--stop) shrink-0">
                <span className="absolute inset-0 overflow-hidden rounded-full bg-card ring-2 ring-fox">
                  <Image src={animalPhoto(stop.code)} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <span
                  aria-hidden
                  className="type-heading absolute -top-1 -left-1 grid size-5 place-items-center rounded-full bg-fox pt-px text-[11px] leading-none text-[#1c1809]"
                >
                  {last ? <PawPrintIcon weight="fill" className="size-3" /> : i + 1}
                </span>
                {stop.misses.length > 0 && (
                  <span
                    title={names(stop.misses)}
                    className="absolute -right-1 -bottom-1 flex h-5 min-w-5 items-center justify-center gap-px rounded-full bg-red-ink px-1 text-[11px] font-bold leading-none text-foreground shadow-[0_0_0_2px_#14120a]"
                  >
                    <XIcon weight="bold" aria-hidden className="size-2.5" />
                    {stop.misses.length}
                    <span className="sr-only">{copy.scoreboard.misses(stop.misses.length)}</span>
                  </span>
                )}
              </span>
              <span className="line-clamp-2 px-0.5 text-[11px] leading-tight">{getProvince(stop.code).name}</span>
            </li>
          )
        })}
      </ol>
      {missed.length > 0 && (
        <p className="text-center text-xs text-pretty text-muted-foreground">{copy.scoreboard.detour(names(missed))}</p>
      )}
    </div>
  )
}

/**
 * The same trail, small enough for a table row: a fox-orange dot per stop on
 * a thin line, a red cross for each wrong guess where it happened, the paw at
 * the end. The province names are in the tooltip and for screen readers.
 */
export function TrailDots({ route, trail }: { route: ProvinceCode[]; trail: ProvinceCode[] }) {
  const stops = pathStops(route, trail)
  const spoken = stops
    .map((stop) => {
      const misses = stop.misses.length > 0 ? ` (${copy.scoreboard.misses(stop.misses.length)})` : ''
      return `${getProvince(stop.code).name}${misses}`
    })
    .join(' → ')
  return (
    <span className="relative inline-flex items-center gap-1.5" title={spoken}>
      <span className="sr-only">{copy.scoreboard.pathLabel(spoken)}</span>
      <span aria-hidden className="absolute inset-x-1 top-1/2 h-px bg-white/25" />
      {stops.map((stop, i) => (
        <span key={stop.code} aria-hidden className="relative flex items-center gap-1.5">
          {stop.misses.map((miss, j) => (
            <span key={j} className="grid size-3.5 place-items-center rounded-full bg-red-ink shadow-[0_0_0_2px_#14120a]">
              <XIcon weight="bold" className="size-2 text-foreground" />
            </span>
          ))}
          {i === stops.length - 1 ? (
            <span className="grid size-4 place-items-center rounded-full bg-fox text-[#1c1809]">
              <PawPrintIcon weight="fill" className="size-2.5" />
            </span>
          ) : (
            <span className={cn('size-2 rounded-full bg-fox')} />
          )}
        </span>
      ))}
    </span>
  )
}
