import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { copy } from '@/lib/copy/es-ar'

export const metadata: Metadata = {
  title: copy.admin.metaTitle,
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-background text-foreground">{children}</div>
}
