'use client'

import { Html } from '@react-three/drei'
import { type ThreeEvent, useFrame } from '@react-three/fiber'
import { type RefObject, useEffect, useMemo, useRef, useState } from 'react'
import {
  CylinderGeometry,
  ExtrudeGeometry,
  type Group,
  MathUtils,
} from 'three'

import { audio } from '@/features/audio/audio-engine'
import { useGame } from '@/features/game/game-store'
import {
  getProvince,
  PROVINCES,
  provinceColor,
} from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'

import {
  BOARD_TOP,
  PROVINCE_BEVEL,
  PROVINCE_DEPTH,
  provincePin,
  provinceShapes,
} from '../map-geometry'
import { createLandMaterial } from '../land-material'
import { prefersReducedMotion } from '../map-runtime'
import { useMap } from '../map-store'

/** Built once per session: the 24 province slabs. */
const geometryCache = new Map<ProvinceCode, ExtrudeGeometry>()

function provinceGeometry(code: ProvinceCode): ExtrudeGeometry {
  const cached = geometryCache.get(code)
  if (cached) return cached
  const geometry = new ExtrudeGeometry(provinceShapes(code), {
    depth: PROVINCE_DEPTH,
    bevelEnabled: true,
    // The top cap keeps the exact outline (neighbours meet like a jigsaw);
    // the tiny bevel only softens the light on the cut edge below it.
    bevelThickness: PROVINCE_BEVEL,
    bevelSize: 0.003,
    bevelSegments: 1,
    curveSegments: 1,
  })
  if (code === CABA) enlargeCaba(geometry)
  geometry.computeVertexNormals()
  geometryCache.set(code, geometry)
  return geometry
}

const CABA: ProvinceCode = 1
/** True to scale, the city is a few pixels wide; this makes it a playable tile. */
const CABA_SCALE = 4.5

/**
 * Scales the city's slab in the shape plane (z is height, left alone),
 * anchored on its east edge: the city sits on the Río de la Plata, so it
 * grows inland over Buenos Aires instead of out over the water.
 */
function enlargeCaba(geometry: ExtrudeGeometry) {
  geometry.computeBoundingBox()
  const box = geometry.boundingBox
  if (!box) return
  const cx = box.max.x
  const cy = (box.min.y + box.max.y) / 2
  geometry.translate(-cx, -cy, 0)
  geometry.scale(CABA_SCALE, CABA_SCALE, 1)
  geometry.translate(cx, cy, 0)
}

const LIFT_HOVER = 0.045
const LIFT_SELECTED = 0.1

/**
 * `labelPortal`: a DOM element over the canvas for the name tag. A fixed
 * target keeps drei's <Html> from re-creating its React root when R3F
 * connects its event layer after mount (a mid-render unmount React warns
 * about, and the cause of a `removeChild` crash).
 */
export function Board({
  labelPortal,
}: {
  labelPortal: RefObject<HTMLDivElement | null>
}) {
  const pickerOpen = useGame((s) => s.pickerOpen)
  const selection = useGame((s) => s.selection)
  const phase = useGame((s) => s.phase)
  const location = useGame((s) => s.location)
  const firstStop = useGame((s) => s.route[0] ?? null)
  const hovered = useMap((s) => s.hovered)

  // Pointer cursor while a province can be picked.
  useEffect(() => {
    document.body.style.cursor = pickerOpen && hovered ? 'pointer' : ''
    return () => {
      document.body.style.cursor = ''
    }
  }, [pickerOpen, hovered])

  // Closing the picker clears a hover that came from the board.
  useEffect(() => {
    if (!pickerOpen) useMap.getState().setHovered(null)
  }, [pickerOpen])

  return (
    <group>
      {PROVINCES.map((province) => {
        const code = province.code
        const isCurrent = code === location
        const pickable = pickerOpen && !isCurrent
        const briefingTarget = phase === 'briefing' && code === firstStop
        return (
          <ProvinceSlab
            key={code}
            code={code}
            pickable={pickable}
            hovered={hovered === code && (pickerOpen || phase === 'idle')}
            selected={selection === code}
            pulsing={briefingTarget}
            dimmed={pickerOpen && isCurrent}
          />
        )
      })}
      <BoardLabel
        portal={labelPortal}
        code={
          phase === 'briefing'
            ? firstStop
            : pickerOpen
              ? (hovered ?? selection)
              : null
        }
        highlight={phase === 'briefing'}
      />
      <CabaHitTarget />
    </group>
  )
}

interface ProvinceSlabProps {
  code: ProvinceCode
  pickable: boolean
  hovered: boolean
  selected: boolean
  pulsing: boolean
  dimmed: boolean
}

