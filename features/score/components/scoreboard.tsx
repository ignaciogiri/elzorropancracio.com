'use client'

import { Tabs } from '@base-ui/react/tabs'
import { cn } from 'cn'
import Image from 'next/image'
import { useState } from 'react'

import { DIFFICULTIES, type Difficulty, formatDuration } from '@/features/game/game-logic'
import { CHARACTER_FACE } from '@/features/scene/components/scene-character'
import { copy } from '@/lib/copy/es-ar'

import type { ScoreEntry, Scoreboard as Board } from '../score-rules'
import { TrailDots } from './trail-path'

const DATE = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' })

export function BoardTable({ entries, highlight }: { entries: ScoreEntry[]; highlight?: string }) {
  if (entries.length === 0) {
    return <p className="py-10 text-center text-pretty text-muted-foreground">{copy.scoreboard.empty}</p>
  }
  return (
    <table className="w-full border-separate border-spacing-y-1 text-left text-sm">
      <thead className="text-xs text-muted-foreground">
        <tr>
          <th scope="col" className="w-8 px-2 py-1.5 font-medium">{copy.scoreboard.rank}</th>
          <th scope="col" className="px-2 py-1.5 font-medium">{copy.scoreboard.name}</th>
          <th scope="col" className="px-2 py-1.5 text-right font-medium">{copy.scoreboard.errors}</th>
          <th scope="col" className="px-2 py-1.5 text-right font-medium">{copy.scoreboard.time}</th>
          <th scope="col" className="px-2 py-1.5 font-medium max-sm:hidden">{copy.scoreboard.path}</th>
          <th scope="col" className="px-2 py-1.5 text-right font-medium max-sm:hidden">{copy.scoreboard.date}</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry, i) => {
          const mine = entry.id === highlight
          return (
            <tr
              key={entry.id}
              aria-current={mine || undefined}
              className={cn('[&>td]:bg-white/[0.04] [&>td]:py-2', mine && '[&>td]:bg-fox/25')}
            >
              <td className="rounded-l-xl px-2 type-heading text-base tabular-nums">{i + 1}</td>
              <td className="px-2">
                <span className="flex min-w-0 items-center gap-2">
                  <Image
                    src={CHARACTER_FACE[entry.avatar]}
                    alt=""
                    width={56}
                    height={56}
                    sizes="28px"
                    className="size-7 shrink-0 rounded-full bg-white/10 object-cover"
                  />
                  <span className="truncate font-medium text-[#f6eedb]">{entry.name}</span>
                  {mine && <span className="shrink-0 text-xs text-fox">{copy.scoreboard.you}</span>}
                </span>
              </td>
              <td className="px-2 text-right tabular-nums">{entry.errors}</td>
              <td className="px-2 text-right tabular-nums max-sm:rounded-r-xl">{formatDuration(entry.ms)}</td>
              <td className="px-2 max-sm:hidden">
                <TrailDots route={entry.route} trail={entry.trail} />
              </td>
              <td className="rounded-r-xl px-2 text-right text-xs whitespace-nowrap text-muted-foreground max-sm:hidden">
                {DATE.format(new Date(entry.createdAt))}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/** The public board, one tab per difficulty. */
export function Scoreboard({
  board,
  initial = 'normal',
  highlight,
  className,
}: {
  board: Board
  initial?: Difficulty
  /** The score to mark as the player's own. */
  highlight?: string
  className?: string
}) {
  const [tab, setTab] = useState<Difficulty>(initial)
  return (
    <Tabs.Root value={tab} onValueChange={(value) => setTab(value as Difficulty)} className={cn('grid gap-3', className)}>
      <Tabs.List className="flex gap-1 justify-self-center rounded-full bg-white/[0.06] p-1">
        {DIFFICULTIES.map((level) => (
          <Tabs.Tab
            key={level}
            value={level}
            className="cursor-pointer rounded-full px-4 py-1.5 font-heading text-sm uppercase text-muted-foreground outline-none transition-colors hover:text-[#f6eedb] focus-visible:ring-3 focus-visible:ring-ring/50 data-active:bg-secondary data-active:text-[#f6eedb]"
          >
            {copy.howTo.levels[level]}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {DIFFICULTIES.map((level) => (
        <Tabs.Panel key={level} value={level} className="outline-none">
          <BoardTable entries={board[level]} highlight={highlight} />
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  )
}
