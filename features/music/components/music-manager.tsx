'use client'

import {
  DotsThreeVerticalIcon,
  MusicNotesIcon,
  PauseIcon,
  PencilSimpleIcon,
  PlayIcon,
  TrashIcon,
  UploadSimpleIcon,
} from '@phosphor-icons/react'
import { type ColumnDef, type PaginationState, type SortingState, useTable } from '@tanstack/react-table'
import { upload } from '@vercel/blob/client'
import { cn } from 'cn'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useRef, useState, useTransition } from 'react'

import { Badge } from '@/components/reui/badge'
import { DataGrid, DataGridContainer, type DataGridFeatures, dataGridFeatures } from '@/components/reui/data-grid/data-grid'
import { DataGridColumnHeader } from '@/components/reui/data-grid/data-grid-column-header'
import { DataGridPagination } from '@/components/reui/data-grid/data-grid-pagination'
import { DataGridScrollArea } from '@/components/reui/data-grid/data-grid-scroll-area'
import { DataGridTable } from '@/components/reui/data-grid/data-grid-table'
import { Button } from '@/components/ui/button'
import { Card, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { formatBytes, useFileUpload, type FileWithPreview } from '@/hooks/use-file-upload'
import { getProvince } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

import { addMusicTrack, deleteMusicTrack, updateMusicTrack } from '../music-actions'
import { MUSIC_FOLDER, type MusicTrackInfo } from '../music-library'

const m = copy.music
const MAX_SIZE = 40 * 1024 * 1024

/** "Mischief_on_the_Corner_2026-12-02T111038.mp3" → "Mischief on the Corner". */
function titleFromFile(name: string): string {
  return name
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/_\d{4}-\d{2}-\d{2}T\d+$/, '')
    .replace(/[_-]+/g, ' ')
    .trim()
}

function slug(text: string): string {
  return (
    text
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'cancion'
  )
}

interface UploadItem {
  id: string
  name: string
  size: number
  progress: number
  status: 'uploading' | 'done' | 'error'
  error?: string
}

/** The music library: drop songs in, listen, rename, mark as general, remove. */
export function MusicManager({ tracks }: { tracks: MusicTrackInfo[] }) {
  return (
    <div className="grid gap-6">
      <Uploader />
      <Library tracks={tracks} />
    </div>
  )
}

