import { isAdminRequest } from '@/features/admin/admin-api'
import { syncVoices, voiceStatus } from '@/features/audio/voice-sync'

/** Recording takes a while: up to 30 lines, three at a time. */
export const maxDuration = 300

/**
 * The game's voices as a service, for the admin, scripts or a scheduled job.
 *
 *   GET  /api/admin/voices             → how much is recorded
 *   POST /api/admin/voices?limit=30    → record up to `limit` missing lines
 *
 * Signed-in admin, or `Authorization: Bearer $VOICE_SYNC_SECRET`.
 */
export async function GET(request: Request): Promise<Response> {
  if (!(await isAdminRequest(request))) return Response.json({ error: 'unauthorized' }, { status: 401 })
  return Response.json(await voiceStatus())
}

export async function POST(request: Request): Promise<Response> {
  if (!(await isAdminRequest(request))) return Response.json({ error: 'unauthorized' }, { status: 401 })
  const limit = Math.min(60, Math.max(1, Number(new URL(request.url).searchParams.get('limit')) || 30))
  try {
    return Response.json(await syncVoices(limit))
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'failed' }, { status: 500 })
  }
}
