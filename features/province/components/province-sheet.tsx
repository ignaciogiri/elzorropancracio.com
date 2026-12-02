'use client'

import { XIcon } from '@phosphor-icons/react'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

import { Button } from '@/components/ui/button'
import { creditsFor } from '@/features/province/province-credits'
import { galleryFor } from '@/features/province/province-gallery'
import { provinceVideo } from '@/features/province/province-videos'
import { animalPhoto, getProvince, provincePhoto, REGION_LABELS } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'
import { dialogueBook } from '@/features/dialogue/dialogue-book'
import { copy } from '@/lib/copy/es-ar'
import { gsap, useGSAP } from '@/lib/gsap'

import { ProvinceFacts } from './province-facts'
import { ProvinceOutline } from './province-outline'

/** The small tracked-out caps over each part of the page. */
const KICKER = 'text-[0.6875rem] font-medium tracking-[0.16em] uppercase text-muted-foreground'

export interface SheetVideo {
  src: string
  poster: string
  credit: { title: string; author: string; license: string; licenseUrl?: string; sourceUrl: string }
}

/**
 * An atlas page for a province, in the manner of an editorial travel
 * feature: moving picture on the left; name, locator outline, data and a
 * short text on the right. Rendered over everything; Escape or "Volver"
 * closes it.
 */