function ProvinceSlab({
  code,
  pickable,
  hovered,
  selected,
  pulsing,
  dimmed,
}: ProvinceSlabProps) {
  const lift = useRef<Group>(null)
  const geometry = provinceGeometry(code)
  const { material, uniforms } = useMemo(
    () => {
      const land = createLandMaterial(provinceColor(code), code * 0.137)
      // The enlarged city overlaps Buenos Aires at the same height: a depth
      // offset draws it on top, flush, instead of z-fighting it.
      if (code === CABA) {
        land.material.polygonOffset = true
        land.material.polygonOffsetFactor = -1
        land.material.polygonOffsetUnits = -4
      }
      return land
    },
    [code]
  )
  const velocity = useRef(0)

  useEffect(() => () => material.dispose(), [material])

  useFrame(({ clock }, delta) => {
    const group = lift.current
    if (!group) return
    const dt = Math.min(delta, 1 / 20)
    // Critically damped spring: an eased rise with no overshoot.
    const targetLift = selected ? LIFT_SELECTED : hovered ? LIFT_HOVER : 0
    const omega = 14
    const x = group.position.y - targetLift
    const accel = -omega * omega * x - 2 * omega * velocity.current
    velocity.current += accel * dt
    group.position.y += velocity.current * dt

    let glow = selected ? 0.75 : hovered ? 0.45 : 0
    if (pulsing) glow = 0.35 + (Math.sin(clock.elapsedTime * 3.2) * 0.5 + 0.5) * 0.55
    uniforms.uGlow.value = MathUtils.damp(uniforms.uGlow.value, glow, 8, dt)
    uniforms.uDim.value = MathUtils.damp(uniforms.uDim.value, dimmed ? 0.55 : 0, 6, dt)
    if (!prefersReducedMotion()) uniforms.uTime.value = clock.elapsedTime
  })

  const onOver = (event: ThreeEvent<PointerEvent>) => {
    if (!pickable) return
    event.stopPropagation()
    if (useMap.getState().hovered !== code) {
      useMap.getState().setHovered(code)
      audio.playSfx('hover')
    }
  }
  const onOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    if (useMap.getState().hovered === code) useMap.getState().setHovered(null)
  }
  const onClick = (event: ThreeEvent<MouseEvent>) => {
    if (!pickable) return
    event.stopPropagation()
    useGame.getState().select(code)
    audio.playSfx('select')
  }

  return (
    <group ref={lift}>
      <mesh
        geometry={geometry}
        material={material}
        rotation-x={-Math.PI / 2}
        castShadow
        receiveShadow
        onPointerOver={onOver}
        onPointerOut={onOut}
        onClick={onClick}
      />
    </group>
  )
}

/**
 * One province name tag for the whole board. It stays mounted and only moves
 * and changes text: mounting an <Html> per hovered province creates and tears
 * down a React root mid-render, which React reports as a race.
 */
function BoardLabel({
  code,
  highlight,
  portal,
}: {
  code: ProvinceCode | null
  highlight: boolean
  portal: RefObject<HTMLDivElement | null>
}) {
  // Stay where the last province was (never park at a default spot), and
  // only fade in once the 3D label has moved: drei's <Html> repositions on
  // the next rendered frame, after React has already swapped the text.
  const [placed, setPlaced] = useState<ProvinceCode | null>(code)
  const last = useRef<ProvinceCode>(code ?? 1)
  if (code) last.current = code
  useEffect(() => {
    if (!code) {
      setPlaced(null)
      return
    }
    let second = 0
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setPlaced(code))
    })
    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(second)
    }
  }, [code])
  const visible = code !== null && placed === code
  const [x, z] = provincePin(last.current)
  return (
    <Html
      portal={portal as RefObject<HTMLElement>}
      position={[x, BOARD_TOP + 0.28, z]}
      center
      zIndexRange={[5, 0]}
      style={{ pointerEvents: 'none' }}
    >
      <span
        aria-hidden
        className={`pointer-events-none rounded-full px-3 py-1 font-heading uppercase text-sm whitespace-nowrap shadow-lg transition-opacity duration-150 select-none ${
          highlight
            ? 'bg-primary text-primary-foreground ring-1 ring-white/30'
            : 'bg-[#211e11]/90 text-foreground ring-1 ring-white/15 backdrop-blur-sm'
        } ${visible ? 'opacity-100' : 'opacity-0'}`}
      >
        {getProvince(last.current).name}
      </span>
    </Html>
  )
}

const cabaHitGeometry = new CylinderGeometry(0.13, 0.13, 0.2, 16)

/** Ciudad de Buenos Aires is a few pixels wide: give it a finger-sized target. */
function CabaHitTarget() {
  const pickerOpen = useGame((s) => s.pickerOpen)
  const location = useGame((s) => s.location)
  const [x, z] = provincePin(1)
  const pickable = pickerOpen && location !== 1

  return (
    <mesh
      geometry={cabaHitGeometry}
      position={[x, BOARD_TOP, z]}
      visible={false}
      onPointerOver={(event) => {
        if (!pickable) return
        event.stopPropagation()
        if (useMap.getState().hovered !== 1) {
          useMap.getState().setHovered(1)
          audio.playSfx('hover')
        }
      }}
      onPointerOut={(event) => {
        event.stopPropagation()
        if (useMap.getState().hovered === 1) useMap.getState().setHovered(null)
      }}
      onClick={(event) => {
        if (!pickable) return
        event.stopPropagation()
        useGame.getState().select(1)
        audio.playSfx('select')
      }}
    />
  )
}
