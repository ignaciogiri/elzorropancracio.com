export type ProvinceCode =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21
  | 22
  | 23
  | 24

export type Region = 'noa' | 'nea' | 'centro' | 'cuyo' | 'patagonia'

export interface Province {
  code: ProvinceCode
  /** Short name, e.g. "Santa Fe". */
  name: string
  /** Name as the original game said it after "la": "Provincia de Santa Fe". */
  fullName: string
  capital: string
  region: Region
  /** The animal that lives there and talks to the player. */
  animal: string
  /** Grammatical gender of `animal`, for "el huemul" / "la vicuña". */
  animalGender?: 'f'
  /** Caption of the province photo. */
  caption: string
  /** Clue an animal gives when Pancracio is heading HERE next. */
  clue: string
  /** Pin location: [longitude, latitude]. */
  pin: readonly [number, number]
}
