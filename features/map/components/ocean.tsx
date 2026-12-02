'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { PlaneGeometry, ShaderMaterial } from 'three'

import { FIELD_GLSL, fieldUniforms } from '../map-field-texture'
import { prefersReducedMotion } from '../map-runtime'
import { PALETTE, SUN_DIRECTION } from '../palette'
import { NOISE_GLSL } from '../shaders/noise'

const vertexShader = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

// A gouache sea: shallows that follow the real coastline, foam lines that
// hug it and roll in, broad swell that catches the low sun, glints, and haze
// that melts into the painted sky.
const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uShallow;
  uniform vec3 uMid;
  uniform vec3 uDeep;
  uniform vec3 uAbyss;
  uniform vec3 uFoam;
  uniform vec3 uHaze;
  uniform vec3 uFar;
  uniform vec3 uSun;
  uniform vec3 uSunDir;
  varying vec3 vWorld;
  ${NOISE_GLSL}
  ${FIELD_GLSL}

  float swellHeight(vec2 p, float t) {
    return fbm3(p * 0.45 + vec2(t * 0.03, -t * 0.02));
  }

  void main() {
    vec2 p = vWorld.xz;
    float t = uTime;

    // Painterly break-up of the depth bands.
    float wobble = fbm3(p * 1.6 + vec2(t * 0.02, 0.0)) * 0.09;
    float d = coastDistance(p) + wobble;

    vec3 color = mix(uShallow, uMid, smoothstep(0.0, 0.3, d));
    color = mix(color, uDeep, smoothstep(0.25, 1.4, d));
    color = mix(color, uAbyss, smoothstep(1.4, 6.0, d));
    // A whisper of brushed texture in the open water.
    float streak = snoise(vec2(p.x * 0.5 + p.y * 0.2, p.y * 2.4 + t * 0.04));
    color *= 0.985 + 0.025 * streak;

    // Swell normal from finite differences, lit by the low sun.
    float e = 0.08;
    float h0 = swellHeight(p, t);
    float hx = swellHeight(p + vec2(e, 0.0), t);
    float hz = swellHeight(p + vec2(0.0, e), t);
    vec3 n = normalize(vec3(-(hx - h0) / e * 0.18, 1.0, -(hz - h0) / e * 0.18));
    vec3 sunDir = normalize(uSunDir);
    vec3 viewDir = normalize(cameraPosition - vWorld);
    float diffuse = dot(n, sunDir) * 0.5 + 0.5;
    color *= 0.86 + 0.24 * diffuse;

    // A soft sheen where the swell faces the low sun.
    vec3 halfway = normalize(sunDir + viewDir);
    float spec = pow(max(dot(n, halfway), 0.0), 24.0);
    color += uSun * spec * 0.06 * smoothstep(0.08, 0.4, d);

    // Foam: a clean rim on the coast and a single faint line rolling in.
    float rim = 1.0 - smoothstep(0.004, 0.028, d);
    float phase = d * 5.0 + t * 0.22;
    float line = smoothstep(0.0, 0.04, fract(phase)) * (1.0 - smoothstep(0.04, 0.1, fract(phase)));
    float lineFade = 1.0 - smoothstep(0.03, 0.22, d);
    float foam = max(rim * step(0.0, d + 0.01) * 0.85, line * lineFade * 0.35);
    color = mix(color, uFoam, clamp(foam, 0.0, 1.0));

    // Aerial perspective: the far sea softens to a hazy jade, then melts
    // into the warm horizon of the sky.
    float dist = length(vWorld - cameraPosition);
    color = mix(color, uFar, smoothstep(7.0, 22.0, dist) * 0.7);
    color = mix(color, uHaze, smoothstep(20.0, 40.0, dist));

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

const seaGeometry = new PlaneGeometry(90, 90, 1, 1)
seaGeometry.rotateX(-Math.PI / 2)
const shadowGeometry = new PlaneGeometry(40, 40, 1, 1)
shadowGeometry.rotateX(-Math.PI / 2)

export function Ocean() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          ...fieldUniforms(),
          uTime: { value: 0 },
          uShallow: { value: PALETTE.seaShallow },
          uMid: { value: PALETTE.seaMid },
          uDeep: { value: PALETTE.seaDeep },
          uAbyss: { value: PALETTE.seaAbyss },
          uFoam: { value: PALETTE.foam },
          uHaze: { value: PALETTE.skyHorizon },
          uFar: { value: PALETTE.seaFar },
          uSun: { value: PALETTE.sun },
          uSunDir: { value: SUN_DIRECTION },
        },
      }),
    []
  )

  useFrame((_, delta) => {
    const time = material.uniforms.uTime
    if (time && !prefersReducedMotion()) time.value += delta
  })

  return (
    <group>
      <mesh geometry={seaGeometry} position-y={-0.03} material={material} />
      {/* Catches the board's shadows on the water. */}
      <mesh geometry={shadowGeometry} position-y={-0.02} receiveShadow>
        <shadowMaterial opacity={0.22} color="#22392f" transparent />
      </mesh>
    </group>
  )
}