/** ReUI's drag-and-drop upload, straight to Blob, with per-file progress. */
function Uploader() {
  const router = useRouter()
  const [items, setItems] = useState<UploadItem[]>([])
  const patch = (id: string, change: Partial<UploadItem>) =>
    setItems((all) => all.map((item) => (item.id === id ? { ...item, ...change } : item)))

  async function send(added: FileWithPreview[]) {
    const files = added.flatMap((f) => (f.file instanceof File ? [{ id: f.id, file: f.file }] : []))
    setItems((all) => [
      ...files.map(({ id, file }) => ({ id, name: file.name, size: file.size, progress: 0, status: 'uploading' as const })),
      ...all,
    ])
    for (const { id, file } of files) {
      const title = titleFromFile(file.name)
      try {
        const extension = file.name.split('.').pop()?.toLowerCase() ?? 'mp3'
        const blob = await upload(`${MUSIC_FOLDER}${slug(title)}.${extension}`, file, {
          access: 'public',
          handleUploadUrl: '/api/admin/music-upload',
          contentType: file.type || 'audio/mpeg',
          onUploadProgress: ({ percentage }) => patch(id, { progress: percentage }),
        })
        const result = await addMusicTrack({ pathname: blob.pathname, title })
        patch(id, result.error ? { status: 'error', error: result.error } : { status: 'done', progress: 100 })
      } catch (e) {
        patch(id, { status: 'error', error: m.failed(e instanceof Error ? e.message : '') })
      }
    }
    router.refresh()
  }

  const [{ isDragging, errors }, { handleDragEnter, handleDragLeave, handleDragOver, handleDrop, openFileDialog, getInputProps, clearFiles }] =
    useFileUpload({
      multiple: true,
      accept: 'audio/*',
      maxSize: MAX_SIZE,
      onFilesAdded: (added) => {
        void send(added)
        // Forget them once queued, so the same file can be dropped again later.
        setTimeout(clearFiles, 0)
      },
    })

  return (
    <div className="grid gap-3">
      <div
        className={cn(
          'relative rounded-2xl border border-dashed p-8 text-center transition-colors',
          isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-muted-foreground/50'
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input {...getInputProps()} className="sr-only" />
        <div className="flex flex-col items-center gap-4">
          <div className={cn('flex size-16 items-center justify-center rounded-full', isDragging ? 'bg-primary/10' : 'bg-muted')}>
            <UploadSimpleIcon weight="bold" className={cn('size-6', isDragging ? 'text-primary' : 'text-muted-foreground')} />
          </div>
          <div className="grid gap-1">
            <h3 className="text-lg font-semibold">{m.dropTitle}</h3>
            <p className="text-sm text-muted-foreground">{m.dropHelp}</p>
          </div>
          <Button onClick={openFileDialog}>
            <UploadSimpleIcon weight="bold" data-icon="inline-start" />
            {m.selectFiles}
          </Button>
        </div>
      </div>
      {errors.length > 0 && <p className="text-sm text-destructive">{m.rejected}</p>}
      {items.length > 0 && (
        <ul className="grid gap-2">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-2.5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground">
                <MusicNotesIcon weight="fill" />
              </div>
              <div className="grid min-w-0 flex-1 gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium">{item.name}</span>
                  <Badge
                    size="sm"
                    variant={item.status === 'done' ? 'success-light' : item.status === 'error' ? 'destructive-light' : 'secondary'}
                  >
                    {item.status === 'done' ? m.done : item.status === 'error' ? m.uploadFailed : `${Math.round(item.progress)}%`}
                  </Badge>
                </div>
                {item.status === 'uploading' ? (
                  <Progress value={item.progress} />
                ) : (
                  <span className={cn('text-xs', item.error ? 'text-destructive' : 'text-muted-foreground')}>
                    {item.error ?? formatBytes(item.size)}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Every song in a ReUI data grid. */
function Library({ tracks }: { tracks: MusicTrackInfo[] }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [playing, setPlaying] = useState<string | null>(null)
  const [renaming, setRenaming] = useState<MusicTrackInfo | null>(null)
  const audio = useRef<HTMLAudioElement | null>(null)
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const [sorting, setSorting] = useState<SortingState>([])

  const run = (action: () => Promise<{ error: string | null }>) =>
    start(async () => {
      const result = await action()
      setError(result.error)
      if (!result.error) router.refresh()
    })

  const play = (track: MusicTrackInfo) => {
    audio.current?.pause()
    if (playing === track.id) return setPlaying(null)
    const next = new Audio(track.url)
    next.onended = () => setPlaying(null)
    audio.current = next
    setPlaying(track.id)
    void next.play()
  }

  const columns = useMemo<ColumnDef<DataGridFeatures, MusicTrackInfo>[]>(
    () => [
      {
        id: 'play',
        header: () => null,
        cell: ({ row }) => (
          <Button variant="ghost" size="icon-sm" aria-label={m.play} onClick={() => play(row.original)}>
            {playing === row.original.id ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}
          </Button>
        ),
        size: 52,
        enableSorting: false,
      },
      {
        accessorKey: 'title',
        id: 'title',
        header: ({ column }) => <DataGridColumnHeader title={m.colTitle} column={column} />,
        cell: ({ row }) => <span className="font-medium">{row.original.title}</span>,
        meta: { autoSize: true },
        minSize: 220,
        enableSorting: true,
      },
      {
        id: 'where',
        header: ({ column }) => <DataGridColumnHeader title={m.colWhere} column={column} />,
        cell: ({ row }) => <Where track={row.original} />,
        size: 260,
        enableSorting: false,
      },
      {
        accessorKey: 'general',
        id: 'general',
        header: ({ column }) => <DataGridColumnHeader title={m.colGeneral} column={column} />,
        cell: ({ row }) => (
          <Switch
            checked={row.original.general}
            disabled={pending}
            aria-label={m.general}
            onCheckedChange={(general) => run(() => updateMusicTrack(row.original.id, { general }))}
          />
        ),
        size: 110,
        enableSorting: true,
      },
      {
        id: 'actions',
        header: () => null,
        cell: ({ row }) => (
          <TrackMenu
            pending={pending}
            onRename={() => setRenaming(row.original)}
            onRemove={() => run(() => deleteMusicTrack(row.original.id))}
          />
        ),
        size: 56,
        enableSorting: false,
      },
    ],
    [playing, pending]
  )

  const table = useTable({
    features: dataGridFeatures,
    columns,
    data: tracks,
    pageCount: Math.ceil(tracks.length / pagination.pageSize),
    getRowId: (row: MusicTrackInfo) => row.id,
    state: { pagination, sorting },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
  })

  return (
    <>
      <DataGrid
        table={table}
        recordCount={tracks.length}
        emptyMessage={m.empty}
        tableClassNames={{ edgeCell: 'px-5' }}
        tableLayout={{ headerBackground: false }}
      >
        <Card className="w-full gap-3 py-3.5">
          <CardHeader className="flex items-center justify-between px-3.5">
            <CardTitle>{m.title}</CardTitle>
            <span className="text-sm text-muted-foreground">{m.assignHelp}</span>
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
      {error && <p className="text-sm text-destructive">{error}</p>}
      {renaming && (
        <RenameDialog
          track={renaming}
          onClose={() => setRenaming(null)}
          onSave={(title) => {
            run(() => updateMusicTrack(renaming.id, { title }))
            setRenaming(null)
          }}
        />
      )}
    </>
  )
}

/** The provinces a song plays in, each a link to that animal's page. */
function Where({ track }: { track: MusicTrackInfo }) {
  if (track.provinces.length === 0) {
    return <span className="text-sm text-muted-foreground">{track.general ? m.general : m.nowhere}</span>
  }
  const shown = track.provinces.slice(0, 3)
  const rest = track.provinces.slice(3)
  return (
    <div className="flex flex-wrap items-center gap-1">
      {shown.map((code) => (
        <Badge key={code} variant="primary-light" render={<Link href={`/admin/provincias/${code}`} />}>
          {getProvince(code).name}
        </Badge>
      ))}
      {rest.length > 0 && (
        <Tooltip>
          <TooltipTrigger render={<Badge variant="outline">+{rest.length}</Badge>} />
          <TooltipContent>{rest.map((code) => getProvince(code).name).join(', ')}</TooltipContent>
        </Tooltip>
      )}
    </div>
  )
}

function TrackMenu({ pending, onRename, onRemove }: { pending: boolean; onRename: () => void; onRemove: () => void }) {
  const [confirming, setConfirming] = useState(false)
  return (
    <DropdownMenu onOpenChange={(open) => !open && setConfirming(false)}>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" disabled={pending} aria-label={m.rename} />}>
        <DotsThreeVerticalIcon weight="bold" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={onRename}>
            <PencilSimpleIcon weight="bold" />
            {m.rename}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            closeOnClick={confirming}
            onClick={() => (confirming ? onRemove() : setConfirming(true))}
          >
            <TrashIcon weight="bold" />
            {confirming ? m.confirmRemove : m.remove}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function RenameDialog({ track, onClose, onSave }: { track: MusicTrackInfo; onClose: () => void; onSave: (title: string) => void }) {
  const [title, setTitle] = useState(track.title)
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{m.renameTitle}</DialogTitle>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (title.trim()) onSave(title.trim())
          }}
        >
          <Input value={title} onChange={(e) => setTitle(e.target.value)} aria-label={m.titleLabel} autoFocus />
          <DialogFooter>
            <Button type="submit" disabled={!title.trim() || title.trim() === track.title}>
              {m.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
