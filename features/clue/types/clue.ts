import type { ProvinceCode } from '@/features/province/types/province'

/** Every clue the animals can give, per province (`pistas` table in 2011). */
export type ClueBook = Partial<Record<ProvinceCode, string[]>>

export interface Clue {
  id: string
  provinceCode: ProvinceCode
  text: string
  createdAt: Date
}
