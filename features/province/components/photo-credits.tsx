import { creditsFor } from '@/features/province/province-credits'
import { PROVINCES } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

/** Every province photo's source, author and licence: one stacked list. */
export function PhotoCredits() {
  return (
    <ul className="grid gap-6 text-[13px] leading-[1.35]">
      {PROVINCES.map((province) => (
        <li key={province.code} className="grid content-start gap-1.5">
          <span className="text-[15px] font-bold text-foreground">{province.name}</span>
          {creditsFor(province.code).map((credit) => (
            <a
              key={credit.kind}
              href={credit.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-pretty text-muted-foreground/90 underline-offset-2 hover:text-foreground hover:underline"
            >
              <span className="font-medium text-foreground/75">{copy.landing.photoKinds[credit.kind]}:</span>{' '}
              {copy.landing.photoCredit(credit.title, credit.author, credit.license)}
            </a>
          ))}
        </li>
      ))}
    </ul>
  )
}
