import { cn } from 'cn'

import { getProvince, REGION_LABELS } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'
import { copy } from '@/lib/copy/es-ar'

/**
 * The atlas data strip: capital, region and animal between two hairlines,
 * a small dim label over each fact, which carries the weight.
 */
export function ProvinceFacts({ code, className }: { code: ProvinceCode; className?: string }) {
  const province = getProvince(code)
  const facts = [
    { label: copy.sheet.capital, value: province.capital },
    { label: copy.sheet.region, value: REGION_LABELS[province.region] },
    { label: copy.sheet.animal, value: province.animal },
  ]
  return (
    <dl className={cn('grid grid-cols-2 gap-x-6 gap-y-5 border-y border-foreground/15 py-5 sm:grid-cols-3', className)}>
      {facts.map((fact) => (
        <div key={fact.label} className="grid min-w-0 content-start gap-1.5">
          <dt className="text-[0.6875rem] font-medium tracking-[0.16em] uppercase opacity-55">{fact.label}</dt>
          <dd className="text-lg leading-tight font-medium text-balance">{fact.value}</dd>
        </div>
      ))}
    </dl>
  )
}
