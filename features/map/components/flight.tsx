'use client'

import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CanvasTexture,
  type Group,
  MathUtils,
  type Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  Vector3,
} from 'three'

import { audio } from '@/features/audio/audio-engine'
import { useGame } from '@/features/game/game-store'
import { animalPhoto, provincePhoto } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'
import { gsap } from '@/lib/gsap'

import { legCurve, surfaceHeight } from '../flight-legs'
import {
  flightDuration,
  PUSH_IN_SECONDS,
  sampleFlight,
  SETTLE_SECONDS,
  settleBounce,
} from '../flight-path'
import { flightRuntime, prefersReducedMotion } from '../map-runtime'
import { inkMaterial as createInkMaterial, inkRibbonGeometry, Stamp } from './route-ink'
import { paperPlaneGeometry, paperPlaneInk, paperPlaneMaterial, inkMaterial as planeInkMaterial } from '../paper-plane'

const planeGeometry = paperPlaneGeometry()
const planeInk = paperPlaneInk()
const planeMaterial = paperPlaneMaterial()
// The route ink skips the depth test (it lies on top of the board), so the
// plane joins the transparent pass and is drawn after it, never under it.
planeMaterial.transparent = true

/** Soft round shadow, painted once to a small canvas. */
function contactShadowTexture(): CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, 'rgba(30, 20, 12, 0.6)')
  gradient.addColorStop(0.45, 'rgba(30, 20, 12, 0.25)')
  gradient.addColorStop(1, 'rgba(30, 20, 12, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  return new CanvasTexture(canvas)
}

const shadowGeometry = new PlaneGeometry(0.3, 0.42)
shadowGeometry.rotateX(-Math.PI / 2)

export function Flight() {
  const phase = useGame((s) => s.phase)
  const destination = useGame((s) => s.destination)
  const from = useGame((s) => s.location)

  if (phase !== 'flying' || destination === null) return null
  return <FlightPath key={`${from ?? 'station'}-${destination}`} from={from} to={destination} />
}

/** The dart's wingspan in model units, and the share of screen width it should span. */
const WINGSPAN = 0.35
const SCREEN_SHARE = 0.034
const UP = new Vector3(0, 1, 0)
const X_AXIS = new Vector3(1, 0, 0)
const Z_AXIS = new Vector3(0, 0, 1)

