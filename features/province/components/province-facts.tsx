import { cn } from 'cn'

import { getProvince, REGION_LABELS } from '@/features/province/province-data'
import { provinceStats } from '@/features/province/province-stats'
import type { ProvinceCode } from '@/features/province/types/province'
import { copy } from '@/lib/copy/es-ar'

const number = new Intl.NumberFormat('es-AR')

/**
 * The atlas data row: capital, population, area and region. A small dim
 * label over the fact itself, which carries the weight. Shared by the Ficha
 * and the scene title so they match.
 */
export function ProvinceFacts({ code, className }: { code: ProvinceCode; className?: string }) {
  const province = getProvince(code)
  const stats = provinceStats(code)
  const facts = [
    { label: copy.sheet.capital, value: province.capital },
    { label: copy.sheet.population, value: copy.sheet.people(number.format(stats.population)) },
    { label: copy.sheet.area, value: copy.sheet.km2(number.format(stats.areaKm2)) },
    { label: copy.sheet.region, value: REGION_LABELS[province.region] },
  ]
  return (
    <dl className={cn('grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4', className)}>
      {facts.map((fact) => (
        <div key={fact.label} className="grid min-w-0 content-start gap-1">
          <dt className="text-[0.6875rem] font-medium tracking-[0.14em] uppercase opacity-55">{fact.label}</dt>
          <dd className="text-lg leading-tight font-medium text-balance tabular-nums">{fact.value}</dd>
        </div>
      ))}
    </dl>
  )
}
