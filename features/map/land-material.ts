'use client'

import { Color, MeshStandardMaterial } from 'three'

import { FIELD_GLSL, fieldUniforms } from './map-field-texture'
import { NOISE_GLSL } from './shaders/noise'

export interface LandUniforms {
  uTime: { value: number }
  /** 0..1 hover/select warmth. */
  uGlow: { value: number }
  /** 0..1 dims the province (where you are, while picking). */
  uDim: { value: number }
  uSeed: { value: number }
  uGlowColor: { value: Color }
}

/**
 * The provinces' material. Readability first: each province is one calm,
 * even tone with a barely-there paper grain, clean borders (a soft seam and a
 * fine line, from the baked border field), cut-paper edges on the slab sides,
 * and a warm rim light for hover and selection instead of an emissive pop.
 */
export function createLandMaterial(
  color: string,
  seed: number
): { material: MeshStandardMaterial; uniforms: LandUniforms } {
  const uniforms: LandUniforms = {
    uTime: { value: 0 },
    uGlow: { value: 0 },
    uDim: { value: 0 },
    uSeed: { value: seed },
    uGlowColor: { value: new Color('#ffd79a') },
  }

  const material = new MeshStandardMaterial({
    color: new Color(color),
    roughness: 0.92,
    metalness: 0,
  })

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, fieldUniforms(), uniforms)

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vLandWorld;
        varying vec3 vLandNormal;`
      )
      .replace(
        '#include <fog_vertex>',
        `#include <fog_vertex>
        vLandWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vLandNormal = normalize(mat3(modelMatrix) * objectNormal);`
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uGlow;
        uniform float uDim;
        uniform float uSeed;
        uniform vec3 uGlowColor;
        varying vec3 vLandWorld;
        varying vec3 vLandNormal;
        ${NOISE_GLSL}
        ${FIELD_GLSL}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          vec2 p = vLandWorld.xz;
          float top = smoothstep(0.55, 0.9, vLandNormal.y);
          vec3 base = diffuseColor.rgb;

          // One calm, even tone per province; the paper is felt, not seen.
          float grain = valueNoise(p * 180.0) - 0.5;
          vec3 paper = base * (1.0 + grain * 0.018);

          // Borders: one even sepia ink line, the same weight on every
          // border whatever the colours either side (anti-aliased by its
          // screen-space width), over a soft shadowed seam.
          float b = borderDistance(p);
          float seam = 1.0 - smoothstep(0.0, 0.018, b);
          float aa = max(fwidth(b), 1e-5);
          float line = 1.0 - smoothstep(0.0042 - aa, 0.0042 + aa, b);
          paper *= 1.0 - seam * 0.05;
          paper = mix(paper, vec3(0.25, 0.17, 0.1), line * 0.85 * top);

          // Slab sides read as the paper's cut edge.
          vec3 edge = mix(base, vec3(0.62, 0.48, 0.36), 0.4) * 0.8;
          vec3 painted = mix(edge, paper, top);

          painted = mix(painted, painted * vec3(0.64, 0.66, 0.74), uDim);
          diffuseColor.rgb = painted;
        }`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          vec3 viewDirection = normalize(cameraPosition - vLandWorld);
          float fresnel = pow(1.0 - max(dot(normalize(vLandNormal), viewDirection), 0.0), 2.5);
          totalEmissiveRadiance += uGlowColor * uGlow * (0.12 + fresnel * 0.9);
        }`
      )
  }
  // Every province shares one program; only uniforms differ.
  material.customProgramCacheKey = () => 'pancracio-land-v2'

  return { material, uniforms }
}
