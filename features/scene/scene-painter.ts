'use client'

/**
 * Turns a photo into a hand-painted adventure-game background, once, on the
 * GPU: a generalized Kuwahara (8-sector) oil-paint filter, then a warm cel
 * grade with light posterization, inked Sobel edges, paper grain and a warm
 * vignette. The result is cached per (url, size) as an object URL, so a
 * revisit is instant and no WebGL work happens while the scene is on screen.
 */

export interface PaintOptions {
  width: number
  height: number
  /** Kuwahara radius in output pixels. */
  radius?: number
  vignette?: boolean
}

const VERTEX = /* glsl */ `#version 300 es
in vec2 position;
out vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`

/** Pass 1: generalized Kuwahara over the cover-fitted photo. */
const KUWAHARA = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D photo;
uniform vec2 texel;      // 1 / output size
uniform vec2 coverScale; // cover-fit: uv -> photo uv
uniform vec2 coverOffset;
uniform int radius;

vec3 sampleAt(vec2 uv) {
  vec2 p = clamp(uv * coverScale + coverOffset, vec2(0.0), vec2(1.0));
  return texture(photo, vec2(p.x, 1.0 - p.y)).rgb;
}

const float PI = 3.14159265;

void main() {
  vec3 mean[8];
  vec3 sq[8];
  float weight[8];
  for (int k = 0; k < 8; k++) { mean[k] = vec3(0.0); sq[k] = vec3(0.0); weight[k] = 0.0; }

  float r = float(radius);
  float sigma = r * 0.5;
  for (int j = -radius; j <= radius; j++) {
    for (int i = -radius; i <= radius; i++) {
      vec2 v = vec2(float(i), float(j));
      float d2 = dot(v, v);
      if (d2 > r * r) continue;
      vec3 c = sampleAt(vUv + v * texel);
      float g = exp(-d2 / (2.0 * sigma * sigma));
      float angle = atan(v.y, v.x);
      for (int k = 0; k < 8; k++) {
        float a = angle - float(k) * PI * 0.25;
        a = mod(a + PI, 2.0 * PI) - PI;
        // Smooth sector weight; the centre sample feeds every sector.
        float s = d2 < 0.5 ? 1.0 : exp(-(a * a) / (2.0 * 0.32 * 0.32));
        float w = g * s;
        mean[k] += c * w;
        sq[k] += c * c * w;
        weight[k] += w;
      }
    }
  }

  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int k = 0; k < 8; k++) {
    vec3 m = mean[k] / max(weight[k], 1e-4);
    vec3 variance = abs(sq[k] / max(weight[k], 1e-4) - m * m);
    float sigma2 = dot(variance, vec3(1.0)) * 255.0;
    float alpha = 1.0 / (1.0 + pow(sigma2, 4.0));
    sum += m * alpha;
    total += alpha;
  }
  outColor = vec4(sum / max(total, 1e-5), 1.0);
}`

/** Pass 2: warm cel grade, ink edges, grain, vignette. */
const FINISH = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D painted;
uniform vec2 texel;
uniform float vignette;
uniform float seed;

float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21) + seed);
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec3 c = texture(painted, vUv).rgb;

  // Sobel on the painted luma: ink only where paint changes hard.
  float tl = luma(texture(painted, vUv + texel * vec2(-1.5, 1.5)).rgb);
  float t  = luma(texture(painted, vUv + texel * vec2(0.0, 1.5)).rgb);
  float tr = luma(texture(painted, vUv + texel * vec2(1.5, 1.5)).rgb);
  float l  = luma(texture(painted, vUv + texel * vec2(-1.5, 0.0)).rgb);
  float rr = luma(texture(painted, vUv + texel * vec2(1.5, 0.0)).rgb);
  float bl = luma(texture(painted, vUv + texel * vec2(-1.5, -1.5)).rgb);
  float b  = luma(texture(painted, vUv + texel * vec2(0.0, -1.5)).rgb);
  float br = luma(texture(painted, vUv + texel * vec2(1.5, -1.5)).rgb);
  float gx = -tl - 2.0 * l - bl + tr + 2.0 * rr + br;
  float gy = -tl - 2.0 * t - tr + bl + 2.0 * b + br;
  float edge = smoothstep(0.16, 0.48, sqrt(gx * gx + gy * gy));

  // Warm cel grade: richer saturation, warm shadows, soft posterize.
  float y = luma(c);
  c = mix(vec3(y), c, 1.28);
  c = mix(c, c * vec3(1.08, 0.98, 0.86), 0.55);
  c += vec3(0.06, 0.025, -0.01) * (1.0 - y);
  vec3 bands = floor(c * 7.0 + 0.5) / 7.0;
  c = mix(c, bands, 0.32);

  // Ink: a warm dark brown, never pure black.
  vec3 ink = vec3(0.17, 0.09, 0.06);
  c = mix(c, ink, edge * 0.62);

  // Paper grain and a warm vignette.
  c += (hash(vUv * 1024.0) - 0.5) * 0.05;
  vec2 d = vUv - 0.5;
  float v = smoothstep(0.85, 0.25, length(d * vec2(1.0, 1.15)));
  c = mix(c * vec3(0.62, 0.45, 0.36), c, mix(1.0, v, vignette));

  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`

