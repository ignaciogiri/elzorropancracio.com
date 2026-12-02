'use client'

import { BellSimpleRingingIcon, MusicNotesIcon, UserSoundIcon } from '@phosphor-icons/react'
import { cn } from 'cn'
import { useEffect } from 'react'

import { Toggle } from '@base-ui/react/toggle'

import { Button } from '@/components/ui/button'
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

/** One icon per channel; when a channel is off its icon is dimmed. */
const ICONS = {
  music: MusicNotesIcon,
  sfx: BellSimpleRingingIcon,
  voice: UserSoundIcon,
} as const satisfies Record<AudioSettingKey, unknown>

const KEYS: readonly AudioSettingKey[] = ['music', 'sfx', 'voice']

/**
 * Music / effects / voices toggles. Each renders as the same ghost icon
 * Button as the HUD's other controls, so they look and behave alike; an
 * off setting shows its icon dimmed.
 */
export function SoundControls({ className }: { className?: string }) {
  const settings = useAudioSettings()

  useEffect(() => {
    rehydrate()
  }, [])

  return (
    <div className={cn('flex items-center', className)}>
      {KEYS.map((key) => {
        const on = settings[key]
        const Icon = ICONS[key]
        return (
          <Tooltip key={key}>
            <TooltipTrigger
              render={
                <Toggle
                  render={<Button variant="ghost" size="icon" />}
                  pressed={on}
                  aria-label={SOUND_LABELS[key]}
                  onPressedChange={(pressed) => {
                    settings.setSetting(key, pressed)
                    if (pressed) audio.playSfx('click')
                  }}
                />
              }
            >
              <Icon weight="fill" className={cn('size-5', !on && 'opacity-45')} />
            </TooltipTrigger>
            <TooltipContent side="bottom">{SOUND_LABELS[key]}</TooltipContent>
          </Tooltip>
        )
      })}
    </div>
  )
}
