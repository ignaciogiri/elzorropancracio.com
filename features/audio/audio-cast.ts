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
  /** "Julieta – Argentine Warm & Friendly": the girl. */
  julieta: 'YLtqUTaEXb7a9MAYuJu4',
  /** "Tomás – Friendly, High pitched Argentine": the boy. */
  tomas: 'gpNJzVUAYfxYn4LZQs0k',
  /** "Juanchi – Expressive, Warm": half of the animals. */
  juanchi: 'CzkPDbeaChfMe9viILX7',
  /** "Martina – Warm and Easygoing": the other half. */
  martina: 'oq8K6jJPiW08295EbH2y',
} as const

export type VoiceName = keyof typeof VOICES

/** Library voices a fresh account must add before the API can use them. */
export const LIBRARY_VOICES: readonly VoiceName[] = [
  'julieta',
  'tomas',
  'juanchi',
  'martina',
]

/** Alternate animal voices so neighbours along a route rarely sound alike. */
function animalVoice(province: ProvinceCode): VoiceName {
  return province % 2 === 0 ? 'martina' : 'juanchi'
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
      return options.avatar === 'boy' ? 'tomas' : 'julieta'
    case 'animal':
      return options.province ? animalVoice(options.province) : 'juanchi'
  }
}
