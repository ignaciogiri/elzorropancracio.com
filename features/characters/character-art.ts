'use client'

import { type ComponentType, createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { Boy } from './boy'
import { Fox } from './fox'
import { Girl } from './girl'
import type { CharacterArtProps, Eyes, Mouth } from './ink'
import { Ranger } from './ranger'

export type CharacterName = 'fox' | 'girl' | 'boy' | 'ranger'

/** Talking frames plus one blink frame. */
export type FrameKey = 'closed' | 'mid' | 'open' | 'blink'

export type CharacterFrames = Record<FrameKey, HTMLCanvasElement>

export const CHARACTERS: Record<CharacterName, ComponentType<CharacterArtProps>> = {
  fox: Fox,
  girl: Girl,
  boy: Boy,
  ranger: Ranger,
}

const FRAMES: Record<FrameKey, { mouth: Mouth; eyes: Eyes }> = {
  closed: { mouth: 'closed', eyes: 'open' },
  mid: { mouth: 'mid', eyes: 'open' },
  open: { mouth: 'open', eyes: 'open' },
  blink: { mouth: 'closed', eyes: 'closed' },
}

/** Every character is drawn in a 400 × 800 box. */
const ASPECT = 400 / 800
const HEIGHT = 1024

async function rasterize(svg: string): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const image = new Image()
    image.decoding = 'async'
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.height = HEIGHT
    canvas.width = Math.round(HEIGHT * ASPECT)
    canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas
  } finally {
    URL.revokeObjectURL(url)
  }
}

const cache = new Map<CharacterName, Promise<CharacterFrames>>()

/** All frames of a character as canvases, rendered once per page load. */
export function loadCharacterFrames(name: CharacterName): Promise<CharacterFrames> {
  let frames = cache.get(name)
  if (!frames) {
    const Component = CHARACTERS[name]
    frames = Promise.all(
      (Object.keys(FRAMES) as FrameKey[]).map(async (key) => {
        const markup = renderToStaticMarkup(createElement(Component, FRAMES[key]))
        return [key, await rasterize(markup)] as const
      })
    ).then((entries) => Object.fromEntries(entries) as CharacterFrames)
    cache.set(name, frames)
  }
  return frames
}

/**
 * Picks the mouth frame from the voice level, with hysteresis so the mouth
 * doesn't flicker around a threshold.
 */
export function nextMouth(current: Mouth, level: number): Mouth {
  switch (current) {
    case 'closed':
      return level > 0.37 ? 'open' : level > 0.14 ? 'mid' : 'closed'
    case 'mid':
      return level > 0.37 ? 'open' : level < 0.1 ? 'closed' : 'mid'
    case 'open':
      return level < 0.1 ? 'closed' : level < 0.31 ? 'mid' : 'open'
  }
}

/** Head-and-shoulders crops for the speech-bubble portraits. */
export const PORTRAIT_VIEWBOX: Record<CharacterName, string> = {
  girl: '90 40 240 240',
  boy: '80 20 260 260',
  fox: '40 30 290 290',
  ranger: '60 50 300 300',
}
