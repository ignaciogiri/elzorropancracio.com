'use client'

import { Canvas } from '@react-three/fiber'
import { Suspense, useRef, useState } from 'react'
import { NoToneMapping, PCFShadowMap, SRGBColorSpace } from 'three'

import '../three-console'
import { Board } from './board'
import { CameraRig } from './camera-rig'
import { Flight } from './flight'
import { Lighting, type LightingQuality } from './lighting'
import { Ocean } from './ocean'
import { PostEffects } from './post-effects'
import { RouteHistory } from './route-ink'
import { Sky } from './sky'
import { TrailMarkers } from './trail-markers'
import { WorldRaf } from './world-raf'

/**
 * The persistent 3D world: Argentina as a board-game map on a painted sea
 * under a golden-hour sky, and the paper-plane flights between provinces.
 * Fills its parent; mount once and keep it mounted.
 */
interface Quality extends LightingQuality {
  ambientOcclusion: boolean
  maxDpr: number
}

/** Full quality on desktops; a lighter tier on phones and small machines. */
function detectQuality(): Quality {
  const coarse = globalThis.matchMedia?.('(pointer: coarse)').matches ?? false
  const cores = globalThis.navigator?.hardwareConcurrency ?? 4
  const strong = !coarse && cores >= 8
  return strong
    ? {
        shadowMapSize: 4096,
        shadowRadius: 5,
        ambientOcclusion: true,
        maxDpr: 2,
      }
    : {
        shadowMapSize: 2048,
        shadowRadius: 4,
        ambientOcclusion: false,
        maxDpr: 1.5,
      }
}

export function World() {
  const [quality] = useState(detectQuality)
  const labels = useRef<HTMLDivElement>(null)
  return (
    <div className="relative size-full">
      <Canvas
        frameloop="never"
        shadows={{ type: PCFShadowMap }}
        dpr={[1, quality.maxDpr]}
        gl={{
          // The composer renders the frame; SMAA handles edges, ACES the tone.
          antialias: false,
          toneMapping: NoToneMapping,
          outputColorSpace: SRGBColorSpace,
        }}
        camera={{ fov: 32, near: 0.05, far: 80, position: [0, 9, 6] }}
        style={{ width: '100%', height: '100%', touchAction: 'none' }}
        aria-hidden
      >
        <WorldRaf />
        <CameraRig />
        <Lighting quality={quality} />
        <Sky />
        <Ocean />
        <Board labelPortal={labels} />
        <RouteHistory />
        <TrailMarkers />
        <Suspense fallback={null}>
          <Flight />
        </Suspense>
        <PostEffects ambientOcclusion={quality.ambientOcclusion} />
      </Canvas>
      {/* Mounted before the canvas content, so the label's target never changes. */}
      <div ref={labels} className="pointer-events-none absolute inset-0 overflow-hidden" />
    </div>
  )
}
