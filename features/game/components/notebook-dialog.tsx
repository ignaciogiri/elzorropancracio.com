'use client'

import type { ReactElement } from 'react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { getProvince } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

import { useGame } from '../game-store'

/** Every clue heard so far: a kid's travel notebook. */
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
          <p className="text-muted-foreground">{copy.notebook.empty}</p>
        ) : (
          <ol className="grid gap-3">
            {notebook.map((entry, i) => {
              const province = getProvince(entry.at)
              return (
                <li key={`${entry.at}-${i}`} className="rounded-xl bg-muted/60 p-3">
                  <p className="text-xs font-semibold text-muted-foreground">
                    {copy.notebook.entry(i + 1, province.animal, province.name)}
                  </p>
                  <p className="text-pretty">{entry.clue}</p>
                </li>
              )
            })}
          </ol>
        )}
      </DialogContent>
    </Dialog>
  )
}
