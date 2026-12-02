'use client'

import { NotebookIcon } from '@phosphor-icons/react'
import type { ReactElement } from 'react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item'
import { getProvince, provinceColor } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

import { useGame } from '../game-store'

/**
 * Every clue heard so far: a kid's travel notebook. Each stop is numbered in
 * a disc painted the color its province has on the map.
 */
export function NotebookDialog({ trigger }: { trigger: ReactElement }) {
  const notebook = useGame((s) => s.notebook)

  return (
    <Dialog>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading uppercase text-2xl">
            {copy.notebook.title}
          </DialogTitle>
          <DialogDescription>{copy.notebook.description}</DialogDescription>
        </DialogHeader>
        {notebook.length === 0 ? (
          <Empty className="gap-0 rounded-[8px] border border-dashed border-foreground/20 bg-white/[0.03] px-6 py-10">
            <EmptyHeader className="gap-3">
              <EmptyMedia
                variant="icon"
                className="mb-1 size-14 rounded-full bg-primary/15 text-primary [&_svg:not([class*='size-'])]:size-7"
              >
                <NotebookIcon weight="duotone" />
              </EmptyMedia>
              <EmptyTitle className="type-heading text-xl">{copy.notebook.empty}</EmptyTitle>
              <EmptyDescription className="text-[15px] text-muted-foreground">
                {copy.notebook.emptyHint}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ol className="grid gap-2">
            {notebook.map((entry, i) => {
              const province = getProvince(entry.at)
              return (
                <Item
                  key={`${entry.at}-${i}`}
                  render={<li />}
                  variant="outline"
                  className="flex-nowrap gap-4 rounded-[8px] border-foreground/12 bg-white/[0.05] py-3"
                >
                  <ItemMedia
                    aria-hidden
                    className="type-heading size-12 rounded-full pt-0.5 text-2xl text-[#1c1809] shadow-[inset_0_-3px_0_rgb(0_0_0/0.18),0_6px_14px_-6px_rgb(0_0_0/0.6)]"
                    style={{ backgroundColor: provinceColor(entry.at) }}
                  >
                    {i + 1}
                  </ItemMedia>
                  <ItemContent className="min-w-0 gap-0.5">
                    <ItemTitle className="line-clamp-none w-auto text-base leading-snug text-pretty text-foreground">
                      {entry.clue}
                    </ItemTitle>
                    <ItemDescription className="text-[13px]">
                      {copy.notebook.entry(province.animal, province.name)}
                    </ItemDescription>
                  </ItemContent>
                </Item>
              )
            })}
          </ol>
        )}
      </DialogContent>
    </Dialog>
  )
}
