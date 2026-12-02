'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BackSide, type Mesh, ShaderMaterial, SphereGeometry } from 'three'

import { prefersReducedMotion } from '../map-runtime'
import { PALETTE, SUN_DIRECTION } from '../palette'
import { NOISE_GLSL } from '../shaders/noise'

const vertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = vec4(p.xy, p.w * 0.99999, p.w); // on the far plane
  }
`

// A painted late-afternoon sky: a warm horizon under celeste, with a faint,
// slow, domain-warped movement of peach and lilac, like a gouache backdrop.
const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uZenith;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uLilac;
  uniform vec3 uPeach;
  uniform vec3 uSun;
  uniform vec3 uSunDir;
  varying vec3 vDir;
  ${NOISE_GLSL}

  void main() {
    vec3 dir = normalize(vDir);
    float h = clamp(dir.y, -0.2, 1.0);

    vec3 color = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
    color = mix(color, uZenith, smoothstep(0.25, 0.85, h));

    // Swirling painted bands, projected on a dome so they read as clouds.
    vec2 p = dir.xz / (0.35 + max(h, 0.0)) * 1.6;
    float w = warped(p * 0.9, uTime);
    float bands = paintBands(w * 0.5 + 0.5, 5.0, 0.14);
    float swirl = smoothstep(0.42, 0.9, bands) * smoothstep(-0.02, 0.18, h) * (1.0 - smoothstep(0.55, 0.95, h));
    vec3 bandColor = mix(uLilac, uPeach, smoothstep(0.3, 0.8, w * 0.5 + 0.5));
    // Barely there: a soft painted movement in the sky, not clouds.
    color = mix(color, bandColor, swirl * 0.14);

    // Sun glow.
    float sunAmount = max(dot(dir, normalize(uSunDir)), 0.0);
    color += uSun * pow(sunAmount, 6.0) * 0.35;
    color += uSun * pow(sunAmount, 64.0) * 0.6;

    // Below the horizon (rarely seen): melt into the haze.
    color = mix(color, uHorizon, smoothstep(0.0, -0.15, dir.y));

    // Soft brush grain.
    color *= 0.985 + 0.03 * valueNoise(gl_FragCoord.xy * 0.7);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

const geometry = new SphereGeometry(40, 48, 24)

export function Sky() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        side: BackSide,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uZenith: { value: PALETTE.skyZenith },
          uMid: { value: PALETTE.skyMid },
          uHorizon: { value: PALETTE.skyHorizon },
          uLilac: { value: PALETTE.skyLilac },
          uPeach: { value: PALETTE.skyPeach },
          uSun: { value: PALETTE.sun },
          uSunDir: { value: SUN_DIRECTION },
        },
      }),
    []
  )

  const dome = useRef<Mesh>(null)

  useFrame(({ camera }, delta) => {
    // Centred on the camera so the dome never clips or parallaxes.
    dome.current?.position.copy(camera.position)
    const time = material.uniforms.uTime
    if (time && !prefersReducedMotion()) time.value += delta
  })

  return (
    <mesh
      ref={dome}
      geometry={geometry}
      material={material}
      renderOrder={-1}
      frustumCulled={false}
    />
  )
}
