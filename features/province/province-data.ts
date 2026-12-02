import { copy } from '@/lib/copy/es-ar'
import { mediaUrl } from '@/lib/media'

import type { Province, ProvinceCode, Region } from './types/province'

/**
 * Ported from the 2011 `pancracio.sql` dump (its province and clue tables), with the HTML entities decoded and the truncated Tierra del Fuego
 * name restored.
 */
export const PROVINCES: readonly Province[] = [
  {
    code: 1,
    name: 'Ciudad de Buenos Aires',
    fullName: 'Capital Federal (Ciudad de Buenos Aires)',
    capital: 'Ciudad Autónoma de Buenos Aires',
    region: 'centro',
    animal: 'Paloma',
    animalGender: 'f',
    caption: 'Casa Rosada',
    clue: 'Me dijo que quería conocer la Casa Rosada.',
    pin: [-58.38, -34.6],
  },
  {
    code: 2,
    name: 'Buenos Aires',
    fullName: 'Provincia de Buenos Aires',
    capital: 'La Plata',
    region: 'centro',
    animal: 'Caballo',
    caption: 'Ciudad de Mar del Plata',
    clue: 'Buscaba una gorra. Dijo que en Mar del Plata hay mucho sol.',
    pin: [-60.6, -36.6],
  },
  {
    code: 3,
    name: 'Santa Fe',
    fullName: 'Provincia de Santa Fe',
    capital: 'Santa Fe',
    region: 'centro',
    animal: 'Vaca',
    animalGender: 'f',
    caption: 'Monumento a la Bandera',
    clue: 'Me estuvo haciendo preguntas sobre las ruinas de Cayastá.',
    pin: [-61.0, -30.7],
  },
  {
    code: 4,
    name: 'Entre Ríos',
    fullName: 'Provincia de Entre Ríos',
    capital: 'Paraná',
    region: 'centro',
    animal: 'Surubí',
    caption: 'Palacio San José (Residencia de J. J. de Urquiza)',
    clue: 'Quería conocer la residencia de Justo José de Urquiza.',
    pin: [-59.2, -32.0],
  },
  {
    code: 5,
    name: 'Corrientes',
    fullName: 'Provincia de Corrientes',
    capital: 'Corrientes',
    region: 'nea',
    animal: 'Yacaré',
    caption: 'Esteros del Iberá',
    clue: 'Me dijo que quería conocer la ciudad en donde nació San Martín.',
    pin: [-57.9, -28.9],
  },
  {
    code: 6,
    name: 'Misiones',
    fullName: 'Provincia de Misiones',
    capital: 'Posadas',
    region: 'nea',
    animal: 'Yaguareté',
    caption: 'Cataratas del Iguazú',
    clue: 'Quería conocer las cataratas del Iguazú.',
    pin: [-54.7, -26.9],
  },
  {
    code: 7,
    name: 'Formosa',
    fullName: 'Provincia de Formosa',
    capital: 'Formosa',
    region: 'nea',
    animal: 'Tucán',
    caption: 'Bañado',
    clue: 'Quería viajar a la ciudad de Clorinda.',
    pin: [-60.2, -24.6],
  },
  {
    code: 8,
    name: 'Chaco',
    fullName: 'Provincia del Chaco',
    capital: 'Resistencia',
    region: 'nea',
    animal: 'Carpincho',
    caption: 'Ciudad de Resistencia (capital)',
    clue: 'Quería viajar a la ciudad de Resistencia.',
    pin: [-60.8, -26.5],
  },
  {
    code: 9,
    name: 'Jujuy',
    fullName: 'Provincia de Jujuy',
    capital: 'San Salvador de Jujuy',
    region: 'noa',
    animal: 'Vicuña',
    animalGender: 'f',
    caption: 'Quebrada de Humahuaca (Cerro de los Siete Colores)',
    clue: 'Quería conocer la Quebrada de Humahuaca.',
    pin: [-65.8, -23.2],
  },
  {
    code: 10,
    name: 'Salta',
    fullName: 'Provincia de Salta',
    capital: 'Salta',
    region: 'noa',
    animal: 'Llama',
    animalGender: 'f',
    caption: 'Cafayate',
    clue: 'Estaba interesado en los vinos de Cafayate.',
    pin: [-64.6, -24.6],
  },
  {
    code: 11,
    name: 'Tucumán',
    fullName: 'Provincia de Tucumán',
    capital: 'San Miguel de Tucumán',
    region: 'noa',
    animal: 'Hornero',
    caption: 'Casa de la Independencia',
    clue: 'Estaba interesado en libros acerca de nuestra Independencia.',
    pin: [-65.35, -27.0],
  },
  {
    code: 12,
    name: 'Catamarca',
    fullName: 'Provincia de Catamarca',
    capital: 'San Fernando del Valle de Catamarca',
    region: 'noa',
    animal: 'Suri',
    caption: 'Cuesta del Portezuelo',
    clue: 'Quería conocer la Cuesta del Portezuelo.',
    pin: [-67.3, -27.3],
  },
  {
    code: 13,
    name: 'La Rioja',
    fullName: 'Provincia de La Rioja',
    capital: 'La Rioja',
    region: 'cuyo',
    animal: 'Cabra',
    animalGender: 'f',
    caption: 'Talampaya',
    clue: 'Leía un libro con la historia del caudillo Facundo Quiroga.',
    pin: [-67.2, -29.8],
  },
  {
    code: 14,
    name: 'Santiago del Estero',
    fullName: 'Provincia de Santiago del Estero',
    capital: 'Santiago del Estero',
    region: 'noa',
    animal: 'Quirquincho',
    caption: 'Santiago del Estero (capital)',
    clue: 'Tenía un bombo legüero para tocar chacareras.',
    pin: [-63.4, -27.9],
  },
  {
    code: 15,
    name: 'Córdoba',
    fullName: 'Provincia de Córdoba',
    capital: 'Córdoba',
    region: 'centro',
    animal: 'Burrito',
    caption: 'Universidad Nacional de Córdoba',
    clue: 'Quería conocer la Universidad más antigua de Argentina.',
    pin: [-64.0, -32.0],
  },
  {
    code: 16,
    name: 'San Luis',
    fullName: 'Provincia de San Luis',
    capital: 'San Luis',
    region: 'cuyo',
    animal: 'Venado de las pampas',
    caption: 'Ciudad de San Luis (capital)',
    clue: 'Me dijo que iba a visitar a un amigo puntano.',
    pin: [-66.2, -33.8],
  },
  {
    code: 17,
    name: 'San Juan',
    fullName: 'Provincia de San Juan',
    capital: 'San Juan',
    region: 'cuyo',
    animal: 'Cóndor',
    caption: 'Ischigualasto',
    clue: 'Me solicitó información acerca de Ischigualasto.',
    pin: [-68.9, -30.6],
  },
  {
    code: 18,
    name: 'Mendoza',
    fullName: 'Provincia de Mendoza',
    capital: 'Mendoza',
    region: 'cuyo',
    animal: 'Mula',
    animalGender: 'f',
    caption:
      'Cerro Aconcagua. Es el más alto de América (6.961 m sobre el nivel del mar)',
    clue: 'Me dijo que quería escalar el Aconcagua.',
    pin: [-68.6, -34.6],
  },
  {
    code: 19,
    name: 'La Pampa',
    fullName: 'Provincia de La Pampa',
    capital: 'Santa Rosa',
    region: 'centro',
    animal: 'Ñandú',
    caption: 'Caldén',
    clue: 'Quería viajar a General Pico.',
    pin: [-65.4, -37.2],
  },
  {
    code: 20,
    name: 'Neuquén',
    fullName: 'Provincia del Neuquén',
    capital: 'Neuquén',
    region: 'patagonia',
    animal: 'Guanaco',
    caption: 'Lago Tromen y Volcán Lanín',
    clue: 'Me dijo que pensaba escalar el volcán Lanín.',
    pin: [-69.9, -38.7],
  },
  {
    code: 21,
    name: 'Río Negro',
    fullName: 'Provincia de Río Negro',
    capital: 'Viedma',
    region: 'patagonia',
    animal: 'Pudú',
    caption: 'Lago Nahuel Huapi. Cerca de Bariloche.',
    clue: 'Quería viajar a Bariloche.',
    pin: [-67.3, -40.2],
  },
  {
    code: 22,
    name: 'Chubut',
    fullName: 'Provincia del Chubut',
    capital: 'Rawson',
    region: 'patagonia',
    animal: 'Ballena',
    animalGender: 'f',
    caption: 'Parque Nacional Los Alerces',
    clue: 'Me pidió información acerca del Parque Nacional Los Alerces.',
    pin: [-68.6, -43.8],
  },
  {
    code: 23,
    name: 'Santa Cruz',
    fullName: 'Provincia de Santa Cruz',
    capital: 'Río Gallegos',
    region: 'patagonia',
    animal: 'Huemul',
    caption: 'Glaciar Perito Moreno',
    clue: 'Quería conocer el Glaciar Perito Moreno.',
    pin: [-69.6, -48.7],
  },
  {
    code: 24,
    name: 'Tierra del Fuego',
    fullName:
      'Provincia de Tierra del Fuego, Antártida e Islas del Atlántico Sur',
    capital: 'Ushuaia',
    region: 'patagonia',
    animal: 'Pingüino',
    caption: 'Faro del Fin del Mundo',
    clue: 'Quería conocer la ciudad más austral del mundo.',
    pin: [-67.9, -54.3],
  },
]

