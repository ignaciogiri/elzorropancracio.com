'use client'

import { useEffect, useMemo, useRef } from 'react'
import {
  BufferGeometry,
  type CubicBezierCurve3,
  DoubleSide,
  Float32BufferAttribute,
  type Mesh,
  PlaneGeometry,
  ShaderMaterial,
} from 'three'

import { useGame } from '@/features/game/game-store'
import type { ProvinceCode } from '@/features/province/types/province'
import { gsap } from '@/lib/gsap'

import { legCurve, surfaceHeight } from '../flight-legs'
import { provincePin } from '../map-geometry'
import { prefersReducedMotion } from '../map-runtime'
import { NOISE_GLSL } from '../shaders/noise'

const INK_LIFT = 0.006
const HALF_WIDTH = 0.022
const SAMPLES = 260
/** Warm brown-red map ink (linear RGB). */
const INK = [0.5, 0.13, 0.07]

/**
 * A ribbon lying on the map along the flight's ground track: the route as a
 * travel-map drawing. `aLen` carries the ground distance for dash spacing,
 * `aS` the curve parameter for the reveal.
 */
export function inkRibbonGeometry(curve: CubicBezierCurve3): BufferGeometry {
  const points = curve.getSpacedPoints(SAMPLES)
  const heights = points.map((p) => surfaceHeight(p.x, p.z))
  // Soften the step where the route crosses the coast.
  const smooth = heights.map((_, i) => {
    let sum = 0
    let count = 0
    for (let k = -3; k <= 3; k++) {
      const value = heights[i + k]
      if (value === undefined) continue
      sum += value
      count++
    }
    return sum / count
  })

  const positions: number[] = []
  const params: number[] = []
  const lengths: number[] = []
  const sides: number[] = []
  const indices: number[] = []
  let travelled = 0
  points.forEach((point, i) => {
    const prev = points[Math.max(0, i - 1)] ?? point
    const next = points[Math.min(points.length - 1, i + 1)] ?? point
    if (i > 0) travelled += Math.hypot(point.x - prev.x, point.z - prev.z)
    let dx = next.x - prev.x
    let dz = next.z - prev.z
    const len = Math.hypot(dx, dz) || 1
    dx /= len
    dz /= len
    const y = (smooth[i] ?? 0) + INK_LIFT
    for (const side of [-1, 1]) {
      positions.push(point.x - dz * HALF_WIDTH * side, y, point.z + dx * HALF_WIDTH * side)
      params.push(i / SAMPLES)
      lengths.push(travelled)
      sides.push(side)
    }
    if (i < points.length - 1) {
      const a = i * 2
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('aS', new Float32BufferAttribute(params, 1))
  geometry.setAttribute('aLen', new Float32BufferAttribute(lengths, 1))
  geometry.setAttribute('aSide', new Float32BufferAttribute(sides, 1))
  geometry.setIndex(indices)
  geometry.userData.length = travelled
  return geometry
}

const vertexShader = /* glsl */ `
  attribute float aS;
  attribute float aLen;
  attribute float aSide;
  varying float vS;
  varying float vLen;
  varying float vSide;
  void main() {
    vS = aS;
    vLen = aLen;
    vSide = aSide;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// A travel-map route: round dots of warm brown-red ink, each pooling a little
// darker at its edge, popping in as the pen reaches them.
const fragmentShader = /* glsl */ `
  uniform float uReveal;
  uniform float uTotal;
  uniform float uHalfWidth;
  uniform float uOpacity;
  uniform vec3 uInk;
  varying float vS;
  varying float vLen;
  varying float vSide;
  ${NOISE_GLSL}
  void main() {
    float period = uHalfWidth * 3.3;
    float index = floor(vLen / period);
    float centerLen = (index + 0.5) * period;
    // The curve parameter at this dot's centre.
    float centerS = vS + (centerLen - vLen) / max(uTotal, 0.0001);
    if (centerS > uReveal) discard;
    float grow = smoothstep(0.0, 1.2 * period / max(uTotal, 0.0001), uReveal - centerS);
    float jitter = 0.9 + 0.14 * hash12(vec2(index, 7.0));
    float r = uHalfWidth * 0.8 * jitter * mix(0.3, 1.0, grow);
    vec2 offset = vec2(vLen - centerLen, vSide * uHalfWidth);
    float d = length(offset) + (valueNoise(offset * 220.0) - 0.5) * 0.002;
    float alpha = 1.0 - smoothstep(r - 0.0025, r + 0.0012, d);
    if (alpha < 0.01) discard;
    float rim = smoothstep(r * 0.5, r, d);
    vec3 ink = mix(uInk, uInk * 0.7, rim * 0.55);
    ink *= 0.94 + 0.08 * valueNoise(offset * 600.0 + index);
    gl_FragColor = vec4(ink, alpha * uOpacity);
    #include <colorspace_fragment>
  }
`

export function inkMaterial(opacity: number, total: number): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    uniforms: {
      uReveal: { value: 0 },
      uTotal: { value: total },
      uHalfWidth: { value: HALF_WIDTH },
      uOpacity: { value: opacity },
      uInk: { value: INK },
    },
  })
}

/** Faint traces of the legs already flown. */
export function RouteHistory() {
  const trail = useGame((s) => s.trail)
  const phase = useGame((s) => s.phase)
  if (phase === 'idle') return null
  const legs: { from: ProvinceCode | null; to: ProvinceCode }[] = trail.map((to, i) => ({
    from: i === 0 ? null : (trail[i - 1] ?? null),
    to,
  }))
  return (
    <>
      {legs.map((leg, i) => (
        <TraceLeg key={`${leg.from ?? 'station'}-${leg.to}-${i}`} from={leg.from} to={leg.to} />
      ))}
    </>
  )
}

function TraceLeg({ from, to }: { from: ProvinceCode | null; to: ProvinceCode }) {
  const { geometry, material } = useMemo(() => {
    const g = inkRibbonGeometry(legCurve(from, to))
    const m = inkMaterial(0.38, Number(g.userData.length) || 1)
    const reveal = m.uniforms.uReveal
    if (reveal) reveal.value = 1
    return { geometry: g, material: m }
  }, [from, to])
  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material]
  )
  return <mesh geometry={geometry} material={material} renderOrder={2} />
}

// A neutral inked landing mark: a hand-drawn ring with a dot. Not an X,
// which reads as "wrong"; whether you were right is told by the animal.
const stampFragment = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uInk;
  varying vec2 vUv;
  ${NOISE_GLSL}
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p);
    float angle = atan(p.y, p.x);
    // A slightly wobbly, hand-inked ring that doesn't quite close.
    float wobble = valueNoise(vec2(angle * 3.0, 1.7)) * 0.018;
    float ring = 1.0 - smoothstep(0.022, 0.034, abs(r - 0.24 - wobble));
    float gap = smoothstep(2.6, 2.85, angle) * (1.0 - smoothstep(2.95, 3.2, angle));
    ring *= 1.0 - gap * 0.85;
    float dot = 1.0 - smoothstep(0.055, 0.07, length(p - vec2(0.004, -0.003)));
    float alpha = max(ring, dot) * (0.85 + 0.15 * valueNoise(p * 60.0)) * uOpacity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(uInk, alpha);
    #include <colorspace_fragment>
  }
`

const stampGeometry = new PlaneGeometry(0.34, 0.34)
stampGeometry.rotateX(-Math.PI / 2)

/** An inked "X" that splats onto the province you just landed on. */
export function LandingStamp() {
  const location = useGame((s) => s.location)
  const phase = useGame((s) => s.phase)
  const trailLength = useGame((s) => s.trail.length)
  if (location === null || phase === 'idle' || phase === 'flying') return null
  // Already popped in during the flight's touchdown: appear settled.
  return <Stamp key={`${location}-${trailLength}`} code={location} animate={false} />
}

/** The ink landing mark; `animate` pops it in with a little overshoot. */
export function Stamp({ code, animate }: { code: ProvinceCode; animate: boolean }) {
  const mesh = useRef<Mesh>(null)
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: stampFragment,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        uniforms: { uOpacity: { value: 0 }, uInk: { value: INK } },
      }),
    []
  )
  const [x, z] = provincePin(code)

  useEffect(() => {
    const node = mesh.current
    const opacity = material.uniforms.uOpacity
    if (!node || !opacity) return
    if (!animate || prefersReducedMotion()) {
      node.scale.setScalar(1)
      opacity.value = 0.92
      return
    }
    node.scale.setScalar(0.01)
    const tl = gsap.timeline()
    tl.to(opacity, { value: 0.92, duration: 0.08, ease: 'power2.out' }, 0)
    tl.to(node.scale, { x: 1, y: 1, z: 1, duration: 0.22, ease: 'back.out(3)' }, 0)
    return () => {
      tl.kill()
    }
  }, [animate, material])

  useEffect(() => () => material.dispose(), [material])

  return (
    <mesh
      ref={mesh}
      geometry={stampGeometry}
      material={material}
      position={[x, surfaceHeight(x, z) + 0.007, z]}
      renderOrder={3}
    />
  )
}
