/**
 * How each kind of line is delivered by ElevenLabs. Which lines exist, and
 * who says them, is in ./voice-manifest.ts.
 */

export type LineKind = 'briefing' | 'ask' | 'found' | 'clue' | 'wrong' | 'fox' | 'fact'

/** Eleven v4 audio tags: how each kind of line is delivered. */
export const DELIVERY: Record<LineKind, string> = {
  briefing: '[worried]',
  ask: '[curious]',
  found: '[excited]',
  clue: '[cheerful]',
  wrong: '[apologetic]',
  fox: '[laughs]',
  fact: '[warm]',
}

/** What ElevenLabs receives: the delivery tag, then the line. */
export function scriptFor(kind: LineKind, text: string): string {
  return `${DELIVERY[kind]} ${text}`
}
