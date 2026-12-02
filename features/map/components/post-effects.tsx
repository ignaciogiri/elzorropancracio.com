'use client'

import {
  Bloom,
  BrightnessContrast,
  ChromaticAberration,
  EffectComposer,
  HueSaturation,
  N8AO,
  Noise,
  SMAA,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'
import { useMemo } from 'react'
import { Vector2 } from 'three'

import { PaintEffect } from '../effects/paint-effect'

/**
 * Final grade. Restraint over effects: ambient occlusion grounds every piece,
 * a gentle bloom on highlights, ACES with a touch of saturation, film grain,
 * chromatic aberration only at the frame edges, a gentle gouache paint pass,
 * a soft vignette, and SMAA.
 */
export function PostEffects({ ambientOcclusion }: { ambientOcclusion: boolean }) {
  const edgeOffset = useMemo(() => new Vector2(0.0009, 0.0006), [])
  // Brush size follows the pixel ratio so strokes look the same on any screen.
  const paint = useMemo(() => new PaintEffect({ strength: 0.55, spread: Math.min(globalThis.devicePixelRatio ?? 1, 2) * 0.9 }), [])

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <>
        {ambientOcclusion && (
          <N8AO
            aoRadius={0.4}
            distanceFalloff={0.6}
            intensity={2.2}
            color="#3a2414"
            quality="medium"
            halfRes
          />
        )}
      </>
      <Bloom intensity={0.22} luminanceThreshold={0.9} luminanceSmoothing={0.2} mipmapBlur />
      <ChromaticAberration
        offset={edgeOffset}
        radialModulation
        modulationOffset={0.55}
        blendFunction={BlendFunction.NORMAL}
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <HueSaturation saturation={0.12} />
      <BrightnessContrast contrast={0.05} />
      {/* Paint the frame: one gouache look with the characters and backdrops. */}
      <primitive object={paint} />
      <Noise premultiply opacity={0.35} blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette offset={0.32} darkness={0.32} />
      <SMAA />
    </EffectComposer>
  )
}
