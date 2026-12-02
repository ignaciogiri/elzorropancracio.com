import type { Avatar } from '@/features/game/game-logic'
import type { Speaker } from '@/features/game/game-dialogue'
import type { ProvinceCode } from '@/features/province/types/province'

/**
 * Who voices whom. Every voice is a native Argentine (rioplatense) speaker
 * from the ElevenLabs Voice Library; swap an id here to recast a character.
 */
export const VOICES = {
  /** "Carlos – Argentinian Narrator": the park ranger. */
  carlos: 'n0bF9TsFNliKzI7wyJ2H',
  /** "Ignacio – Compassionate and Sincere": Pancracio. */
  ignacio: 'AvFwmpNEfWWu5mtNDqhH',
  /** "Agus – Energetic, Witty and Fast-Talking": the boy. */
  agus: 'vgekQLm3GYiKMHUnPVvY',
  /** "Rita – Friendly, lively": the girl. */
  rita: 'klD8ai7tOs4cUL3kcChn',
  /** The boy and girl before Agus and Rita (their takes are kept in Blob). */
  julieta: 'YLtqUTaEXb7a9MAYuJu4',
  tomas: 'gpNJzVUAYfxYn4LZQs0k',
  /** "Juanchi – Expressive, Warm": half of the animals. */
  juanchi: 'CzkPDbeaChfMe9viILX7',
  /** "Martina – Warm and Easygoing": the other half. */
  martina: 'oq8K6jJPiW08295EbH2y',
  /** "Franco – Expressive, Friendly and Warm": Córdoba's tonada, for its animal. */
  franco: 'kulszILr6ees0ArU8miO',
  /** "Gabi B": from Mendoza, for the animals of Cuyo. */
  gabi: 'xDZJO6bbSnscJEAbhpRF',
  /** "Janet Tucumán": a Tucumán accent, for the animals of the Northwest. */
  janet: 'r3lotmx3BZETVvcKm6R6',
} as const

export type VoiceName = keyof typeof VOICES

/** The kid's voices: the boy and the girl. */
export const KID_VOICES: readonly VoiceName[] = ['agus', 'rita']

/**
 * Every voice an animal can have (each says the lines any animal can say).
 * Janet (the Northwest) is cast but waits for next month's credits: add her
 * here and to REGIONAL, then `bun voices sync`.
 */
export const ANIMAL_VOICES: readonly VoiceName[] = ['juanchi', 'martina', 'franco', 'gabi']

/** Provinces whose animals speak with their region's accent. */
const REGIONAL: Partial<Record<ProvinceCode, VoiceName>> = {
  15: 'franco', // Córdoba
  16: 'gabi', // San Luis
  17: 'gabi', // San Juan
  18: 'gabi', // Mendoza
  // Next: the Northwest (9 Jujuy … 14 Santiago del Estero) → 'janet'.
}

/**
 * Animals sound like where they live: Córdoba's tonada, Cuyo, the Northwest.
 * Elsewhere two voices alternate so neighbours along a route rarely match.
 */
function animalVoice(province: ProvinceCode): VoiceName {
  return REGIONAL[province] ?? (province % 2 === 0 ? 'martina' : 'juanchi')
}

/**
 * How each animal voice starts telling the clue ("¡Sí, lo vi pasar!…"). One
 * opener per voice keeps the lines to record per voice down to one per clue.
 */
export function openerFor(province: ProvinceCode, openers: readonly string[]): string {
  const voice = animalVoice(province)
  return openers[ANIMAL_VOICES.indexOf(voice) % openers.length] ?? openers[0] ?? ''
}

export function voiceFor(
  speaker: Speaker,
  options: { province?: ProvinceCode; avatar?: Avatar }
): VoiceName {
  switch (speaker) {
    case 'ranger':
      return 'carlos'
    case 'fox':
      return 'ignacio'
    case 'kid':
      return options.avatar === 'boy' ? 'agus' : 'rita'
    case 'animal':
      return options.province ? animalVoice(options.province) : 'juanchi'
  }
}
