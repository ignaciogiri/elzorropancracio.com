'use client'

import { Environment, Lightformer } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  type DirectionalLight,
  MathUtils,
  Object3D,
  Plane,
  Raycaster,
  Vector2,
  Vector3,
} from 'three'

import { SUN_DIRECTION } from '../palette'

const SUN_DISTANCE = 12
const GROUND = new Plane(new Vector3(0, 1, 0), 0)

export interface LightingQuality {
  shadowMapSize: number
  shadowRadius: number
}

/**
 * Studio lighting for the board. The sun's shadow camera follows whatever the
 * camera is looking at and tightens around it, so a close-up diorama gets a
 * dense shadow map (crisp contact, soft penumbra) instead of a few pixels of a
 * country-wide one. Moves are snapped to shadow texels to avoid shimmering.
 */
export function Lighting({ quality }: { quality: LightingQuality }) {
  const sun = useRef<DirectionalLight>(null)
  const target = useMemo(() => new Object3D(), [])
  const camera = useThree((s) => s.camera)
  const scene = useThree((s) => s.scene)
  const raycaster = useMemo(() => new Raycaster(), [])
  const focus = useMemo(() => new Vector3(), [])
  const hit = useMemo(() => new Vector3(), [])
  const center = useMemo(() => new Vector2(0, 0), [])
  const half = useRef(6)

  useFrame((_, delta) => {
    const light = sun.current
    if (!light) return
    if (target.parent !== scene) scene.add(target)
    light.target = target

    // What the camera looks at: where its centre ray meets the sea level.
    raycaster.setFromCamera(center, camera)
    if (raycaster.ray.intersectPlane(GROUND, hit)) {
      focus.lerp(hit, 1 - Math.exp(-6 * delta))
    }
    const distance = camera.position.distanceTo(focus)
    const wanted = MathUtils.clamp(distance * 0.62, 1.8, 7)
    half.current = MathUtils.damp(half.current, wanted, 4, delta)

    // Snap to the shadow-map texel grid so the shadows don't crawl as we move.
    const texel = (half.current * 2) / quality.shadowMapSize
    const fx = Math.round(focus.x / texel) * texel
    const fz = Math.round(focus.z / texel) * texel
    target.position.set(fx, 0, fz)
    light.position.set(fx, 0, fz).addScaledVector(SUN_DIRECTION, SUN_DISTANCE)

    const cam = light.shadow.camera
    const h = half.current
    if (Math.abs(cam.right - h) > 0.01) {
      cam.left = -h
      cam.right = h
      cam.top = h
      cam.bottom = -h
      cam.updateProjectionMatrix()
    }
    // Penumbra in world units stays similar at every zoom.
    light.shadow.radius = quality.shadowRadius * MathUtils.clamp(3 / h, 0.6, 1.6)
  })

  return (
    <>
      <directionalLight
        ref={sun}
        intensity={2.9}
        color="#ffdcae"
        castShadow
        shadow-mapSize={[quality.shadowMapSize, quality.shadowMapSize]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
        shadow-camera-near={2}
        shadow-camera-far={28}
      />
      {/* Cool sky fill from behind: separates cut-outs from the board. */}
      <directionalLight position={[4, 5, -6]} intensity={0.7} color="#c9d6c0" />
      <hemisphereLight args={['#f6e4c0', '#58776a', 0.5]} />

      {/* Procedural studio environment (no network): soft reflections and fill. */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={1.8} color="#ffe6c8" position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 6, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#b8cbb4" position={[6, 2, -2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#ffc28a" position={[-6, 1.5, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#fff3e0" position={[-3, 4, 6]} scale={2} />
      </Environment>
    </>
  )
}
