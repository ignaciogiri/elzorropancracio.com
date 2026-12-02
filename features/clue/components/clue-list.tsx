import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { PROVINCES } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

import { getClues } from '../clue-queries'
import { DeleteClueButton } from './delete-clue-button'

export async function ClueList() {
  const clues = await getClues()

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {PROVINCES.map((province) => {
        const own = clues.filter((c) => c.provinceCode === province.code)
        return (
          <Card key={province.code} data-testid={`province-${province.code}`}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2 text-balance">
                {province.name}
                <Badge variant="secondary">
                  {copy.admin.clueCount(own.length)}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2">
                {own.map((clue) => (
                  <li
                    key={clue.id}
                    className="flex items-start justify-between gap-3 rounded-md bg-muted/50 px-3 py-2 text-sm text-pretty"
                  >
                    <span>{clue.text}</span>
                    <DeleteClueButton id={clue.id} disabled={own.length <= 1} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

export function ClueListSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {PROVINCES.map((p) => (
        <Skeleton key={p.code} className="h-32 rounded-xl" />
      ))}
    </div>
  )
}