export function ProvinceSheet({
  code,
  video: videoOverride,
  onClose,
}: {
  code: ProvinceCode
  video?: SheetVideo | null
  onClose: () => void
}) {
  const root = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const province = getProvince(code)
  const book = dialogueBook()
  const facts = book.facts[code] ?? []
  const animalNote = book.animal[code]
  const credits = creditsFor(code)
  const gallery = galleryFor(code)
  const video = videoOverride ?? provinceVideo(code)

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    closeButton.current?.focus()
    // Capture phase: the scene's own key handlers must not see these keys.
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Tab') return
      event.stopImmediatePropagation()
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey, true)
    const tween = gsap.fromTo(
      root.current,
      { opacity: 0, y: 24 },
      // clearProps: a leftover transform would make the fixed back button
      // scroll with the page instead of staying put.
      { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', clearProps: 'transform' }
    )
    return () => {
      window.removeEventListener('keydown', onKey, true)
      tween.kill()
      previous?.focus?.()
    }
  }, [onClose])

  // Pictures keep their frame: each fades up once as it scrolls in, and the
  // photo drifts gently inside it while you scroll (the sheet is its own scroller).
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        for (const frame of gsap.utils.toArray<HTMLElement>('[data-grow]')) {
          gsap.from(frame, {
            opacity: 0,
            y: 32,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: frame, scroller: root.current, start: 'top 92%', once: true },
          })
          const media = frame.firstElementChild
          if (!media) continue
          // Slightly larger than the frame, so the drift never shows an edge.
          gsap.fromTo(
            media,
            { scale: 1.12, yPercent: -5 },
            {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: frame,
                scroller: root.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          )
        }
      })
    },
    { scope: root, dependencies: [code] }
  )

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-labelledby="province-sheet-title"
      data-lenis-prevent
      className="fixed inset-0 z-50 overflow-y-auto bg-background text-foreground"
      onClick={(event) => event.stopPropagation()}
    >
      <Button ref={closeButton} variant="outline" size="sm" className="fixed top-5 right-5 z-10" onClick={onClose}>
        <XIcon weight="bold" data-icon="inline-start" />
        {copy.sheet.close}
      </Button>

      <div className="mx-auto grid max-w-[1600px] gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
        {/* Pictures: the clip (or the painting's photo), then more of the province. */}
        <div className="grid content-start gap-8">
          <div data-grow className="aspect-[4/3] overflow-hidden rounded-md bg-muted">
            {video ? (
              <video
                className="size-full object-cover"
                src={video.src}
                poster={video.poster}
                autoPlay
                muted
                loop
                playsInline
              />
            ) : (
              // biome-ignore lint/performance/noImgElement: remote media, art-directed crop
              <img className="size-full object-cover" src={provincePhoto(code)} alt={province.caption} />
            )}
          </div>
          {/* More of the province: landmark, capital, nature, culture. */}
          {gallery.map((photo, i) => (
            <figure key={photo.n} className="grid gap-2.5">
              <div data-grow className="aspect-[4/3] overflow-hidden rounded-md bg-muted">
                {/* biome-ignore lint/performance/noImgElement: remote media, art-directed crop */}
                <img className="size-full object-cover" src={photo.src} alt={photo.caption} loading="lazy" />
              </div>
              <figcaption className="type-meta flex items-baseline gap-3 text-muted-foreground">
                <span className="text-primary tabular-nums">{String(i + 2).padStart(2, '0')}</span>
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>

        {/* The page: name, locator, data, text. */}
        {/*
          A size container, so the name scales with this column rather than
          the window: one long word ("Corrientes") can't wrap, and at a fixed
          size it would push the outline and the data row off the page.
        */}
        <article className="@container grid grid-cols-[minmax(0,1fr)] content-start gap-12 lg:sticky lg:top-8 lg:self-start lg:pt-2">
          <div className="grid gap-6">
            {/* Kicker, name and locator: the outline sits on the name's baseline. */}
            <header className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-6 gap-y-3 pr-24 sm:pr-28">
              <p className={`${KICKER} col-span-2 text-primary`}>{copy.sheet.kicker(REGION_LABELS[province.region])}</p>
              <h2 id="province-sheet-title" className="type-place min-w-0 text-[clamp(28px,10cqi,124px)]">
                {province.name}
              </h2>
              <ProvinceOutline code={code} className="mb-[0.4cqi] h-auto w-[clamp(56px,11cqi,112px)] text-foreground" />
            </header>

            <ProvinceFacts code={code} />
          </div>

          {/* Interesting facts about the province (edited in Admin → Provincias → Ficha). */}
          {facts.length > 0 && (
            <section aria-labelledby="province-sheet-facts" className="grid max-w-[40rem] gap-5">
              <h3 id="province-sheet-facts" className={KICKER}>
                {copy.sheet.factsTitle}
              </h3>
              <ol className="grid gap-5">
                {facts.map((fact, i) => (
                  <li key={fact} className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-3">
                    <span aria-hidden className="font-heading text-[28px] leading-none text-primary tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <p className="text-[19px] leading-[1.45] text-pretty">{fact}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* The local animal: its portrait, its name as a headline, and why it belongs here. */}
          <figure className="grid max-w-[40rem] gap-5 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:items-end">
            <div className="aspect-[4/5] overflow-hidden rounded-md bg-muted">
              {/* biome-ignore lint/performance/noImgElement: remote media, art-directed crop */}
              <img className="size-full object-cover" src={animalPhoto(code)} alt={province.animal} loading="lazy" />
            </div>
            <figcaption className="grid content-end gap-3">
              <p className={KICKER}>{copy.sheet.animalKicker}</p>
              <p className="type-heading text-[clamp(28px,6cqi,44px)]">{province.animal}</p>
              {animalNote && <p className="text-[17px] leading-[1.5] text-pretty text-foreground/85">{animalNote}</p>}
            </figcaption>
          </figure>

          <div className="grid max-w-[40rem] gap-2 border-t border-foreground/15 pt-4">
            <p className={KICKER}>{copy.sheet.photosKicker}</p>
            <p className="text-xs leading-[1.5] text-muted-foreground">
              {[
                ...(video ? [{ ...video.credit, kind: 'video' }] : []),
                ...credits.map((c) => ({ ...c, kind: c.kind })),
                ...gallery.map((c) => ({ ...c, kind: `gallery-${c.n}` })),
              ].map((c) => (
                <span key={`${c.kind}-${c.sourceUrl}`}>
                  <a href={c.sourceUrl} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
                    {c.title}
                  </a>
                  , {c.author} (
                  {'licenseUrl' in c && c.licenseUrl ? (
                    <a
                      href={c.licenseUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline-offset-2 hover:underline"
                    >
                      {c.license}
                    </a>
                  ) : (
                    c.license
                  )}
                  ).{' '}
                </span>
              ))}
            </p>
          </div>
        </article>
      </div>
    </div>,
    document.body
  )
}
