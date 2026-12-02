'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { MathUtils, type PerspectiveCamera, Vector3 } from 'three'

import { useGame } from '@/features/game/game-store'

import { BOARD_TOP, COUNTRY_BOUNDS, provincePin } from '../map-geometry'
import { flightRuntime, prefersReducedMotion } from '../map-runtime'

const BASE_FOV = 32
/** Pitch of the travel-map shot (radians above the horizon) and its framing margin. */
const TRAVEL_PITCH = (53 * Math.PI) / 180
const TRAVEL_MARGIN = 1.6
/** How far the stop framing sits from the province (the landing push-in ends here). */
const STOP_DISTANCE = 3.4

/** Room the province picker takes on wide screens: PanelShell's md:w-[460px] plus its md:right-5. */
const SIDE_PANEL_PX = 480
const UP = new Vector3(0, 1, 0)

type Pose = 'idle' | 'overview' | 'flying' | 'stop'

/** Seconds a move takes to settle, per pose: slow and cinematic, faster in flight. */
const SMOOTH_TIME: Record<Pose, number> = {
  idle: 1.8,
  overview: 1.15,
  // About 0.6s to settle into the travel framing; the push-in follows closely.
  flying: 0.3,
  stop: 1.4,
}

/**
 * Critically damped spring (Unity's SmoothDamp): eases in and out like an
 * S-curve and never overshoots. Mutates `current` and `velocity`.
 */
export function smoothDamp(
  current: Vector3,
  target: Vector3,
  velocity: Vector3,
  smoothTime: number,
  dt: number
): void {
  const omega = 2 / Math.max(0.0001, smoothTime)
  const x = omega * dt
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)
  const cx = current.x - target.x
  const cy = current.y - target.y
  const cz = current.z - target.z
  const tx = (velocity.x + omega * cx) * dt
  const ty = (velocity.y + omega * cy) * dt
  const tz = (velocity.z + omega * cz) * dt
  velocity.set((velocity.x - omega * tx) * exp, (velocity.y - omega * ty) * exp, (velocity.z - omega * tz) * exp)
  current.set(target.x + (cx + tx) * exp, target.y + (cy + ty) * exp, target.z + (cz + tz) * exp)
}

