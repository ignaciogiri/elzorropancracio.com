'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'

import { audio } from '@/features/audio/audio-engine'
import {
  CHARACTERS,
  type CharacterName,
  nextMouth,
  PORTRAIT_VIEWBOX,
} from '@/features/characters/character-art'
import type { Mouth } from '@/features/characters/ink'
import { animalPhoto, getProvince } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

import type { Avatar } from '../game-logic'
import type { DialogueLine, Speaker } from '../game-dialogue'

export function speakerName(line: DialogueLine, playerName: string): string {
  switch (line.speaker) {
    case 'kid':
      return playerName
    case 'ranger':
      return copy.speakers.ranger
    case 'fox':
      return copy.speakers.fox
    case 'animal':
      return line.province
        ? getProvince(line.province).animal
        : copy.speakers.animalFallback
  }
}

function characterFor(speaker: Speaker, avatar: Avatar): CharacterName | null {
  switch (speaker) {
    case 'kid':
      return avatar
    case 'ranger':
      return 'ranger'
    case 'fox':
      return 'fox'
    case 'animal':
      return null
  }
}

/** Mouth frame for a portrait, following the live voice level while `active`. */
function useLiveMouth(speaker: Speaker, active: boolean): Mouth {
  const [mouth, setMouth] = useState<Mouth>('closed')
  useEffect(() => {
    if (!active) {
      setMouth('closed')
      return
    }
    let current: Mouth = 'closed'
    let frame = 0
    const tick = () => {
      const level = audio.currentSpeaker() === speaker ? audio.getVoiceLevel() : 0
      const next = nextMouth(current, level)
      if (next !== current) {
        current = next
        setMouth(next)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [speaker, active])
  return mouth
}

export function SpeakerPortrait({
  line,
  avatar,
  speaking,
}: {
  line: DialogueLine
  avatar: Avatar
  speaking: boolean
}) {
  const character = characterFor(line.speaker, avatar)
  const mouth = useLiveMouth(line.speaker, speaking && character !== null)
  const Art = character ? CHARACTERS[character] : null

  return (
    <div
      className={`relative size-16 shrink-0 overflow-hidden rounded-2xl bg-secondary ring-4 ring-card transition-transform duration-300 sm:size-20 ${speaking ? 'scale-105 rotate-[-3deg]' : ''}`}
    >
      {Art && character ? (
        <Art mouth={mouth} eyes="open" viewBox={PORTRAIT_VIEWBOX[character]} className="size-full" />
      ) : line.province ? (
        <Image
          src={animalPhoto(line.province)}
          alt=""
          fill
          sizes="80px"
          className="object-cover"
        />
      ) : null}
    </div>
  )
}
