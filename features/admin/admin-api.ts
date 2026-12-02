import 'server-only'

import { isAdmin } from './admin-session'

/**
 * Who may call the admin API routes: a signed-in admin, or a script or
 * scheduled job sending `Authorization: Bearer $VOICE_SYNC_SECRET` (32+ chars).
 */
export async function isAdminRequest(request: Request): Promise<boolean> {
  const secret = process.env.VOICE_SYNC_SECRET
  if (secret && secret.length >= 32 && request.headers.get('authorization') === `Bearer ${secret}`) return true
  return isAdmin()
}
