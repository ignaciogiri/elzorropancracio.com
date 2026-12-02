import type { ReactNode } from 'react'

/** Title, one-line explanation and optional actions at the top of an admin page. */
export function PageHeader({ title, description, actions }: { title: string; description: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="grid max-w-3xl gap-1">
        <h1 className="font-heading text-3xl leading-none text-balance">{title}</h1>
        <p className="text-pretty text-muted-foreground">{description}</p>
      </div>
      {actions}
    </div>
  )
}