export const PROVINCE_COUNT = PROVINCES.length

export const REGION_LABELS: Record<Region, string> = {
  noa: 'Noroeste',
  nea: 'Noreste',
  centro: 'Centro y Litoral',
  cuyo: 'Cuyo',
  patagonia: 'Patagonia',
}

export const REGION_ORDER: readonly Region[] = [
  'noa',
  'nea',
  'cuyo',
  'centro',
  'patagonia',
]

/** Board-game colors for the 3D map, one family per region. */
export const REGION_COLORS: Record<Region, readonly string[]> = {
  // Earth tones after the ranger's painting; one family per region.
  noa: ['#c8955f', '#d2a26e', '#c29672', '#d9b07e', '#b08d70'],
  nea: ['#979c6c', '#8a9062', '#a4a97a', '#7e875c'],
  centro: ['#dcc07e', '#d0b16b', '#e4cb92', '#c6a663', '#d7b875', '#ccad69'],
  cuyo: ['#a8765f', '#9a6a55', '#b4846c', '#8d604c'],
  patagonia: ['#a3b29c', '#91a291', '#b3bfaa', '#85988c', '#bcc6b3'],
}

export function getProvince(code: ProvinceCode): Province {
  // PROVINCES is ordered by code, 1-based.
  const province = PROVINCES[code - 1]
  if (!province || province.code !== code) {
    throw new Error(`Unknown province code: ${code}`)
  }
  return province
}

