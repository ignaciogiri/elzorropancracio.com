'use client'

import { type ColumnDef, type PaginationState, type SortingState, useTable } from '@tanstack/react-table'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'

import { DataGrid, DataGridContainer, type DataGridFeatures, dataGridFeatures } from '@/components/reui/data-grid/data-grid'
import { DataGridColumnHeader } from '@/components/reui/data-grid/data-grid-column-header'
import { DataGridScrollArea } from '@/components/reui/data-grid/data-grid-scroll-area'
import { DataGridTable } from '@/components/reui/data-grid/data-grid-table'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { copy } from '@/lib/copy/es-ar'

import type { CharacterCard } from '../character-admin'
import { voiceLabel } from './voice-controls'

const c = copy.characters

/** Every province in one ReUI data grid: its animal, the animal's voice, how many clues. Click a row to open it. */
export function ProvincesTable({ rows }: { rows: CharacterCard[] }) {
  const router = useRouter()
  const [sorting, setSorting] = useState<SortingState>([])
  // All 24 on one page.
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 100 })

  const columns = useMemo<ColumnDef<DataGridFeatures, CharacterCard>[]>(
    () => [
      {
        accessorKey: 'province',
        id: 'province',
        header: ({ column }) => <DataGridColumnHeader title={c.colProvince} column={column} />,
        cell: ({ row }) => (
          <Link href={`/admin/provincias/${row.original.code}`} className="font-medium hover:underline">
            {row.original.province}
          </Link>
        ),
        meta: { autoSize: true },
        minSize: 200,
        enableSorting: true,
      },
      {
        accessorKey: 'animal',
        id: 'animal',
        header: ({ column }) => <DataGridColumnHeader title={c.colAnimal} column={column} />,
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <Avatar className="size-7 rounded-md after:rounded-md">
              <AvatarImage src={row.original.photo} alt="" className="rounded-md object-cover" />
              <AvatarFallback className="rounded-md text-[0.6rem]">{row.original.animal.slice(0, 2)}</AvatarFallback>
            </Avatar>
            {row.original.animal}
          </div>
        ),
        size: 220,
        enableSorting: true,
      },
      {
        accessorFn: (row) => voiceLabel(row.voice),
        id: 'voice',
        header: ({ column }) => <DataGridColumnHeader title={c.colVoice} column={column} />,
        cell: ({ row }) => voiceLabel(row.original.voice),
        size: 140,
        enableSorting: true,
      },
      {
        accessorKey: 'clues',
        id: 'clues',
        header: ({ column }) => <DataGridColumnHeader title={c.colClues} column={column} />,
        cell: ({ row }) => <span className="tabular-nums">{row.original.clues}</span>,
        size: 100,
        enableSorting: true,
      },
    ],
    []
  )

  const table = useTable({
    features: dataGridFeatures,
    columns,
    data: rows,
    getRowId: (row: CharacterCard) => String(row.code),
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
  })

  return (
    <DataGrid
      table={table}
      recordCount={rows.length}
      onRowClick={(row) => router.push(`/admin/provincias/${row.code}`)}
      tableClassNames={{ edgeCell: 'px-5' }}
      tableLayout={{ headerSticky: true }}
    >
      <DataGridContainer>
        <DataGridScrollArea>
          <DataGridTable />
        </DataGridScrollArea>
      </DataGridContainer>
    </DataGrid>
  )
}
