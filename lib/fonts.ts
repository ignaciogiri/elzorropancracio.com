import localFont from 'next/font/local'

/**
 * The game's faces, both local woff2 files (gitignored: licensed type).
 * Softie, uppercase, for titles and labels; FF Providence Sans for
 * dialogue; GT America for everything else.
 */

/**
 * Softie (OH no Type Co.), from the owner's font library. Licensed type:
 * gitignored, shipped only with the deployed site. The file is variable
 * (300–900); declaring the face as 700 alone pins every use to Bold, since
 * browsers clamp the weight axis to the face's declared range.
 */
export const softie = localFont({
  src: '../app/fonts/softie.woff2',
  weight: '700',
  variable: '--font-softie',
  display: 'swap',
})

/**
 * GT America (Grilli Type), from the owner's font library. A web licence is
 * needed before it ships.
 */
export const gtAmerica = localFont({
  src: [
    { path: '../app/fonts/gt-america-standard-regular.woff2', weight: '400', style: 'normal' },
    { path: '../app/fonts/gt-america-standard-regular-italic.woff2', weight: '400', style: 'italic' },
    { path: '../app/fonts/gt-america-standard-medium.woff2', weight: '500', style: 'normal' },
    { path: '../app/fonts/gt-america-standard-medium-italic.woff2', weight: '500', style: 'italic' },
    { path: '../app/fonts/gt-america-standard-bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-gt-america',
  display: 'swap',
})

/** Every font's variable class, for <html>. */
/**
 * FF Providence Sans Pro (FontFont), from the owner's font library: a
 * hand-lettered comic face for what characters say.
 */
export const providenceSans = localFont({
  src: [
    { path: '../app/fonts/providence-sans-regular.woff2', weight: '400', style: 'normal' },
    { path: '../app/fonts/providence-sans-bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-providence-sans',
  display: 'swap',
})

export const fontVariables = [softie, gtAmerica, providenceSans].map((font) => font.variable).join(' ')