export function isProvinceCode(value: number): value is ProvinceCode {
  return Number.isInteger(value) && value >= 1 && value <= PROVINCE_COUNT
}

/** The city gets its own brick red: in a centro ochre it vanished into Buenos Aires. */
const CABA_COLOR = '#c2573b'

export function provinceColor(code: ProvinceCode): string {
  if (code === 1) return CABA_COLOR
  const { region } = getProvince(code)
  const palette = REGION_COLORS[region]
  const index = PROVINCES.filter((p) => p.region === region).findIndex(
    (p) => p.code === code
  )
  return palette[index % palette.length] ?? palette[0] ?? '#f2d16b'
}

/** High-res Wikimedia Commons photo (credits in province-credits.ts), 1600×1091. */
export function provincePhoto(code: ProvinceCode): string {
  return mediaUrl(`provinces/${code}.jpg`)
}

/** High-res Wikimedia Commons photo (credits in province-credits.ts), 1200×900. */
export function animalPhoto(code: ProvinceCode): string {
  return mediaUrl(`animals/${code}.jpg`)
}


/** "el huemul", "la vicuña": the animal with its Spanish article. */
export function animalWithArticle(province: Province): string {
  return `${province.animalGender === 'f' ? 'la' : 'el'} ${province.animal.toLowerCase()}`
}

/** Province name with its Spanish article, as the 2011 game phrased it. */
export function withArticle(province: Province): string {
  return `${copy.dialogue.article} ${province.fullName}`
}
