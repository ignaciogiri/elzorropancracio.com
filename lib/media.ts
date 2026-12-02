/**
 * Public media (photos, voice clips) lives in Vercel Blob, not in the repo.
 * Bump MEDIA_VERSION when files change: everything is cached for a year.
 */
const MEDIA_VERSION = 'v1'

export const MEDIA_BASE_URL = process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? ''

export function mediaUrl(path: string): string {
  return `${MEDIA_BASE_URL}/media/${MEDIA_VERSION}/${path}`
}
