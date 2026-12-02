'use client'

import {
  ChatCircleDotsIcon,
  ChatCircleSlashIcon,
  MusicNotesIcon,
  MusicNotesSimpleIcon,
  SpeakerHighIcon,
  SpeakerSlashIcon,
} from '@phosphor-icons/react'
import { cn } from 'cn'
import { useEffect } from 'react'

import { Toggle } from '@/components/ui/toggle'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

import { audio } from '../audio-engine'
import {
  type AudioSettingKey,
  rehydrate,
  useAudioSettings,
} from '../hooks/use-audio-settings'

/** Player-facing labels (es-AR). */
export const SOUND_LABELS = {
  music: 'Música',
  sfx: 'Efectos',
  voice: 'Voces',
} as const satisfies Record<AudioSettingKey, string>

const ICONS = {
  music: { on: MusicNotesIcon, off: MusicNotesSimpleIcon },
  sfx: { on: SpeakerHighIcon, off: SpeakerSlashIcon },
  voice: { on: ChatCircleDotsIcon, off: ChatCircleSlashIcon },
} as const satisfies Record<AudioSettingKey, unknown>

const KEYS: readonly AudioSettingKey[] = ['music', 'sfx', 'voice']

/** Music / effects / voices toggles, sized for a translucent HUD pill. */
export function SoundControls({ className }: { className?: string }) {
  const settings = useAudioSettings()

  useEffect(() => {
    rehydrate()
  }, [])

  return (
    <div className={cn('flex items-center gap-0.5', className)}>
      {KEYS.map((key) => {
        const on = settings[key]
        const Icon = on ? ICONS[key].on : ICONS[key].off
        return (
          <Tooltip key={key}>
            <TooltipTrigger
              render={
                <Toggle
                  size="sm"
                  pressed={on}
                  aria-label={SOUND_LABELS[key]}
                  onPressedChange={(pressed) => {
                    settings.setSetting(key, pressed)
                    if (pressed) audio.playSfx('click')
                  }}
                  className={cn(
                    'rounded-full text-current hover:bg-white/15 aria-pressed:bg-white/20',
                    !on && 'opacity-60'
                  )}
                />
              }
            >
              <Icon weight={on ? 'fill' : 'regular'} className={cn(!on && 'opacity-50')} />
            </TooltipTrigger>
            <TooltipContent side="bottom">{SOUND_LABELS[key]}</TooltipContent>
          </Tooltip>
        )
      })}
    </div>
  )
}
