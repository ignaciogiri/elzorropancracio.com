import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { GsapSync } from '@/components/layout/gsap-sync'
import { Lenis } from '@/components/layout/lenis'
import { RealViewport } from '@/components/ui/real-viewport'
import { TooltipProvider } from '@/components/ui/tooltip'
import { copy } from '@/lib/copy/es-ar'
import { fontVariables } from '@/lib/fonts'

import { cn } from '@/lib/utils'

import './globals.css'



export const metadata: Metadata = {
  title: {
    default: copy.meta.title,
    template: copy.meta.titleTemplate,
  },
  description: copy.meta.description,
  applicationName: copy.meta.appName,
  authors: [{ name: 'Ignacio Giri' }, { name: 'Juan Marquez' }],
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
  colorScheme: 'light',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es-AR"
      className={cn('font-sans antialiased', fontVariables)}
    >
      <body className="min-h-dvh">
        <Lenis>
          <GsapSync />
        </Lenis>
        <RealViewport />
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  )
}
