import type { ProvinceCode } from '@/features/province/types/province'

/** A song the game can play, as stored in the music library (Admin → Música). */
export interface MusicTrackInfo {
  id: string
  title: string
  url: string
  /** Plays on the landing page, the map and in flight. */
  general: boolean
  /** Provinces where it plays. */
  provinces: ProvinceCode[]
  /** e.g. "Chacarera". */
  genre: string | null
  /** The attribution its license asks for (shown on the credits page). */
  credit: string | null
  /** Where the recording comes from. */
  sourceUrl: string | null
}

/** Where the music plays: everywhere outside a province, or in one. */
export type MusicPlace = 'general' | ProvinceCode

/** Uploaded songs go here in Blob. */
export const MUSIC_FOLDER = 'media/v1/audio/music/'

/** The songs for a place: the province's own, else the general ones. */
export function tracksFor(library: readonly MusicTrackInfo[], place: MusicPlace): MusicTrackInfo[] {
  const general = library.filter((t) => t.general)
  if (place === 'general') return general
  const own = library.filter((t) => t.provinces.includes(place))
  return own.length > 0 ? own : general
}
