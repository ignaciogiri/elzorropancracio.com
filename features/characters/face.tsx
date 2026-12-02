import { INK, Line, type Mouth, Shape, type Eyes } from './ink'

/**
 * Shared cartoon face parts: big white eyes under heavy upper lids, thick
 * brows and a mouth with three talking shapes.
 */

interface EyeProps {
  cx: number
  cy: number
  rx: number
  ry: number
  /** Pupil offset toward where the character looks. */
  look?: [number, number]
  /** 0 = wide awake, 1 = lid down to the pupil. */
  lid?: number
  skin: string
  state: Eyes
  /** Mirror the lid tilt for the other eye. */
  flip?: boolean
}

export function Eye({ cx, cy, rx, ry, look = [3, 4], lid = 0.38, skin, state, flip = false }: EyeProps) {
  const top = cy - ry
  if (state === 'closed') {
    // Lid down: skin over the eye and a soft lash curve.
    // Lid down: just a lash curve with two flicked lashes, no eye outline.
    const y = cy + ry * 0.15
    return (
      <g>
        <Line d={`M ${cx - rx * 0.95} ${y} Q ${cx} ${y + ry * 0.5} ${cx + rx * 0.95} ${y}`} w={5} />
        <Line d={`M ${cx + (flip ? -1 : 1) * rx * 0.95} ${y} l ${(flip ? -1 : 1) * rx * 0.25} ${-ry * 0.12}`} w={3.5} />
      </g>
    )
  }
  const lidY = top + ry * 2 * lid
  const tilt = (flip ? -1 : 1) * ry * 0.18
  return (
    <g>
      <Shape d={ellipse(cx, cy, rx, ry)} fill="#fffdf6" w={5} />
      <ellipse cx={cx + look[0]} cy={cy + look[1]} rx={rx * 0.42} ry={ry * 0.46} fill={INK} />
      <ellipse cx={cx + look[0] - rx * 0.15} cy={cy + look[1] - ry * 0.18} rx={rx * 0.13} ry={ry * 0.12} fill="#fffdf6" />
      {/* Heavy upper lid, cut with a strong ink edge. */}
      <path
        d={`M ${cx - rx - 2} ${top - 2} L ${cx + rx + 2} ${top - 2} L ${cx + rx + 2} ${lidY - tilt} Q ${cx} ${lidY + ry * 0.12} ${cx - rx - 2} ${lidY + tilt} Z`}
        fill={skin}
      />
      <Line d={`M ${cx - rx * 1.02} ${lidY + tilt} Q ${cx} ${lidY + ry * 0.12} ${cx + rx * 1.02} ${lidY - tilt}`} w={5} />
      <Shape d={ellipse(cx, cy, rx, ry)} fill="none" w={5} />
    </g>
  )
}

interface MouthProps {
  cx: number
  cy: number
  width: number
  state: Mouth
  /** Inside of the mouth and tongue colors. */
  dark?: string
  tongue?: string
  teeth?: boolean
}

export function MouthShape({ cx, cy, width, state, dark = '#4a1316', tongue = '#e0646c', teeth = true }: MouthProps) {
  const half = width / 2
  if (state === 'closed') {
    return (
      <g>
        <Line d={`M ${cx - half} ${cy - 3} Q ${cx} ${cy + width * 0.22} ${cx + half} ${cy - 5}`} w={4.5} />
        <Line d={`M ${cx + half - 3} ${cy - 9} Q ${cx + half + 3} ${cy - 4} ${cx + half + 1} ${cy + 1}`} w={3} />
      </g>
    )
  }
  const depth = state === 'mid' ? width * 0.34 : width * 0.7
  const lip = state === 'mid' ? width * 0.06 : width * 0.1
  const d = `M ${cx - half} ${cy - lip} Q ${cx} ${cy - lip * 1.6} ${cx + half} ${cy - lip} Q ${cx + half * 0.7} ${cy + depth} ${cx} ${cy + depth} Q ${cx - half * 0.7} ${cy + depth} ${cx - half} ${cy - lip} Z`
  return (
    <Shape
      d={d}
      fill={dark}
      w={5}
      shade={teeth ? `M ${cx - half} ${cy - lip * 3} L ${cx + half} ${cy - lip * 3} L ${cx + half} ${cy - lip + depth * 0.18} Q ${cx} ${cy - lip + depth * 0.3} ${cx - half} ${cy - lip + depth * 0.18} Z` : undefined}
      shadeFill="#fffdf6"
      light={`M ${cx - half * 0.6} ${cy + depth} Q ${cx} ${cy + depth * 0.45} ${cx + half * 0.6} ${cy + depth} Z`}
      lightFill={tongue}
    />
  )
}

export function ellipse(cx: number, cy: number, rx: number, ry: number): string {
  return `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`
}
