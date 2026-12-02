'use client'

import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, DoubleSide, PlaneGeometry, ShaderMaterial } from 'three'

import { useGame } from '@/features/game/game-store'
import type { ProvinceCode } from '@/features/province/types/province'

import { surfaceHeight } from '../flight-legs'
import { BOARD_TOP, provincePin } from '../map-geometry'
import { prefersReducedMotion } from '../map-runtime'
import { NOISE_GLSL } from '../shaders/noise'

const glowGeometry = new PlaneGeometry(0.5, 0.5)
glowGeometry.rotateX(-Math.PI / 2)

const markGeometry = new PlaneGeometry(0.3, 0.3)
markGeometry.rotateX(-Math.PI / 2)

/** Map inks (linear RGB): green for a right stop, red for a wrong one. */
const RIGHT_INK = [0.07, 0.3, 0.11]
const WRONG_INK = [0.58, 0.12, 0.07]

const markVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`

// A hand-inked tick or cross: two wobbly pen strokes, pooling a little
// darker at their edges, like the route's dots.
const markFragment = /* glsl */ `
  uniform vec3 uInk;
  uniform float uRight;
  uniform float uSeed;
  varying vec2 vUv;
  ${NOISE_GLSL}
  float stroke(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    // Thicker in the middle of the stroke, thinner at its ends.
    return length(pa - ba * h) - 0.034 * (0.75 + 0.35 * sin(h * 3.1416));
  }
  void main() {
    vec2 p = vUv + (vec2(valueNoise(vUv * 9.0 + uSeed), valueNoise(vUv * 9.0 - uSeed)) - 0.5) * 0.025;
    float d = uRight > 0.5
      ? min(stroke(p, vec2(-0.2, 0.02), vec2(-0.06, -0.15)), stroke(p, vec2(-0.06, -0.15), vec2(0.23, 0.21)))
      : min(stroke(p, vec2(-0.17, 0.18), vec2(0.17, -0.17)), stroke(p, vec2(-0.16, -0.17), vec2(0.18, 0.17)));
    float alpha = 1.0 - smoothstep(-0.004, 0.004, d);
    if (alpha < 0.01) discard;
    float rim = smoothstep(-0.018, 0.0, d);
    vec3 ink = mix(uInk, uInk * 0.65, rim * 0.6) * (0.92 + 0.1 * valueNoise(p * 80.0 + uSeed));
    gl_FragColor = vec4(ink, alpha * 0.95);
    #include <colorspace_fragment>
  }
`

/**
 * Every province you've landed on, marked on the map: a green tick where the
 * trail was right, a red cross where Pancracio hadn't been, nothing yet where
 * he's still to go (landing there early isn't wrong). A soft pulse shows
 * where you are.
 */
export function TrailMarkers() {
  const route = useGame((s) => s.route)
  const step = useGame((s) => s.step)
  const trail = useGame((s) => s.trail)
  const location = useGame((s) => s.location)
  const phase = useGame((s) => s.phase)

  if (phase === 'idle') return null
  const right = new Set(route.slice(0, step + 1))
  // Further along his route: no verdict yet (no tick, no cross).
  const ahead = new Set(route.slice(step + 2))
  // A stop joins the trail on landing, so every one here has its verdict.
  const visited = [...new Set(trail)]

  return (
    <group>
      {visited
        .filter((code) => !ahead.has(code))
        .map((code) => (
          <VisitMark key={code} code={code} right={right.has(code)} />
        ))}
      {location !== null && <HerePulse code={location} />}
    </group>
  )
}

function VisitMark({ code, right }: { code: ProvinceCode; right: boolean }) {
  const [x, z] = provincePin(code)
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: markVertex,
        fragmentShader: markFragment,
        transparent: true,
        // On top of the board, so a lifted (hovered) province can't hide it.
        depthTest: false,
        depthWrite: false,
        side: DoubleSide,
        uniforms: {
          uInk: { value: right ? RIGHT_INK : WRONG_INK },
          uRight: { value: right ? 1 : 0 },
          uSeed: { value: code * 1.37 },
        },
      }),
    [code, right]
  )
  useEffect(() => () => material.dispose(), [material])
  return (
    <mesh geometry={markGeometry} material={material} position={[x, surfaceHeight(x, z) + 0.008, z]} renderOrder={3} />
  )
}

const pulseVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv - 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// Concentric, softly expanding rings of warm light.
const pulseFragment = /* glsl */ `
  uniform float uTime;
  uniform float uStill;
  varying vec2 vUv;
  void main() {
    float d = length(vUv) * 2.0;
    float wave = fract(uTime * 0.45);
    float ring = mix(exp(-pow((d - wave) * 9.0, 2.0)) * (1.0 - wave), exp(-pow((d - 0.55) * 9.0, 2.0)) * 0.7, uStill);
    float core = exp(-d * d * 30.0) * 0.5;
    float a = (ring * 0.85 + core) * (1.0 - smoothstep(0.85, 1.0, d));
    gl_FragColor = vec4(vec3(1.0, 0.88, 0.62) * a, a);
  }
`

function HerePulse({ code }: { code: ProvinceCode }) {
  const [x, z] = provincePin(code)
  const material = useRef(
    new ShaderMaterial({
      vertexShader: pulseVertex,
      fragmentShader: pulseFragment,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uStill: { value: 0 } },
    })
  )

  useFrame(({ clock }) => {
    const uniforms = material.current.uniforms
    if (uniforms.uTime) uniforms.uTime.value = clock.elapsedTime
    if (uniforms.uStill) uniforms.uStill.value = prefersReducedMotion() ? 1 : 0
  })

  return (
    <mesh geometry={glowGeometry} material={material.current} position={[x, BOARD_TOP + 0.006, z]} renderOrder={3} />
  )
}
