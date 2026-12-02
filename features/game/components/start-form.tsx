'use client'

import Image from 'next/image'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { audio } from '@/features/audio/audio-engine'
import { CHARACTER_FACE } from '@/features/scene/components/scene-character'
import { copy } from '@/lib/copy/es-ar'

import { type Avatar, formatDuration } from '../game-logic'
import { useGame } from '../game-store'

const AVATARS = [
  { value: 'boy', label: copy.start.boy },
  { value: 'girl', label: copy.start.girl },
] as const satisfies readonly { value: Avatar; label: string }[]

export function StartForm() {
  const start = useGame((s) => s.start)
  // The record at the difficulty the next game will be played at.
  const best = useGame((s) => s.best[s.difficulty])
  const [avatar, setAvatar] = useState<Avatar>('girl')

  return (
    <form
      className="paper grid w-full max-w-md gap-5 rounded-3xl p-6"
      onSubmit={async (event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        // Audio may only start inside a user gesture.
        await audio.unlock()
        audio.playSfx('click')
        start({ name: String(data.get('name') ?? ''), avatar })
      }}
    >
      <h2 className="type-heading text-2xl  text-balance">
        {copy.start.title}
      </h2>

      <div className="grid gap-2">
        <Label htmlFor="player-name">{copy.start.nameLabel}</Label>
        <Input
          id="player-name"
          name="name"
          maxLength={24}
          autoComplete="given-name"
          placeholder={copy.start.namePlaceholder}
          className="h-11 px-5 text-base"
        />
      </div>

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">{copy.start.characterLabel}</legend>
        <RadioGroup
          value={avatar}
          onValueChange={(value) => {
            if (value === 'boy' || value === 'girl') {
              setAvatar(value)
              audio.playSfx('pop')
            }
          }}
          className="grid grid-cols-2 gap-3"
        >
          {AVATARS.map((option) => (
            <Label
              key={option.value}
              htmlFor={`avatar-${option.value}`}
              className="group relative flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-border bg-white/[0.03] p-5 transition-all hover:-translate-y-0.5 has-data-checked:border-[#8f7c3d] has-data-checked:bg-secondary/60"
            >
              {/* Resized by next/image: the art is ~900px, shown at 144px at most. */}
              <Image
                src={CHARACTER_FACE[option.value]}
                alt=""
                width={288}
                height={288}
                sizes="144px"
                priority
                draggable={false}
                className="aspect-square w-full max-w-36 object-contain transition-transform duration-300 group-hover:-rotate-2 group-has-data-checked:scale-105"
              />
              <span className="flex items-center gap-2 font-heading uppercase">
                <RadioGroupItem id={`avatar-${option.value}`} value={option.value} />
                {option.label}
              </span>
            </Label>
          ))}
        </RadioGroup>
      </fieldset>

      <Button type="submit" variant="cta" size="lg" className="h-12 text-lg">
        {copy.start.submit}
      </Button>

      {best && (
        <p className="text-center text-sm text-muted-foreground">
          {copy.hero.best(best.errors, formatDuration(best.ms))}
        </p>
      )}
    </form>
  )
}
