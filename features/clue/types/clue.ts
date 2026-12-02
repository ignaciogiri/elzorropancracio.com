import type { ProvinceCode } from '@/features/province/types/province'

/** Every clue the animals can give, per province (`pistas` table in 2011). */
export type ClueBook = Partial<Record<ProvinceCode, string[]>>

/** The kid's echo of each clue, keyed by the clue's text ("¿El cablecarril de Chilecito? ¿Y eso dónde queda?"). */
export type ClueAsks = Record<string, string>

export interface Clue {
  id: string
  provinceCode: ProvinceCode
  text: string
  /** The kid's echo, or null for the general "¿Y para qué lado queda eso?". */
  ask: string | null
  createdAt: Date
}
