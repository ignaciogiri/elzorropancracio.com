import type { ReactNode } from 'react'

import { requireAdmin } from '../admin-session'

/** Renders its children only for a signed-in admin; redirects otherwise. */
export async function AdminGate({ children }: { children: ReactNode }) {
  await requireAdmin()
  return children
}
