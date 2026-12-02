import { revalidateTag } from 'next/cache'

import { isAdminRequest } from '@/features/admin/admin-api'
import { CLUES_TAG } from '@/features/clue/clue-cache'
import { DIALOGUE_TAG } from '@/features/dialogue/dialogue-cache'
import { MUSIC_TAG } from '@/features/music/music-cache'

/**
 * After content changes outside the admin (a script loading songs or clues
 * straight into the database), the game would keep its cached copy. This
 * marks it stale; the next visit refreshes it.
 *
 *   POST /api/admin/refresh   (signed-in admin, or Bearer $VOICE_SYNC_SECRET)
 */
export async function POST(request: Request): Promise<Response> {
  if (!(await isAdminRequest(request))) return Response.json({ error: 'unauthorized' }, { status: 401 })
  for (const tag of [CLUES_TAG, DIALOGUE_TAG, MUSIC_TAG]) revalidateTag(tag, 'max')
  return Response.json({ refreshed: [CLUES_TAG, DIALOGUE_TAG, MUSIC_TAG] })
}