function FlightPath({ from, to }: { from: ProvinceCode | null; to: ProvinceCode }) {
  const plane = useRef<Group>(null)
  const shadow = useRef<Mesh>(null)
  const state = useRef({ u: 0, settle: 0, duration: 2.6 })
  const bank = useRef(0)
  const scale = useRef(0)
  const [touchedDown, setTouchedDown] = useState(false)

  const curve = useMemo(() => legCurve(from, to), [from, to])
  const route = useMemo(() => {
    const geometry = inkRibbonGeometry(curve)
    return { geometry, material: createInkMaterial(1, Number(geometry.userData.length) || 1) }
  }, [curve])
  const shadowMaterial = useMemo(
    () => new MeshBasicMaterial({ map: contactShadowTexture(), transparent: true, depthWrite: false }),
    []
  )

  useEffect(
    () => () => {
      route.geometry.dispose()
      route.material.dispose()
    },
    [route]
  )
  useEffect(() => () => shadowMaterial.dispose(), [shadowMaterial])

  useEffect(() => {
    // Warm the destination's pictures while in the air.
    useTexture.preload(provincePhoto(to))
    useTexture.preload(animalPhoto(to))

    const reduced = prefersReducedMotion()
    const distance = Math.hypot(curve.v3.x - curve.v0.x, curve.v3.z - curve.v0.z)
    const duration = flightDuration(distance, reduced)
    state.current = { u: 0, settle: 0, duration }
    flightRuntime.active = true
    flightRuntime.progress = 0
    flightRuntime.speed = 0
    flightRuntime.landing = 0
    flightRuntime.position.copy(curve.v0)
    flightRuntime.origin.copy(curve.v0)
    flightRuntime.destination.copy(curve.v3)
    flightRuntime.apex.copy(curve.getPoint(0.5))

    let landedOnce = false
    const land = () => {
      if (landedOnce) return
      landedOnce = true
      flightRuntime.active = false
      // Exactly once: landing changes the phase, so a second call is ignored.
      const game = useGame.getState()
      if (game.phase === 'flying' && game.destination === to) game.landed()
    }

    audio.playSfx('whoosh')
    const tl = gsap.timeline()
    tl.to(state.current, { u: 1, duration, ease: 'none' })
    tl.call(() => {
      audio.playSfx('land')
      setTouchedDown(true)
    })
    tl.to(state.current, { settle: 1, duration: reduced ? 0.08 : SETTLE_SECONDS, ease: 'none' })
    tl.call(land)
    return () => {
      tl.kill()
      flightRuntime.active = false
    }
  }, [curve, to])

  const tangent = useMemo(() => new Vector3(), [])
  const before = useMemo(() => new Vector3(), [])
  const after = useMemo(() => new Vector3(), [])
  const target = useMemo(() => new Vector3(), [])
  const turnQ = useMemo(() => new Quaternion(), [])

  useFrame(({ clock, camera, size }, delta) => {
    const node = plane.current
    if (!node) return
    const reduced = prefersReducedMotion()
    const dt = Math.min(delta, 1 / 20)
    const { u, settle, duration } = state.current
    const sample = sampleFlight(u)
    const s = sample.s

    curve.getPointAt(s, node.position)
    if (u >= 1) node.position.y += settleBounce(settle)

    curve.getTangentAt(MathUtils.clamp(s, 0.01, 0.99), tangent).normalize()
    target.copy(node.position).add(tangent)
    node.lookAt(target)

    // Smooth banking into the curve, and a tiny paper flutter.
    curve.getTangentAt(MathUtils.clamp(s - 0.03, 0, 1), before)
    curve.getTangentAt(MathUtils.clamp(s + 0.03, 0, 1), after)
    const turn = before.x * after.z - before.z * after.x
    bank.current = MathUtils.damp(bank.current, MathUtils.clamp(turn * 7, -0.55, 0.55), 4, dt)
    const t = clock.elapsedTime
    const flutter = reduced ? 0 : 0.025 * (0.4 + sample.speed)
    const roll = bank.current + (Math.sin(t * 2.1) * 0.6 + Math.sin(t * 3.7 + 1.1) * 0.4) * flutter
    const pitch = sample.pitch + Math.sin(t * 2.7 + 2.0) * flutter * 0.5
    node.quaternion.multiply(turnQ.setFromAxisAngle(Z_AXIS, roll))
    node.quaternion.multiply(turnQ.setFromAxisAngle(X_AXIS, -pitch))

    // Constant size on screen: the wingspan stays ~2.6% of the screen width.
    const perspective = camera as { fov?: number }
    const fov = MathUtils.degToRad(perspective.fov ?? 32)
    const visibleWidth =
      2 * camera.position.distanceTo(node.position) * Math.tan(fov / 2) * (size.width / Math.max(1, size.height))
    const wanted = MathUtils.clamp((visibleWidth * SCREEN_SHARE) / WINGSPAN, 0.2, 1.1)
    scale.current = scale.current === 0 ? wanted : MathUtils.damp(scale.current, wanted, 6, dt)
    node.scale.setScalar(scale.current)

    flightRuntime.progress = s
    flightRuntime.speed = sample.speed
    const elapsed = u * duration + (u >= 1 ? settle * SETTLE_SECONDS : 0)
    flightRuntime.landing = MathUtils.clamp((elapsed - (duration - PUSH_IN_SECONDS)) / PUSH_IN_SECONDS, 0, 1)
    flightRuntime.position.copy(node.position)
    flightRuntime.tangent.copy(tangent)

    // The route is inked onto the map right under the plane.
    const reveal = route.material.uniforms.uReveal
    if (reveal) reveal.value = s

    // Soft blob shadow on the land or sea, wider and fainter with altitude.
    const shade = shadow.current
    if (shade) {
      const floor = surfaceHeight(node.position.x, node.position.z)
      const height = Math.max(0, node.position.y - floor)
      shade.position.set(node.position.x, floor + 0.005, node.position.z)
      shade.quaternion.setFromAxisAngle(UP, Math.atan2(tangent.x, tangent.z))
      const spread = (1 + height * 1.8) * (scale.current / 0.6)
      shade.scale.set(spread, 1, spread)
      shadowMaterial.opacity = MathUtils.clamp(0.9 - height * 1.1, 0.18, 0.9)
    }
  })

  return (
    <group>
      <mesh geometry={route.geometry} material={route.material} renderOrder={2} />
      <mesh ref={shadow} geometry={shadowGeometry} material={shadowMaterial} renderOrder={3} />
      {touchedDown && <Stamp code={to} animate />}
      <group ref={plane}>
        <mesh geometry={planeGeometry} material={planeMaterial} renderOrder={5} />
        <lineSegments geometry={planeInk} material={planeInkMaterial} renderOrder={6} />
      </group>
    </group>
  )
}
