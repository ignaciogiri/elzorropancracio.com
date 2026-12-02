import { ArrowLeftIcon } from '@phosphor-icons/react/dist/ssr'
import type { Metadata } from 'next'
import Link from 'next/link'

import { MusicCredits } from '@/features/music/components/music-credits'
import { PhotoCredits } from '@/features/province/components/photo-credits'
import { copy } from '@/lib/copy/es-ar'

export const metadata: Metadata = {
  title: copy.landing.credits,
}

/** Where every province and animal photo, and every song, comes from. */
export default function CreditsPage() {
  return (
    <main className="mx-auto grid max-w-2xl gap-10 px-6 pt-10 pb-24 sm:pt-16">
      <Link
        href="/"
        className="inline-flex items-center gap-2 justify-self-start text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        <ArrowLeftIcon weight="bold" className="size-4" aria-hidden />
        {copy.landing.backHome}
      </Link>
      <header className="grid gap-3">
        <h1 className="type-heading text-4xl text-balance sm:text-5xl">{copy.landing.credits}</h1>
        <p className="text-pretty text-muted-foreground">{copy.landing.creditsLede}</p>
      </header>
      <section aria-labelledby="photo-credits" className="grid gap-4">
        <h2 id="photo-credits" className="type-heading text-2xl text-balance">
          {copy.landing.photosCredits}
        </h2>
        <PhotoCredits />
      </section>
      <MusicCredits />
    </main>
  )
}