const cache = new Map<string, Promise<string>>()

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Could not load ${url}`))
    image.src = url
  })
}

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('createShader failed')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? 'shader compile failed')
  }
  return shader
}

function program(gl: WebGL2RenderingContext, fragment: string): WebGLProgram {
  const p = gl.createProgram()
  if (!p) throw new Error('createProgram failed')
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fragment))
  gl.bindAttribLocation(p, 0, 'position')
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p) ?? 'program link failed')
  }
  return p
}

function texture(gl: WebGL2RenderingContext): WebGLTexture {
  const t = gl.createTexture()
  if (!t) throw new Error('createTexture failed')
  gl.bindTexture(gl.TEXTURE_2D, t)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return t
}

/** Paints on a throwaway context; the context is released right after. */
async function paint(url: string, options: PaintOptions): Promise<string> {
  const image = await loadImage(url)
  const { width, height } = options
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false })
  if (!gl) throw new Error('WebGL2 unavailable')

  try {
    const quad = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

    const photo = texture(gl)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)

    // Cover-fit the photo into the output.
    const outAspect = width / height
    const inAspect = image.naturalWidth / image.naturalHeight
    const scale: [number, number] =
      inAspect > outAspect ? [outAspect / inAspect, 1] : [1, inAspect / outAspect]
    const offset: [number, number] = [(1 - scale[0]) / 2, (1 - scale[1]) / 2]

    const painted = texture(gl)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    const fbo = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, painted, 0)

    const kuwahara = program(gl, KUWAHARA)
    gl.useProgram(kuwahara)
    gl.viewport(0, 0, width, height)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, photo)
    gl.uniform1i(gl.getUniformLocation(kuwahara, 'photo'), 0)
    gl.uniform2f(gl.getUniformLocation(kuwahara, 'texel'), 1 / width, 1 / height)
    gl.uniform2f(gl.getUniformLocation(kuwahara, 'coverScale'), scale[0], scale[1])
    gl.uniform2f(gl.getUniformLocation(kuwahara, 'coverOffset'), offset[0], offset[1])
    gl.uniform1i(gl.getUniformLocation(kuwahara, 'radius'), options.radius ?? 5)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    const finish = program(gl, FINISH)
    gl.useProgram(finish)
    gl.bindTexture(gl.TEXTURE_2D, painted)
    gl.uniform1i(gl.getUniformLocation(finish, 'painted'), 0)
    gl.uniform2f(gl.getUniformLocation(finish, 'texel'), 1 / width, 1 / height)
    gl.uniform1f(gl.getUniformLocation(finish, 'vignette'), options.vignette === false ? 0 : 1)
    gl.uniform1f(gl.getUniformLocation(finish, 'seed'), 0.37)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9))
    if (!blob) throw new Error('toBlob failed')
    return URL.createObjectURL(blob)
  } finally {
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}

/**
 * The painted version of `url` at `width`×`height`, or the original URL if
 * the browser can't paint it (no WebGL2, CORS failure).
 */
export function paintedImage(url: string, options: PaintOptions): Promise<string> {
  const key = `${url}|${options.width}x${options.height}|${options.radius ?? 5}|${options.vignette !== false}`
  let result = cache.get(key)
  if (!result) {
    result = paint(url, options).catch(() => url)
    cache.set(key, result)
  }
  return result
}

/** Output size for full-screen backgrounds: viewport-shaped, bounded for cost. */
export function backgroundSize(): { width: number; height: number } {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight)
  const width = Math.round(Math.min(1920, window.innerWidth * Math.min(window.devicePixelRatio, 1.5)))
  return { width, height: Math.round(width / aspect) }
}
