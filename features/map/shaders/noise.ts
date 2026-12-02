/**
 * GLSL noise building blocks shared by the world's painterly shaders
 * (sky, sea, land, clouds). Plain strings, concatenated into shader sources.
 */

/** Hash, value noise, 2D simplex, fbm and domain warping. */
export const NOISE_GLSL = /* glsl */ `
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash12(i);
    float b = hash12(i + vec2(1.0, 0.0));
    float c = hash12(i + vec2(0.0, 1.0));
    float d = hash12(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  vec3 permute3(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

  // Ashima 2D simplex noise, range about -1..1.
  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                        -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute3(permute3(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float fbm(vec2 p) {
    float sum = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      sum += amp * snoise(p);
      p = rot * p * 2.03 + 17.1;
      amp *= 0.5;
    }
    return sum;
  }

  float fbm3(vec2 p) {
    float sum = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 3; i++) {
      sum += amp * snoise(p);
      p = rot * p * 2.03 + 17.1;
      amp *= 0.5;
    }
    return sum;
  }

  // Two-level domain warp: the swirling, brushed look of painted skies and water.
  float warped(vec2 p, float t) {
    vec2 q = vec2(fbm3(p + vec2(0.0, t * 0.05)), fbm3(p + vec2(5.2, 1.3) - t * 0.04));
    vec2 r = vec2(fbm3(p + 2.2 * q + vec2(1.7, 9.2) + t * 0.03),
                  fbm3(p + 2.2 * q + vec2(8.3, 2.8)));
    return fbm(p + 2.0 * r);
  }

  // Soft posterisation: banded like gouache, but with smooth band edges.
  float paintBands(float v, float steps, float softness) {
    float s = v * steps;
    float f = fract(s);
    return (floor(s) + smoothstep(0.5 - softness, 0.5 + softness, f)) / steps;
  }
`
