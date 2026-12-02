import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  LineBasicMaterial,
  MeshStandardMaterial,
  Vector3,
} from 'three'

/**
 * A folded paper dart, built face by face so every crease catches the light
 * differently: inner and outer wing panels (the outer ones tipped up for a
 * dihedral) folded off a central keel. Each face has real paper thickness
 * (a back face and cut edges), planar UVs for the printed-paper shader, and a
 * separate set of ink lines along the outline and the creases.
 *
 * Nose along +Z, up +Y, length about 0.5 world units.
 */

type V = readonly [number, number, number]

const NOSE: V = [0, 0.004, 0.26]
const L_ROOT: V = [-0.012, 0, -0.25]
const R_ROOT: V = [0.012, 0, -0.25]
const L_CREASE: V = [-0.07, -0.006, -0.26]
const R_CREASE: V = [0.07, -0.006, -0.26]
const L_TIP: V = [-0.175, 0.034, -0.27]
const R_TIP: V = [0.175, 0.034, -0.27]
const KEEL: V = [0, -0.058, -0.225]

/** Every fold as a triangle, wound counter-clockwise seen from its lit side. */
const FACES: readonly (readonly [V, V, V])[] = [
  [NOSE, L_CREASE, L_ROOT], // left inner panel
  [NOSE, L_TIP, L_CREASE], // left outer panel
  [NOSE, R_ROOT, R_CREASE], // right inner panel
  [NOSE, R_CREASE, R_TIP], // right outer panel
  [NOSE, L_ROOT, KEEL], // keel, left side
  [NOSE, KEEL, R_ROOT], // keel, right side
]

/** Ink: the paper's outline and every crease. */
const INK_EDGES: readonly (readonly [V, V])[] = [
  [NOSE, L_TIP],
  [L_TIP, L_CREASE],
  [L_CREASE, L_ROOT],
  [NOSE, L_CREASE],
  [NOSE, R_TIP],
  [R_TIP, R_CREASE],
  [R_CREASE, R_ROOT],
  [NOSE, R_CREASE],
  [NOSE, KEEL],
  [L_ROOT, KEEL],
  [R_ROOT, KEEL],
  [NOSE, L_ROOT],
  [NOSE, R_ROOT],
]

const THICKNESS = 0.0022
const SPAN = 0.36
const LENGTH = 0.54

export function paperPlaneGeometry(): BufferGeometry {
  const positions: number[] = []
  const uvs: number[] = []
  const a = new Vector3()
  const b = new Vector3()
  const c = new Vector3()
  const n = new Vector3()

  const uvOf = (p: Vector3) => [(p.x + SPAN / 2) / SPAN, (p.z + LENGTH / 2) / LENGTH]
  const push = (...points: Vector3[]) => {
    for (const p of points) {
      positions.push(p.x, p.y, p.z)
      uvs.push(...uvOf(p))
    }
  }

  for (const [pa, pb, pc] of FACES) {
    a.set(...pa)
    b.set(...pb)
    c.set(...pc)
    n.subVectors(b, a).cross(c.clone().sub(a)).normalize()
    const offset = n.clone().multiplyScalar(-THICKNESS)
    const a2 = a.clone().add(offset)
    const b2 = b.clone().add(offset)
    const c2 = c.clone().add(offset)
    // Front and back of the sheet.
    push(a, b, c)
    push(a2, c2, b2)
    // Cut edges.
    for (const [p, q, p2, q2] of [
      [a, b, a2, b2],
      [b, c, b2, c2],
      [c, a, c2, a2],
    ] as const) {
      push(p, p2, q2)
      push(p, q2, q)
    }
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  geometry.computeVertexNormals()
  return geometry
}

export function paperPlaneInk(): BufferGeometry {
  const positions: number[] = []
  // Lifted a hair off the paper so the ink never z-fights.
  for (const [p, q] of INK_EDGES) positions.push(p[0], p[1] + 0.0008, p[2], q[0], q[1] + 0.0008, q[2])
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  return geometry
}

export const inkMaterial = new LineBasicMaterial({
  color: new Color('#4a2c18'),
  transparent: true,
  opacity: 0.85,
})

/**
 * Printed notebook paper: faint blue rules, a red margin, paper grain, and a
 * warm rim light so the silhouette reads against the sea.
 */
export function paperPlaneMaterial(): MeshStandardMaterial {
  const material = new MeshStandardMaterial({
    color: new Color('#fbf6ea'),
    roughness: 0.6,
    metalness: 0,
    flatShading: true,
    envMapIntensity: 0.7,
  })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vPaperUv;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvPaperUv = uv;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vPaperUv;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          float rule = abs(fract(vPaperUv.y * 15.0) - 0.5);
          float rules = 1.0 - smoothstep(0.02, 0.06, rule);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.74, 0.9), rules * 0.35);
          float margin = 1.0 - smoothstep(0.004, 0.012, abs(vPaperUv.x - 0.34));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.45, 0.45), margin * 0.4);
          float grain = fract(sin(dot(floor(vPaperUv * 420.0), vec2(12.9898, 78.233))) * 43758.5453);
          diffuseColor.rgb *= 0.97 + grain * 0.04;
        }`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          float rim = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0);
          totalEmissiveRadiance += vec3(1.0, 0.86, 0.62) * rim * 0.35;
        }`
      )
  }
  material.customProgramCacheKey = () => 'pancracio-paper-plane-v1'
  return material
}
