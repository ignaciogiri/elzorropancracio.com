'use client'

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import {
  AdditiveBlending,
  CylinderGeometry,
  DoubleSide,
  type Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  SphereGeometry,
} from 'three'

import { useGame } from '@/features/game/game-store'
import type { ProvinceCode } from '@/features/province/types/province'

import { BOARD_TOP, provincePin } from '../map-geometry'
import { prefersReducedMotion } from '../map-runtime'

const poleGeometry = new CylinderGeometry(0.0055, 0.0065, 0.22, 12)
poleGeometry.translate(0, 0.11, 0)
const poleMaterial = new MeshStandardMaterial({ color: '#6b4a2e', roughness: 0.6 })
const knobGeometry = new SphereGeometry(0.011, 16, 12)
const knobMaterial = new MeshStandardMaterial({ color: '#d6a650', roughness: 0.35, metalness: 0.3 })

// A pennant cut from paper.
const pennant = new Shape()
pennant.moveTo(0, 0)
pennant.quadraticCurveTo(0.05, -0.006, 0.1, -0.03)
pennant.quadraticCurveTo(0.05, -0.05, 0, -0.065)
pennant.lineTo(0, 0)
const flagGeometry = new ShapeGeometry(pennant, 12)
const flagMaterial = new MeshStandardMaterial({
  color: '#b0553a',
  roughness: 0.7,
  side: DoubleSide,
})

const glowGeometry = new PlaneGeometry(0.5, 0.5)
glowGeometry.rotateX(-Math.PI / 2)

/** Flags on every province where the trail was right; a soft pulse "you are here". */
export function TrailMarkers() {
  const route = useGame((s) => s.route)
  const step = useGame((s) => s.step)
  const location = useGame((s) => s.location)
  const phase = useGame((s) => s.phase)

  if (phase === 'idle') return null
  const found = route.slice(0, step + 1)

  return (
    <group>
      {found.map((code) => (
        <Flag key={code} code={code} />
      ))}
      {location !== null && <HerePulse code={location} />}
    </group>
  )
}

function Flag({ code }: { code: ProvinceCode }) {
  const [x, z] = provincePin(code)
  const flag = useRef<Mesh>(null)

  useFrame(({ clock }) => {
    if (!flag.current || prefersReducedMotion()) return
    const t = clock.elapsedTime * 2.4 + code
    flag.current.rotation.y = Math.sin(t) * 0.22
    flag.current.scale.x = 1 + Math.sin(t * 1.7) * 0.04
  })

  return (
    <group position={[x, BOARD_TOP, z]}>
      <mesh geometry={poleGeometry} material={poleMaterial} castShadow />
      <mesh geometry={knobGeometry} material={knobMaterial} position-y={0.225} castShadow />
      <mesh
        ref={flag}
        geometry={flagGeometry}
        material={flagMaterial}
        position={[0.004, 0.215, 0]}
        castShadow
      />
    </group>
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
    <mesh
      geometry={glowGeometry}
      material={material.current}
      position={[x, BOARD_TOP + 0.006, z]}
      renderOrder={3}
    />
  )
}
