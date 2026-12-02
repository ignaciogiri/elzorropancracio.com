import { mediaUrl } from '@/lib/media'

import type { ProvinceCode } from './types/province'

/**
 * Short, silent, looping clips for the province card (Ficha). Sourced from
 * Wikimedia Commons under CC BY / CC BY-SA, which require crediting the author
 * and linking the license. Trimmed to 9–10 s, 1280 px H.264 and stored in Blob
 * at media/v1/videos/{code}.mp4 with a poster at {code}.jpg.
 * Provinces without a clip fall back to their photo.
 */
export interface VideoCredit {
  /** What the clip shows. */
  title: string
  author: string
  license: string
  licenseUrl: string
  sourceUrl: string
}

export const PROVINCE_VIDEOS: Partial<Record<ProvinceCode, VideoCredit>> = {
  6: {
    title: 'Garganta del Diablo, Cataratas del Iguazú',
    author: 'Arian Zwegers',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Iguazu_Falls,_Garganta_del_Diablo.webm',
  },
  7: {
    title: 'Palmares del Bañado La Estrella',
    author: 'Todo Noticias',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:El_para%C3%ADso_salvaje_de_Formosa_-_Ba%C3%B1ado_La_Estrella.webm',
  },
  9: {
    title: 'Purmamarca y el Cerro de los Siete Colores',
    author: 'Views4k',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Purmamarca,_Las_Salinas_Grandes_de_Jujuy,_Salta_y_Cafayate.webm',
  },
  10: {
    title: 'Viñedos de Cafayate',
    author: 'Views4k',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Purmamarca,_Las_Salinas_Grandes_de_Jujuy,_Salta_y_Cafayate.webm',
  },
  21: {
    title: 'Atardecer sobre el lago Nahuel Huapi, Dina Huapi',
    author: 'Jmmuguerza',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Atardecer_en_Dina_Huapi.webm',
  },
}

export interface ProvinceVideo {
  src: string
  poster: string
  credit: VideoCredit
}

export function provinceVideo(code: ProvinceCode): ProvinceVideo | null {
  const credit = PROVINCE_VIDEOS[code]
  if (!credit) return null
  return {
    src: mediaUrl(`videos/${code}.mp4`),
    poster: mediaUrl(`videos/${code}.jpg`),
    credit,
  }
}
