'use client'

import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { gsap, useGSAP } from '@/lib/gsap'

import { backgroundSize, paintedImage } from '../scene-painter'

/**
 * The painted backdrop: the province photo through the paint shader, with a
 * slow Ken Burns push and a pointer parallax. The raw photo shows (blurred)
 * for the instant it takes to paint, then crossfades.
 */
export function SceneBackdrop({ photo }: { photo: string }) {
  const [painted, setPainted] = useState<string | null>(null)
  const layer = useRef<HTMLDivElement>(null)
  const drift = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    let alive = true
    setPainted(null)
    void paintedImage(photo, { ...backgroundSize(), radius: 6 }).then((url) => {
      if (alive) setPainted(url)
    })
    return () => {
      alive = false
    }
  }, [photo])

  // Ken Burns: a slow push, yoyo.
  useGSAP(
    () => {
      if (reduced || !drift.current) return
      gsap.fromTo(
        drift.current,
        { scale: 1.08, xPercent: -1 },
        { scale: 1.15, xPercent: 1, duration: 26, ease: 'sine.inOut', repeat: -1, yoyo: true }
      )
    },
    { dependencies: [reduced] }
  )

  // Pointer parallax, eased.
  useEffect(() => {
    if (reduced) return
    const el = layer.current
    if (!el) return
    const toX = gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' })
    const toY = gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3.out' })
    const onMove = (event: PointerEvent) => {
      toX(((event.clientX / window.innerWidth) - 0.5) * -22)
      toY(((event.clientY / window.innerHeight) - 0.5) * -14)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduced])

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#2a1710]" aria-hidden>
      <div ref={layer} className="absolute -inset-6">
        <div ref={drift} className="absolute inset-0">
          <img
            src={photo}
            alt=""
            crossOrigin="anonymous"
            className="absolute inset-0 size-full object-cover blur-md saturate-150"
          />
          {painted && (
            <img
              src={painted}
              alt=""
              className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-700 [&.is-ready]:opacity-100"
              onLoad={(e) => e.currentTarget.classList.add('is-ready')}
            />
          )}
        </div>
      </div>
      {/* Depth: the far top softens, the ground darkens toward the band. */}
      <div className="absolute inset-x-0 top-0 h-[28%] [mask-image:linear-gradient(black,transparent)] backdrop-blur-[3px]" />
      <div className="absolute inset-x-0 bottom-0 h-[38%] bg-linear-to-t from-[#1b0e09]/70 to-transparent" />
    </div>
  )
}
