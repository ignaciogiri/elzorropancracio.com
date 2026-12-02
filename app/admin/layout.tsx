import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { copy } from '@/lib/copy/es-ar'

export const metadata: Metadata = {
  title: copy.admin.metaTitle,
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <Link href="/admin" className="font-heading uppercase text-lg">
            {copy.admin.brand}
          </Link>
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            {copy.admin.backToGame}
          </Link>
        </div>
      </header>
      {children}
    </div>
  )
}
