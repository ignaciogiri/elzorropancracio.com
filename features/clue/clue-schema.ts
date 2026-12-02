import { z } from 'zod'

import { PROVINCE_COUNT } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

export const createClueSchema = z.object({
  provinceCode: z.coerce.number().int().min(1).max(PROVINCE_COUNT),
  text: z
    .string()
    .trim()
    .min(8, copy.clueForm.tooShort)
    .max(200, copy.clueForm.tooLong),
})

export type ClueFormState =
  | { status: 'idle' }
  | { status: 'error'; message: string }
  | { status: 'success'; message: string }
