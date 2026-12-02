import type { ReactNode } from 'react'

import { AdminShell } from '@/features/admin/components/admin-shell'

/** Every admin section, in the sidebar shell (the login page stays bare). */
export default function AdminPanelLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>
}
