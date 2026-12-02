import { cn } from 'cn'

import { getProvince, REGION_LABELS } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'
import { copy } from '@/lib/copy/es-ar'

/**
 * The atlas data row: capital and region. A small dim
 * label over the fact itself, which carries the weight. Shared by the Ficha
 * and the scene title so they match.
 */
export function ProvinceFacts({ code, className }: { code: ProvinceCode; className?: string }) {
  const province = getProvince(code)
  const facts = [
    { label: copy.sheet.capital, value: province.capital },
    { label: copy.sheet.region, value: REGION_LABELS[province.region] },
  ]
  return (
    <dl className={cn('grid grid-cols-2 gap-x-6 gap-y-5', className)}>
      {facts.map((fact) => (
        <div key={fact.label} className="grid min-w-0 content-start gap-1">
          <dt className="text-[0.6875rem] font-medium tracking-[0.14em] uppercase opacity-55">{fact.label}</dt>
          <dd className="text-lg leading-tight font-medium text-balance tabular-nums">{fact.value}</dd>
        </div>
      ))}
    </dl>
  )
}
