'use client'

import { cn } from 'cn'

import { Typewriter } from '@/features/game/components/typewriter'
import type { Speaker } from '@/features/game/game-dialogue'

import './scene.css'

/** Per-speaker speech colours, as in the classic genre. */
export const SPEECH_COLOR: Record<Speaker, string> = {
  kid: '#ffe7a3',
  animal: '#9fd6ff',
  fox: '#ffad6b',
  ranger: '#c9c47e',
}

/** The spoken line, floating above whoever says it. */
export function SpeechText({
  speaker,
  text,
  revealed,
  className,
}: {
  speaker: Speaker
  text: string
  revealed: boolean
  className?: string
}) {
  return (
    <p
      aria-live="polite"
      className={cn('scene-speech text-center text-[clamp(20px,2.4vw,32px)]', className)}
      style={{ color: SPEECH_COLOR[speaker] }}
    >
      <Typewriter key={text} text={text} instant={revealed} charsPerSecond={34} />
    </p>
  )
}
