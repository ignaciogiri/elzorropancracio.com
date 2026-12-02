import {
  ArrowRightIcon,
  GithubLogoIcon,
  InstagramLogoIcon,
  LinkedinLogoIcon,
  ThreadsLogoIcon,
  XLogoIcon,
} from '@phosphor-icons/react/dist/ssr'
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { Marquee } from '@/components/ui/marquee'
import { animalPhoto, PROVINCES } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

const SOCIAL_ICONS = {
  instagram: InstagramLogoIcon,
  linkedin: LinkedinLogoIcon,
  github: GithubLogoIcon,
  threads: ThreadsLogoIcon,
  x: XLogoIcon,
} as const

/** Static, server-rendered content below the hero; `scoreboard` goes before the credits. */
export function LandingSections({ scoreboard }: { scoreboard?: ReactNode }) {
  return (
    <div className="relative z-10 bg-background">
      {/* The map fades into the page: no card edge, so no corners over the hero's shading. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-40 h-40 bg-linear-to-b from-transparent to-background" />
      <section id="how-to-play" className="mx-auto grid max-w-5xl gap-10 px-6 py-20">
        <h2 className="type-heading text-center text-4xl text-balance sm:text-5xl">{copy.landing.howTitle}</h2>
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
        <h2 className="type-heading mx-auto max-w-5xl px-6 text-center text-4xl text-balance sm:text-5xl">
          {copy.landing.animalsTitle}
        </h2>
        <Marquee speed={0.6} pauseOnHover>
          {PROVINCES.map((p, i) => (
            <figure
              key={p.code}
              className="mx-3 grid w-44 gap-2"
              style={{ transform: `rotate(${i % 2 ? 2 : -2}deg)` }}
            >
              {/* Cropped to fill: every card the same shape, no letterbox gaps.
                  A plain fill (no glass blur): blur renders badly when tilted. */}
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted shadow-[0_12px_28px_-12px_rgb(0_0_0/0.7)] ring-1 ring-white/12">
                <Image src={animalPhoto(p.code)} alt={p.animal} fill sizes="352px" className="object-cover" />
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

      <footer className="mx-auto grid max-w-5xl justify-items-center gap-5 px-6 pt-10 pb-20 text-center">
        <h2 className="type-heading text-2xl ">{copy.landing.creditsTitle}</h2>
        <p className="max-w-3xl text-[clamp(20px,2vw,26px)] leading-snug text-balance text-muted-foreground">
          {copy.landing.creditsBefore}
          {copy.landing.authors.map((author, i) => (
            <span key={author.name}>
              {i > 0 && copy.landing.creditsAnd}
              {author.url ? (
                <a
                  href={author.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-primary"
                >
                  {author.name}
                </a>
              ) : (
                author.name
              )}
            </span>
          ))}
          {copy.landing.creditsAfter}
        </p>
        {/* Where to find each of the authors. */}
        <ul className="flex flex-wrap justify-center gap-x-12 gap-y-5">
          {copy.landing.authors.map((author) => (
            <li key={author.name} className="grid justify-items-center gap-2">
              <span className="text-[15px] font-medium text-foreground/85">{author.name}</span>
              <div className="flex items-center gap-1">
                {author.social.map(({ network, url }) => {
                  const Icon = SOCIAL_ICONS[network]
                  const label = copy.landing.socialLabel(copy.landing.networks[network], author.name)
                  return (
                    <a
                      key={network}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={label}
                      title={label}
                      className="grid size-10 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-white/[0.07] hover:text-foreground"
                    >
                      <Icon weight="fill" className="size-5" aria-hidden />
                    </a>
                  )
                })}
              </div>
            </li>
          ))}
        </ul>
        {/* The fine print, last and small. */}
        {/* Two lines: the sentence whole, the link under it. */}
        <p className="mt-10 grid justify-items-center gap-1 text-[13px] leading-relaxed text-muted-foreground">
          <span className="whitespace-nowrap max-sm:whitespace-normal">{copy.landing.creditsRebuilt}</span>
          <Link
            href="/creditos"
            className="font-medium whitespace-nowrap text-foreground/80 underline-offset-4 hover:text-foreground hover:underline"
          >
            {copy.landing.photoCredits}
            <ArrowRightIcon weight="bold" className="ml-1.5 inline size-3 align-[-0.1em]" aria-hidden />
          </Link>
        </p>
      </footer>
    </div>
  )
}
