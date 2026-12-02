import type { ProvinceCode } from '@/features/province/types/province'
import { MEDIA_BASE_URL } from '@/lib/media'

/**
 * Each province's animal has its own call, played when you arrive and it
 * greets you: a short sound effect generated once with ElevenLabs (Sound
 * Effects) and stored in Vercel Blob at a fixed name per province. Edit a
 * description, then re-record it from Admin → Voces or `bun voices redo`.
 */
export interface AnimalCall {
  animal: string
  /** What ElevenLabs Sound Effects generates (English works best). */
  prompt: string
  seconds: number
}

const STYLE = 'playful cartoon style for a kids game, close-up, clean, no music, no voice'

export const ANIMAL_CALLS: Record<ProvinceCode, AnimalCall> = {
  1: { animal: 'Paloma', prompt: `a picazuro pigeon cooing softly, two gentle coos, ${STYLE}`, seconds: 2 },
  2: { animal: 'Caballo', prompt: `a horse giving a short happy whinny and a snort, ${STYLE}`, seconds: 2 },
  3: { animal: 'Vaca', prompt: `a cow giving one friendly long moo, ${STYLE}`, seconds: 2 },
  4: { animal: 'Surubí', prompt: `a big catfish splashing out of a river and blowing bubbles, ${STYLE}`, seconds: 2 },
  5: { animal: 'Yacaré', prompt: `a caiman giving a low rumbling grunt and a snap of its jaws, ${STYLE}`, seconds: 2 },
  6: { animal: 'Yaguareté', prompt: `a jaguar giving a short friendly growl and a purr, ${STYLE}`, seconds: 2 },
  7: { animal: 'Tucán', prompt: `a toco toucan giving a few croaking calls, ${STYLE}`, seconds: 2 },
  8: { animal: 'Carpincho', prompt: `a capybara making soft squeaks and clicks, ${STYLE}`, seconds: 2 },
  9: { animal: 'Vicuña', prompt: `a vicuña giving a high trilling whistle call in the mountains, ${STYLE}`, seconds: 2 },
  10: { animal: 'Llama', prompt: `a llama humming softly and then a funny short bleat, ${STYLE}`, seconds: 2 },
  11: { animal: 'Hornero', prompt: `a rufous hornero bird singing its loud cheerful rattling song, ${STYLE}`, seconds: 2 },
  12: { animal: 'Suri', prompt: `a lesser rhea making a deep booming call and a hiss, ${STYLE}`, seconds: 2 },
  13: { animal: 'Cabra', prompt: `a goat giving a playful bleat, ${STYLE}`, seconds: 1.5 },
  14: { animal: 'Quirquincho', prompt: `an armadillo snuffling and digging quickly in dry soil, ${STYLE}`, seconds: 2 },
  15: { animal: 'Burrito', prompt: `a little donkey braying hee-haw cheerfully, ${STYLE}`, seconds: 2.5 },
  16: { animal: 'Venado de las pampas', prompt: `a pampas deer giving a short alarm bark and hoof stamps on grass, ${STYLE}`, seconds: 2 },
  17: { animal: 'Cóndor', prompt: `a huge condor flapping its giant wings in mountain wind with a soft hiss, ${STYLE}`, seconds: 2.5 },
  18: { animal: 'Mula', prompt: `a mule giving a mixed neigh and bray, ${STYLE}`, seconds: 2.5 },
  19: { animal: 'Ñandú', prompt: `a greater rhea giving a deep booming call, ${STYLE}`, seconds: 2 },
  20: { animal: 'Guanaco', prompt: `a guanaco giving a high laughing neigh-like alarm call, ${STYLE}`, seconds: 2 },
  21: { animal: 'Pudú', prompt: `a tiny pudu deer giving a soft high bleat in a forest, ${STYLE}`, seconds: 1.5 },
  22: { animal: 'Ballena', prompt: `a southern right whale blowing water from its blowhole and a short whale song, ${STYLE}`, seconds: 3 },
  23: { animal: 'Huemul', prompt: `a huemul deer giving a short deep bark in snowy mountains, ${STYLE}`, seconds: 2 },
  24: { animal: 'Pingüino', prompt: `a magellanic penguin braying like a donkey, ${STYLE}`, seconds: 2.5 },
}

/** Where a call lives in Blob: one fixed, readable name per province (`15-burrito.mp3`). */
export function callPathname(code: ProvinceCode): string {
  const slug = ANIMAL_CALLS[code].animal
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
  return `media/v1/audio/calls/${String(code).padStart(2, '0')}-${slug}.mp3`
}

/** The call's public URL, for the game to play (null without a media base URL). */
export function callUrl(code: ProvinceCode): string | null {
  return MEDIA_BASE_URL ? `${MEDIA_BASE_URL}/${callPathname(code)}` : null
}
