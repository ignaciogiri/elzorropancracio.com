import { Suspense } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { logout } from '@/features/admin/admin-actions'
import { AdminGate } from '@/features/admin/components/admin-gate'
import { ClueForm } from '@/features/clue/components/clue-form'
import {
  ClueList,
  ClueListSkeleton,
} from '@/features/clue/components/clue-list'
import { copy } from '@/lib/copy/es-ar'

export default function AdminPage() {
  return (
    <main className="mx-auto grid max-w-5xl gap-8 px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-1">
          <h1 className="font-heading uppercase text-3xl text-balance">
            {copy.admin.title}
          </h1>
          <p className="text-pretty text-muted-foreground">
            {copy.admin.lede}
          </p>
        </div>
        <form action={logout}>
          <Button variant="outline" type="submit">
            {copy.admin.logout}
          </Button>
        </form>
      </div>
      <Suspense fallback={<ClueListSkeleton />}>
        <AdminGate>
          <Card>
            <CardHeader>
              <CardTitle>{copy.admin.newClue}</CardTitle>
            </CardHeader>
            <CardContent>
              <ClueForm />
            </CardContent>
          </Card>
          <ClueList />
        </AdminGate>
      </Suspense>
    </main>
  )
}
