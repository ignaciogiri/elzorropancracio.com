import { Color, Vector3 } from 'three'

/**
 * Golden-hour palette shared by the sky, sea, clouds and lights, so the
 * horizon, fog and reflections agree. Earth tones after the ranger's
 * painting: jade-teal water, khaki-gold light, olive and umber shadow.
 */
export const PALETTE = {
  skyZenith: new Color('#5d8c8c'),
  skyMid: new Color('#a6bfae'),
  skyHorizon: new Color('#efdbb0'),
  skyLilac: new Color('#c4b591'),
  skyPeach: new Color('#e6b27a'),
  sun: new Color('#f4d39a'),

  seaShallow: new Color('#93c2ab'),
  seaMid: new Color('#5f9a90'),
  seaDeep: new Color('#40797a'),
  seaAbyss: new Color('#30626a'),
  /** Aerial perspective: the far sea fades to this before the horizon. */
  seaFar: new Color('#86a99a'),
  foam: new Color('#f1e6c8'),

  cloudLight: new Color('#f6ecd4'),
  cloudShade: new Color('#b5ab8c'),

} as const

/**
 * Direction towards the sun: low, warm, late afternoon, from the west and a
 * little in front, so faces turned to the camera catch the light and shadows
 * stretch back and to the right (unit vector).
 */
export const SUN_DIRECTION = new Vector3(-0.66, 0.6, 0.45).normalize()
