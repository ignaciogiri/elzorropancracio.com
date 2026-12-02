import localFont from 'next/font/local'

/**
 * The game's two faces, both local woff2 files (gitignored: licensed type).
 * Marsipan, uppercase, for titles and labels; GT America for everything else.
 */

/**
 * Marsipan (FGD, fgdesigners.com): local trial only, with permission. Buy a
 * licence ($7) before shipping it.
 */
export const marsipan = localFont({
  src: '../app/fonts/marsipan.woff2',
  weight: '400',
  variable: '--font-marsipan',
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
export const fontVariables = [marsipan, gtAmerica].map((font) => font.variable).join(' ')
