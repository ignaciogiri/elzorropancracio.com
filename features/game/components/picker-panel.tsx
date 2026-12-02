'use client'

import { AirplaneTakeoffIcon, ArrowLeftIcon } from '@phosphor-icons/react'
import { useEffect } from 'react'

import { Button } from '@/components/ui/button'
import { audio } from '@/features/audio/audio-engine'
import { useMap } from '@/features/map/map-store'
import { ProvinceOutline } from '@/features/province/components/province-outline'
import { getProvince } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

import { useGame } from '../game-store'
import { PanelShell } from './panel-shell'

/**
 * Choosing where to fly. The map itself is the picker (provinces light up
 * and can be clicked); this panel holds the clue, the chosen province and
 * the travel button.
 */
export function PickerPanel() {
  const selection = useGame((s) => s.selection)
  const currentClue = useGame((s) => s.currentClue)
  const flyTo = useGame((s) => s.flyTo)
  const closePicker = useGame((s) => s.closePicker)
  const setHovered = useMap((s) => s.setHovered)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closePicker()
      if (event.key === 'Enter' && selection) flyTo(selection)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closePicker, flyTo, selection])

  useEffect(() => () => setHovered(null), [setHovered])


  const chosen = selection ? getProvince(selection) : null

  return (
    <PanelShell label={copy.picker.title} className="md:grid-rows-[auto_auto_auto_1fr_auto]">
      <h2 className="type-heading text-3xl">{copy.picker.title}</h2>

      {currentClue && (
        <blockquote className="border-l-2 border-accent py-1 pl-4 text-pretty">
          <p className="type-meta mb-1.5 text-muted-foreground">{copy.picker.clue}</p>
          <p className="text-[17px] leading-[1.3] font-medium italic">{currentClue}</p>
        </blockquote>
      )}

      <p className="type-meta text-muted-foreground">{copy.picker.hint}</p>

      {/* The chosen province, drawn like the atlas page it leads to. */}
      <div className="min-h-0">
        {chosen && (
          <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-border bg-white/[0.03] px-5 py-4">
            <div className="grid min-w-0 flex-1">
              <span className="type-meta text-muted-foreground">{copy.picker.chosen}</span>
              <span className="type-heading text-2xl leading-none text-balance">{chosen.name}</span>
            </div>
            <ProvinceOutline code={chosen.code} className="h-14 w-auto shrink-0 text-foreground/85" />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="lg"
          aria-label={copy.picker.back}
          className="h-12 text-lg max-sm:w-12 max-sm:px-0!"
          onClick={() => {
            audio.playSfx('click')
            closePicker()
          }}
        >
          <ArrowLeftIcon weight="bold" data-icon="inline-start" className="max-sm:m-0" />
          <span className="max-sm:sr-only">{copy.picker.back}</span>
        </Button>
        <Button
          variant="cta"
          size="lg"
          disabled={!selection}
          className="h-12 min-w-0 flex-1 text-lg"
          onClick={() => {
            if (!selection) return
            audio.playSfx('click')
            flyTo(selection)
          }}
        >
          <AirplaneTakeoffIcon weight="fill" data-icon="inline-start" />
          <span className="truncate">
            {selection ? copy.picker.travelTo(getProvince(selection).name) : copy.picker.choose}
          </span>
        </Button>
      </div>
    </PanelShell>
  )
}
