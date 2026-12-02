import { type HandleUploadBody, handleUpload } from '@vercel/blob/client'

import { isAdmin } from '@/features/admin/admin-session'
import { MUSIC_FOLDER } from '@/features/music/music-library'

/**
 * Lets the admin's browser upload a song straight to Vercel Blob (files can
 * be bigger than a function request allows). Only for a signed-in admin, only
 * audio, only into the music folder. The admin page then registers the song.
 */
export async function POST(request: Request): Promise<Response> {
  const body = (await request.json()) as HandleUploadBody
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await isAdmin())) throw new Error('unauthorized')
        if (!pathname.startsWith(MUSIC_FOLDER)) throw new Error('wrong folder')
        return {
          allowedContentTypes: ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/ogg', 'audio/wav', 'audio/x-wav'],
          maximumSizeInBytes: 40 * 1024 * 1024,
          addRandomSuffix: true,
          cacheControlMaxAge: 60 * 60 * 24 * 365,
        }
      },
    })
    return Response.json(result)
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'upload failed' }, { status: 400 })
  }
}
