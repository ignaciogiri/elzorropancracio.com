import { HeartBreakIcon, HeartIcon } from '@phosphor-icons/react'

import { cn } from '@/lib/utils'
import { copy } from '@/lib/copy/es-ar'

/** Past this many errors the row collapses to one broken heart and a count. */
const MAX_HEARTS = 3

/**
 * Errors as hearts: a whole heart while there are none, then one broken
 * heart per error. Errors are unlimited (they aren't lives), so a long row
 * collapses to "×n" instead of growing.
 */
export function ErrorHearts({ errors, className }: { errors: number; className?: string }) {
  const label = copy.hud.errors(errors)

  return (
    <span role="img" aria-label={label} title={label} className={cn('inline-flex items-center gap-0.5', className)}>
      {errors === 0 ? (
        <HeartIcon weight="fill" aria-hidden className="text-red-400" />
      ) : errors <= MAX_HEARTS ? (
        Array.from({ length: errors }, (_, i) => (
          <HeartBreakIcon key={i} weight="fill" aria-hidden className="text-red-400" />
        ))
      ) : (
        <>
          <HeartBreakIcon weight="fill" aria-hidden className="text-red-400" />
          <span aria-hidden className="text-[0.8em] font-semibold tabular-nums">
            ×{errors}
          </span>
        </>
      )}
    </span>
  )
}
