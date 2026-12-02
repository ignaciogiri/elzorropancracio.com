import Image from 'next/image'
import type { ReactNode } from 'react'

import { Marquee } from '@/components/ui/marquee'
import { creditsFor } from '@/features/province/province-credits'
import { animalPhoto, PROVINCES } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

/** Static, server-rendered content below the hero. */
export function LandingSections({ scoreboard }: { scoreboard?: ReactNode }) {
  return (
    <div className="relative z-10 rounded-t-[2.5rem] bg-background shadow-[0_-20px_60px_-30px_rgb(0_0_0/0.35)]">
      <section id="how-to-play" className="mx-auto grid max-w-5xl gap-10 px-6 py-20">
        <h2 className="type-heading text-4xl  text-balance sm:text-5xl">{copy.landing.howTitle}</h2>
        <ol className="grid gap-5 sm:grid-cols-3">
          {copy.landing.steps.map((step, i) => (
            <li key={step.title} className="paper grid content-start gap-2 rounded-3xl p-6">
              <span className="grid size-10 place-items-center rounded-full bg-fox type-heading text-xl  text-white">
                {i + 1}
              </span>
              <h3 className="type-heading text-xl  text-balance">{step.title}</h3>
              <p className="text-pretty text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* minmax(0,1fr) + clip: the marquee track must not widen the page. */}
      <section className="grid grid-cols-[minmax(0,1fr)] gap-6 overflow-x-clip py-16">
        <div className="mx-auto grid max-w-5xl gap-2 px-6">
          <h2 className="type-heading text-4xl  text-balance sm:text-5xl">{copy.landing.animalsTitle}</h2>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground">{copy.landing.animalsBody}</p>
        </div>
        <Marquee speed={0.6} pauseOnHover>
          {PROVINCES.map((p, i) => (
            <figure
              key={p.code}
              className="mx-3 grid w-44 gap-2"
              style={{ transform: `rotate(${i % 2 ? 2 : -2}deg)` }}
            >
              <div className="paper relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image src={animalPhoto(p.code)} alt={p.animal} fill sizes="176px" className="object-contain p-1" />
              </div>
              <figcaption className="text-center">
                <span className="block font-heading uppercase">{p.animal}</span>
                <span className="text-sm text-muted-foreground">{p.name}</span>
              </figcaption>
            </figure>
          ))}
        </Marquee>
      </section>

      {scoreboard}

      <footer className="mx-auto grid max-w-5xl gap-3 px-6 pt-10 pb-20">
        <h2 className="type-heading text-2xl ">{copy.landing.creditsTitle}</h2>
        <p className="max-w-2xl text-pretty text-muted-foreground">{copy.landing.creditsBody}</p>
        <details className="group mt-4 rounded-2xl bg-muted/50 px-5 py-4">
          <summary className="cursor-pointer font-heading uppercase select-none">
            {copy.landing.photoCredits}
          </summary>
          <p className="mt-2 text-sm text-pretty text-muted-foreground">{copy.landing.photoCreditsLede}</p>
          <ul className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
            {PROVINCES.map((province) => (
              <li key={province.code} className="grid gap-1">
                <span className="font-semibold">{province.name}</span>
                {creditsFor(province.code).map((credit) => (
                  <a
                    key={credit.kind}
                    href={credit.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-pretty text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                  >
                    <span className="font-medium">{copy.landing.photoKinds[credit.kind]}:</span>{' '}
                    {copy.landing.photoCredit(credit.title, credit.author, credit.license)}
                  </a>
                ))}
              </li>
            ))}
          </ul>
        </details>
      </footer>
    </div>
  )
}
