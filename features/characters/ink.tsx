import { useId } from 'react'

/**
 * Drawing kit for the 90s cel look: every shape gets a dark ink outline drawn
 * BEHIND its fill (so only the outer half of the stroke shows, giving bolder
 * silhouettes than inner lines), plus at most one hard-edged shadow shape
 * clipped to it. No gradients anywhere.
 */

export const INK = '#2b1710'

export type Mouth = 'closed' | 'mid' | 'open'
export type Eyes = 'open' | 'closed'

export interface CharacterArtProps {
  mouth?: Mouth
  eyes?: Eyes
  /** Override to crop, e.g. a head-and-shoulders portrait. */
  viewBox?: string
  className?: string
  title?: string
}

/** SVG ids can't contain the colons React's useId() produces. */
export function useSvgId(prefix: string): string {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
}

interface ShapeProps {
  d: string
  fill: string
  /** Ink stroke width; the visible outline is half of it. */
  w?: number
  /** One hard shadow shape, clipped to `d`. */
  shade?: string
  shadeFill?: string
  /** Optional hard highlight shape, clipped to `d`. */
  light?: string
  lightFill?: string
}

export function Shape({ d, fill, w = 8, shade, shadeFill, light, lightFill }: ShapeProps) {
  const clip = useSvgId('clip')
  const needsClip = Boolean(shade || light)
  return (
    <g>
      {w > 0 && (
        <path d={d} fill="none" stroke={INK} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
      )}
      <path d={d} fill={fill} />
      {needsClip && (
        <>
          <clipPath id={clip}>
            <path d={d} />
          </clipPath>
          <g clipPath={`url(#${clip})`}>
            {shade && <path d={shade} fill={shadeFill} />}
            {light && <path d={light} fill={lightFill} />}
          </g>
        </>
      )}
    </g>
  )
}

/** An inked line (folds, creases, brows), with round caps. */
export function Line({ d, w = 3.5, color = INK }: { d: string; w?: number; color?: string }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
}

/** Wraps a full-body character in its SVG root. */
export function CharacterSvg({
  viewBox = '0 0 400 800',
  className,
  title,
  children,
}: {
  viewBox?: string
  className?: string
  title?: string
  children: React.ReactNode
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  )
}
