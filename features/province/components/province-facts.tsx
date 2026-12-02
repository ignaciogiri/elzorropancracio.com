import { cn } from 'cn'

import { getProvince, REGION_LABELS } from '@/features/province/province-data'
import { provinceStats } from '@/features/province/province-stats'
import type { ProvinceCode } from '@/features/province/types/province'
import { copy } from '@/lib/copy/es-ar'

const number = new Intl.NumberFormat('es-AR')

/**
 * The atlas data row: capital, population, area and region in columns split
 * by thin rules. Shared by the Ficha and the scene title so they match.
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
    <dl className={cn('grid grid-cols-2 gap-y-4 sm:grid-cols-4', className)}>
      {facts.map((fact, i) => (
        <div key={fact.label} className={i % 2 === 0 ? 'pr-4 sm:[&:nth-child(3)]:border-l sm:[&:nth-child(3)]:border-current/50 sm:[&:nth-child(3)]:px-4' : 'border-l border-current/50 px-4'}>
          <dt className="type-label">{fact.label}</dt>
          <dd className="type-meta mt-0.5 opacity-80">{fact.value}</dd>
        </div>
      ))}
    </dl>
  )
}
