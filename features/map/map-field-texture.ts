'use client'

import {
  ClampToEdgeWrapping,
  DataTexture,
  DataUtils,
  HalfFloatType,
  LinearFilter,
  RGFormat,
  Vector2,
} from 'three'

import { mapFields } from './map-fields'

export interface FieldUniforms {
  /** R: signed coast distance (+ sea), G: distance to a province border. */
  uField: { value: DataTexture }
  /** World XZ of the field's (0, 0) texel corner. */
  uFieldOrigin: { value: Vector2 }
  /** World size covered by the texture. */
  uFieldSpan: { value: number }
}

let shared: FieldUniforms | null = null

/** One half-float texture of the baked map fields, shared by every shader. */
export function fieldUniforms(): FieldUniforms {
  if (shared) return shared
  const fields = mapFields()
  const data = new Uint16Array(fields.size * fields.size * 2)
  for (let i = 0; i < fields.size * fields.size; i++) {
    data[i * 2] = DataUtils.toHalfFloat(fields.coast[i] ?? 0)
    data[i * 2 + 1] = DataUtils.toHalfFloat(fields.border[i] ?? 0)
  }
  const texture = new DataTexture(data, fields.size, fields.size, RGFormat, HalfFloatType)
  texture.magFilter = LinearFilter
  texture.minFilter = LinearFilter
  texture.wrapS = ClampToEdgeWrapping
  texture.wrapT = ClampToEdgeWrapping
  texture.needsUpdate = true
  shared = {
    uField: { value: texture },
    uFieldOrigin: { value: new Vector2(fields.minX, fields.minZ) },
    uFieldSpan: { value: fields.span },
  }
  return shared
}

/** GLSL helpers to read the field texture by world XZ. */
export const FIELD_GLSL = /* glsl */ `
  uniform sampler2D uField;
  uniform vec2 uFieldOrigin;
  uniform float uFieldSpan;

  vec2 fieldUv(vec2 xz) { return (xz - uFieldOrigin) / uFieldSpan; }

  // Signed coast distance; far beyond the texture it keeps growing.
  float coastDistance(vec2 xz) {
    vec2 uv = fieldUv(xz);
    float inside = texture2D(uField, clamp(uv, 0.0, 1.0)).r;
    vec2 outside = max(vec2(0.0), max(-uv, uv - 1.0)) * uFieldSpan;
    return inside + length(outside);
  }

  float borderDistance(vec2 xz) {
    return texture2D(uField, clamp(fieldUv(xz), 0.0, 1.0)).g;
  }
`
