'use client'

import { DotsThreeVerticalIcon, MagnifyingGlassIcon, TrashIcon, UserCircleDashedIcon } from '@phosphor-icons/react'
import { type ColumnDef, type PaginationState, type SortingState, useTable } from '@tanstack/react-table'
import { useRouter } from 'next/navigation'
import { useMemo, useState, useTransition } from 'react'

import { Badge } from '@/components/reui/badge'
import { DataGrid, DataGridContainer, type DataGridFeatures, dataGridFeatures } from '@/components/reui/data-grid/data-grid'
import { DataGridColumnHeader } from '@/components/reui/data-grid/data-grid-column-header'
import { DataGridPagination } from '@/components/reui/data-grid/data-grid-pagination'
import { DataGridScrollArea } from '@/components/reui/data-grid/data-grid-scroll-area'
import { DataGridTable } from '@/components/reui/data-grid/data-grid-table'
import { Button } from '@/components/ui/button'
import { Card, CardFooter, CardHeader } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { copy } from '@/lib/copy/es-ar'

import { anonymizeScore, deleteScore } from '../score-admin-actions'

const s = copy.scoresAdmin

export interface ModerationRow {
  id: string
  name: string
  difficulty: string
  errors: number
  ms: number
  createdAt: string
}

function time(ms: number): string {
  const seconds = Math.round(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

const LEVEL_BADGE = { easy: 'success-light', normal: 'info-light', hard: 'warning-light' } as const

/** Every recent score in a ReUI data grid, to rename or remove anything that shouldn't be on the board. */
export function ScoreModeration({ rows }: { rows: ModerationRow[] }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [pending, start] = useTransition()
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 20 })
  const [sorting, setSorting] = useState<SortingState>([{ id: 'createdAt', desc: true }])

  const q = query.trim().toLowerCase()
  const visible = useMemo(() => (q ? rows.filter((r) => r.name.toLowerCase().includes(q)) : rows), [rows, q])

  const run = (action: () => Promise<{ error: string | null }>) =>
    start(async () => {
      await action()
      router.refresh()
    })

  const columns = useMemo<ColumnDef<DataGridFeatures, ModerationRow>[]>(
    () => [
      {
        accessorKey: 'name',
        id: 'name',
        header: ({ column }) => <DataGridColumnHeader title={s.colName} column={column} />,
        cell: ({ row }) => <span className="font-medium break-all">{row.original.name}</span>,
        meta: { autoSize: true },
        minSize: 200,
        enableSorting: true,
      },
      {
        accessorKey: 'difficulty',
        id: 'difficulty',
        header: ({ column }) => <DataGridColumnHeader title={s.colLevel} column={column} />,
        cell: ({ row }) => {
          const level = row.original.difficulty as keyof typeof s.levels
          return <Badge variant={LEVEL_BADGE[level] ?? 'outline'}>{s.levels[level] ?? level}</Badge>
        },
        size: 120,
        enableSorting: true,
      },
      {
        accessorKey: 'errors',
        id: 'errors',
        header: ({ column }) => <DataGridColumnHeader title={s.colErrors} column={column} />,
        cell: ({ row }) => <span className="tabular-nums">{row.original.errors}</span>,
        size: 100,
        enableSorting: true,
      },
      {
        accessorKey: 'ms',
        id: 'ms',
        header: ({ column }) => <DataGridColumnHeader title={s.colTime} column={column} />,
        cell: ({ row }) => <span className="tabular-nums">{time(row.original.ms)}</span>,
        size: 100,
        enableSorting: true,
      },
      {
        accessorKey: 'createdAt',
        id: 'createdAt',
        header: ({ column }) => <DataGridColumnHeader title={s.colDate} column={column} />,
        cell: ({ row }) => (
          <span className="text-muted-foreground tabular-nums">{new Date(row.original.createdAt).toLocaleString('es-AR')}</span>
        ),
        size: 190,
        enableSorting: true,
      },
      {
        id: 'actions',
        header: () => null,
        cell: ({ row }) => (
          <RowMenu
            pending={pending}
            anonymous={row.original.name === s.anonymous}
            onAnonymize={() => run(() => anonymizeScore(row.original.id))}
            onRemove={() => run(() => deleteScore(row.original.id))}
          />
        ),
        size: 56,
        enableSorting: false,
      },
    ],
    [pending]
  )

  const table = useTable({
    features: dataGridFeatures,
    columns,
    data: visible,
    pageCount: Math.ceil(visible.length / pagination.pageSize),
    getRowId: (row: ModerationRow) => row.id,
    state: { pagination, sorting },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
  })

  return (
    <DataGrid table={table} recordCount={visible.length} emptyMessage={s.empty} tableClassNames={{ edgeCell: 'px-5' }}>
      <Card className="w-full gap-3 py-3.5">
        <CardHeader className="px-3.5">
          <div className="relative max-w-xs">
            <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPagination((p) => ({ ...p, pageIndex: 0 }))
              }}
              placeholder={s.search}
              aria-label={s.search}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <DataGridContainer className="border-y">
          <DataGridScrollArea>
            <DataGridTable />
          </DataGridScrollArea>
        </DataGridContainer>
        <CardFooter className="border-none bg-transparent! px-3.5 py-0">
          <DataGridPagination />
        </CardFooter>
      </Card>
    </DataGrid>
  )
}

function RowMenu({
  pending,
  anonymous,
  onAnonymize,
  onRemove,
}: {
  pending: boolean
  anonymous: boolean
  onAnonymize: () => void
  onRemove: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  return (
    <DropdownMenu onOpenChange={(open) => !open && setConfirming(false)}>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" disabled={pending} aria-label={s.actions} />}>
        <DotsThreeVerticalIcon weight="bold" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuGroup>
          <DropdownMenuItem disabled={anonymous} onClick={onAnonymize}>
            <UserCircleDashedIcon weight="bold" />
            {s.anonymize}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            closeOnClick={confirming}
            onClick={() => (confirming ? onRemove() : setConfirming(true))}
          >
            <TrashIcon weight="bold" />
            {confirming ? s.confirmRemove : s.remove}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
