'use client'

import { useEffect, useRef } from 'react'
import { useTempus } from 'tempus/react'

import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'

interface Piece {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rotation: number
  spin: number
  wobble: number
  color: string
}

// Argentine flag celeste and white, the sun's gold, and Pancracio's orange.
const COLORS = ['#74acdf', '#ffffff', '#f6b40e', '#e8743b', '#74acdf', '#ffffff']
const GRAVITY = 900
const DRAG = 0.985

/** One celebratory burst, drawn on the shared Tempus frame loop. */
export function Confetti({ count = 180 }: { count?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pieces = useRef<Piece[]>([])
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || reduced) return
    const dpr = Math.min(window.devicePixelRatio, 2)
    const { innerWidth: w, innerHeight: h } = window
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)

    pieces.current = Array.from({ length: count }, (_, i) => {
      const fromLeft = i % 2 === 0
      const angle = (fromLeft ? -60 : -120) * (Math.PI / 180) + (Math.random() - 0.5) * 0.7
      const speed = 700 + Math.random() * 650
      return {
        x: fromLeft ? -10 : w + 10,
        y: h * 0.75,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 6 + Math.random() * 8,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 14,
        wobble: Math.random() * Math.PI * 2,
        color: COLORS[i % COLORS.length] ?? '#ffffff',
      }
    })
  }, [count, reduced])

  useTempus(({ deltaTime }) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || pieces.current.length === 0) return
    const dt = Math.min(deltaTime / 1000, 1 / 30)
    const h = window.innerHeight
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    pieces.current = pieces.current.filter((p) => p.y < h + 40)
    for (const p of pieces.current) {
      p.vx *= DRAG
      p.vy = p.vy * DRAG + GRAVITY * dt
      p.wobble += dt * 8
      p.x += (p.vx + Math.sin(p.wobble) * 40) * dt
      p.y += p.vy * dt
      p.rotation += p.spin * dt

      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rotation)
      ctx.scale(1, Math.cos(p.wobble))
      ctx.fillStyle = p.color
      ctx.strokeStyle = 'rgb(0 0 0 / 0.08)'
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
      ctx.strokeRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
      ctx.restore()
    }
  })

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-40 size-full" />
}
