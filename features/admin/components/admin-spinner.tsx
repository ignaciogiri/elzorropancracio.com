import { Spinner } from '@/components/ui/spinner'

/**
 * What an admin page shows while it loads: no skeletons, just this. It sets
 * its own height (the screen under the breadcrumb), so it lands in the same
 * spot whether loading.tsx or a page's own boundary shows it.
 */
export function AdminSpinner() {
  return (
    <div className="grid min-h-[calc(100dvh-5rem)] place-items-center">
      <Spinner className="size-6 text-muted-foreground" />
    </div>
  )
}
