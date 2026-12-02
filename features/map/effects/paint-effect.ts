import { BlendFunction, Effect, EffectAttribute } from 'postprocessing'
import { Uniform } from 'three'

/**
 * Turns the rendered map into a gouache painting, so it shares one look with
 * the painted characters and scene backdrops: a gentle 4-sector Kuwahara
 * filter (flat colour pools with soft brush edges) and a warm gouache grade.
 * Borders are inked by the land material itself, so every line has the same
 * weight; this pass draws no lines of its own.
 */
const fragment = /* glsl */ `
uniform float strength;
uniform float spread;

float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

void quadrant(vec2 uv, vec2 dir, inout vec3 best, inout float bestVar) {
  vec3 sum = vec3(0.0);
  vec3 sq = vec3(0.0);
  for (int j = 0; j <= 3; j++) {
    for (int i = 0; i <= 3; i++) {
      vec3 c = texture2D(inputBuffer, uv + vec2(float(i), float(j)) * dir * texelSize * spread).rgb;
      sum += c;
      sq += c * c;
    }
  }
  vec3 mean = sum / 16.0;
  vec3 variance = abs(sq / 16.0 - mean * mean);
  float v = variance.r + variance.g + variance.b;
  if (v < bestVar) {
    bestVar = v;
    best = mean;
  }
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 best = inputColor.rgb;
  float bestVar = 1e9;
  quadrant(uv, vec2(-1.0, -1.0), best, bestVar);
  quadrant(uv, vec2(1.0, -1.0), best, bestVar);
  quadrant(uv, vec2(-1.0, 1.0), best, bestVar);
  quadrant(uv, vec2(1.0, 1.0), best, bestVar);
  vec3 c = mix(inputColor.rgb, best, strength);

  // A slightly warmer, gouache-like grade.
  float y = luma(c);
  c = mix(vec3(y), c, 1.08);
  c = mix(c, c * vec3(1.04, 0.99, 0.9), 0.35);

  outputColor = vec4(c, inputColor.a);
}
`

export interface PaintOptions {
  strength?: number
  spread?: number
}

export class PaintEffect extends Effect {
  constructor({ strength = 1, spread = 1 }: PaintOptions = {}) {
    super('PaintEffect', fragment, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.CONVOLUTION,
      uniforms: new Map([
        ['strength', new Uniform(strength)],
        ['spread', new Uniform(spread)],
      ]),
    })
  }
}