/**
 * Damps the camera toward a pose derived from the game state. No orbit
 * controls: kids click provinces, they don't drive the camera.
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera as PerspectiveCamera)
  const size = useThree((s) => s.size)
  const pointer = useRef({ x: 0, y: 0 })
  const look = useRef(new Vector3(0, 0, 0))
  const positionVelocity = useRef(new Vector3())
  const lookVelocity = useRef(new Vector3())
  const initialized = useRef(false)

  const desiredPosition = useMemo(() => new Vector3(), [])
  const desiredTarget = useMemo(() => new Vector3(), [])
  const direction = useMemo(() => new Vector3(), [])
  const right = useMemo(() => new Vector3(), [])
  const upScreen = useMemo(() => new Vector3(), [])
  const landingPosition = useMemo(() => new Vector3(), [])
  const landingTarget = useMemo(() => new Vector3(), [])

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame(({ clock }, delta) => {
    const { phase, pickerOpen, location } = useGame.getState()
    const reduced = prefersReducedMotion()
    const tan = Math.tan(MathUtils.degToRad(camera.fov / 2))
    const aspect = size.width / Math.max(1, size.height)
    const wide = size.width >= 900 && aspect > 1.1
    const portrait = aspect < 0.9
    // The province picker is the only side panel; elsewhere (the briefing) the country centres.
    const sidePanel = wide && pickerOpen && (phase === 'clue' || phase === 'wrong')

    let pose: Pose = 'overview'
    if (phase === 'idle') pose = 'idle'
    else if (phase === 'flying' && flightRuntime.active) pose = 'flying'
    else if (
      (phase === 'clue' || phase === 'wrong' || phase === 'won') &&
      !pickerOpen &&
      location !== null
    ) {
      pose = 'stop'
    }

    const cx = COUNTRY_BOUNDS.centerX
    const cz = COUNTRY_BOUNDS.centerZ
    const halfDepth = COUNTRY_BOUNDS.depth / 2
    const halfWidth = COUNTRY_BOUNDS.width / 2

    if (pose === 'idle' || pose === 'overview') {
      const angle =
        pose === 'idle' && !reduced ? Math.sin(clock.elapsedTime * 0.07) * 0.55 : 0
      direction.set(Math.sin(angle) * 0.55, 0.86, Math.cos(angle) * 0.55).normalize()
      const elevation = Math.asin(direction.y)

      const usableWidth = pose === 'overview' && sidePanel ? size.width - SIDE_PANEL_PX : size.width
      const usableAspect = usableWidth / Math.max(1, size.height)
      const heightShare = portrait && pose === 'overview' ? 0.6 : 1
      // The landing leaves a little more air, so the south clears the hero's bottom fade.
      const margin = pose === 'idle' && !portrait ? 1.24 : 1.12
      const needH = (halfDepth * Math.sin(elevation) * margin) / heightShare
      const needW = halfWidth * 1.2
      const distance = Math.max(needH / tan, needW / (tan * usableAspect), 7)

      desiredTarget.set(cx, 0, cz)
      desiredPosition.copy(desiredTarget).addScaledVector(direction, distance)

      right.crossVectors(direction, UP).normalize().negate()
      const visibleWidth = 2 * distance * tan * aspect
      const visibleHeight = 2 * distance * tan

      if (pose === 'overview' && sidePanel) {
        // Centre the country in the area left of the side panel.
        const shift = (SIDE_PANEL_PX / 2 / size.width) * visibleWidth
        desiredTarget.addScaledVector(right, shift)
        desiredPosition.addScaledVector(right, shift)
      } else if (pose === 'overview' && portrait) {
        // Country in the top ~60%: move the view down.
        upScreen.crossVectors(direction, right).normalize()
        const shift = 0.2 * visibleHeight
        desiredTarget.addScaledVector(upScreen, -shift)
        desiredPosition.addScaledVector(upScreen, -shift)
      } else if (pose === 'idle' && !portrait) {
        // The hero copy sits on the left and Pancracio leans in from the
        // right: the country goes in the open space between them, a touch
        // right of centre, and a little high so the south clears the fade.
        // (Below 1400px the fox is drawn smaller, leaving more room on the right.)
        const shift = (size.width < 1400 ? 0.075 : 0.04) * visibleWidth
        desiredTarget.addScaledVector(right, -shift)
        desiredPosition.addScaledVector(right, -shift)
        upScreen.crossVectors(direction, right).normalize()
        const lift = 0.035 * visibleHeight
        desiredTarget.addScaledVector(upScreen, -lift)
        desiredPosition.addScaledVector(upScreen, -lift)
      }
    } else if (pose === 'flying') {
      // The travel-map shot: a steady, high three-quarter view framing both
      // ends of the leg and the arc, drifting very slowly towards the goal.
      const o = flightRuntime.origin
      const d = flightRuntime.destination
      const apexHeight = Math.max(0, flightRuntime.apex.y - BOARD_TOP)
      const halfWidth = Math.abs(d.x - o.x) / 2
      const halfDepth = Math.abs(d.z - o.z) / 2
      direction.set(0, Math.sin(TRAVEL_PITCH), Math.cos(TRAVEL_PITCH))
      const needH =
        (halfDepth * Math.sin(TRAVEL_PITCH) + apexHeight * Math.cos(TRAVEL_PITCH) * 0.5) *
          TRAVEL_MARGIN +
        0.35
      const needW = halfWidth * TRAVEL_MARGIN + 0.45
      const distance = Math.max(needH / tan, needW / (tan * aspect), 3.0)
      desiredTarget.set((o.x + d.x) / 2, BOARD_TOP, (o.z + d.z) / 2)
      desiredTarget.lerp(landingTarget.set(d.x, BOARD_TOP, d.z), flightRuntime.progress * 0.12)
      // Room for the HUD at the top: look a little further north.
      desiredTarget.z -= 0.08 * distance * tan
      desiredPosition.copy(desiredTarget).addScaledVector(direction, distance)

      // The last half-second: a gentle push-in that ends on the stop framing,
      // so the scene's iris closes over the destination at screen centre.
      const landing = flightRuntime.landing
      if (landing > 0) {
        direction.set(0, 0.82, 0.5).normalize()
        landingTarget.set(d.x, BOARD_TOP, d.z)
        landingPosition.copy(landingTarget).addScaledVector(direction, STOP_DISTANCE)
        const blend = landing * landing * (3 - 2 * landing)
        desiredTarget.lerp(landingTarget, blend)
        desiredPosition.lerp(landingPosition, blend)
      }
    } else {
      // At a stop the 2D scene covers the map; underneath (and through the
      // iris wipes) the camera hovers gently over the current province.
      const [px, pz] = provincePin(location ?? 1)
      const drift = reduced ? 0 : Math.sin(clock.elapsedTime * 0.12) * 0.12
      direction.set(Math.sin(drift) * 0.5, 0.82, Math.cos(drift) * 0.5).normalize()
      desiredTarget.set(px, BOARD_TOP, pz)
      desiredPosition.copy(desiredTarget).addScaledVector(direction, STOP_DISTANCE)
    }

    // Restore the base field of view if anything changed it.
    const nextFov = MathUtils.damp(camera.fov, BASE_FOV, 3, delta)
    if (Math.abs(nextFov - camera.fov) > 0.001) {
      camera.fov = nextFov
      camera.updateProjectionMatrix()
    }

    if (!reduced && pose !== 'flying') {
      // Slight pointer parallax, and a slow breathing drift.
      right.subVectors(desiredPosition, desiredTarget).cross(UP).normalize()
      const strength = pose === 'stop' ? 0.12 : 0.22
      desiredPosition.addScaledVector(right, -pointer.current.x * strength)
      desiredPosition.y += pointer.current.y * strength * 0.5
      const t = clock.elapsedTime
      const breath = 0.06
      desiredPosition.addScaledVector(right, Math.sin(t * 0.21) * breath)
      desiredPosition.y += Math.sin(t * 0.17 + 1.3) * breath * 0.6
    }

    if (!initialized.current) {
      initialized.current = true
      camera.position.copy(desiredPosition)
      look.current.copy(desiredTarget)
    }

    const dt = Math.min(delta, 1 / 20)
    const smoothTime = SMOOTH_TIME[pose]
    smoothDamp(camera.position, desiredPosition, positionVelocity.current, smoothTime, dt)
    // The gaze leads the body slightly, like a camera operator.
    smoothDamp(look.current, desiredTarget, lookVelocity.current, smoothTime * 0.8, dt)
    camera.lookAt(look.current)
  })

  return null
}
