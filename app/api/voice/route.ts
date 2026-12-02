import { z } from 'zod'

import { getVoiceClip } from '@/features/audio/audio-clips'
import { isProvinceCode } from '@/features/province/province-data'

const query = z.object({
  speaker: z.enum(['kid', 'animal', 'ranger', 'fox']),
  text: z.string().min(1).max(300),
  province: z.coerce
    .number()
    .int()
    .refine(isProvinceCode)
    .optional(),
  avatar: z.enum(['boy', 'girl']).optional(),
})

export async function GET(request: Request): Promise<Response> {
  const params = Object.fromEntries(new URL(request.url).searchParams)
  const parsed = query.safeParse(params)
  if (!parsed.success) {
    return Response.json({ error: 'invalid-request' }, { status: 400 })
  }

  const { province, ...rest } = parsed.data
  try {
    const result = await getVoiceClip({
      ...rest,
      ...(province !== undefined && isProvinceCode(province) ? { province } : {}),
    })
    if (result.status === 'not-configured') {
      return Response.json({ error: 'voice-not-configured' }, { status: 501 })
    }
    if (result.status === 'unknown-line') {
      return Response.json({ error: 'unknown-line' }, { status: 403 })
    }
    // The clip lives in Vercel Blob (CORS-enabled CDN). A line always maps to
    // the same file, so browsers and the CDN may keep this redirect for good.
    return new Response(null, {
      status: 307,
      headers: {
        Location: result.url,
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      },
    })
  } catch (error) {
    console.error('[voice] generation failed:', error instanceof Error ? error.message : error)
    return Response.json({ error: 'voice-failed' }, { status: 502 })
  }
}
