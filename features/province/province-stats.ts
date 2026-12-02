import type { ProvinceCode } from './types/province'

export interface ProvinceStats {
  /** 2022 national census (INDEC, final results). */
  population: number
  /** Surface area in km²; Tierra del Fuego excludes the Antarctic sector and South Atlantic islands. */
  areaKm2: number
}

/** Source: INDEC Censo 2022 and provincial areas, as tabled on es.wikipedia "Provincias de Argentina". */
export const PROVINCE_STATS: Record<ProvinceCode, ProvinceStats> = {
  1: { population: 3_121_707, areaKm2: 203 },
  2: { population: 17_523_996, areaKm2: 307_571 },
  3: { population: 3_544_908, areaKm2: 133_007 },
  4: { population: 1_425_578, areaKm2: 78_781 },
  5: { population: 1_212_696, areaKm2: 88_199 },
  6: { population: 1_278_873, areaKm2: 29_801 },
  7: { population: 607_419, areaKm2: 72_066 },
  8: { population: 1_129_606, areaKm2: 99_633 },
  9: { population: 811_611, areaKm2: 53_219 },
  10: { population: 1_440_672, areaKm2: 155_488 },
  11: { population: 1_731_820, areaKm2: 22_524 },
  12: { population: 429_562, areaKm2: 102_602 },
  13: { population: 383_865, areaKm2: 89_680 },
  14: { population: 1_060_906, areaKm2: 136_351 },
  15: { population: 3_840_905, areaKm2: 165_321 },
  16: { population: 542_069, areaKm2: 76_748 },
  17: { population: 822_853, areaKm2: 89_651 },
  18: { population: 2_043_540, areaKm2: 148_827 },
  19: { population: 361_859, areaKm2: 143_440 },
  20: { population: 710_814, areaKm2: 94_078 },
  21: { population: 750_768, areaKm2: 203_013 },
  22: { population: 592_621, areaKm2: 224_686 },
  23: { population: 337_226, areaKm2: 243_943 },
  24: { population: 185_732, areaKm2: 21_571 },
}

export function provinceStats(code: ProvinceCode): ProvinceStats {
  return PROVINCE_STATS[code]
}

/** Size rank among the 24 jurisdictions, 1 = largest. */
export function areaRank(code: ProvinceCode): number {
  const area = PROVINCE_STATS[code].areaKm2
  return Object.values(PROVINCE_STATS).filter((s) => s.areaKm2 > area).length + 1
}
