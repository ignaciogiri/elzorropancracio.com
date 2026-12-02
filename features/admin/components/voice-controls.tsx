'use client'

import {
  ClockCounterClockwiseIcon,
  DotsThreeIcon,
  MicrophoneIcon,
  PauseIcon,
  PlayIcon,
  StopIcon,
} from '@phosphor-icons/react'
import { cn } from 'cn'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { create } from 'zustand'

import { Badge } from '@/components/reui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Progress } from '@/components/ui/progress'
import { ANIMAL_VOICES, type VoiceName } from '@/features/audio/audio-cast'
import {
  recordAnimalCall,
  recordEditedLines,
  recordVoiceLine,
  restoreVoiceTake,
  voiceTakes,
} from '@/features/audio/voice-actions'
import type { ProvinceCode } from '@/features/province/types/province'
import { copy } from '@/lib/copy/es-ar'

const c = copy.characters

/** A recording the admin can play and (re)record: a voiced line or an animal call. */
export interface Take {
  pathname: string
  url: string | null
  voice?: VoiceName
  text?: string
}

interface VoiceState {
  /** The clip playing now (its pathname). */
  playing: string | null
  /** Recordings made or restored in this session, cache-busted. */
  fresh: Record<string, string>
  busy: Record<string, true>
  errors: Record<string, string>
  /** Lines being recorded after an edit, by text. */
  recordingTexts: Record<string, true>
}

const useVoices = create<VoiceState>(() => ({ playing: null, fresh: {}, busy: {}, errors: {}, recordingTexts: {} }))

/**
 * Records the voices of lines just saved (an edit makes new recordings). Their
 * pills show "Grabando…" meanwhile, even if the line's row re-mounts.
 */
export async function recordEdited(texts: string[]): Promise<string | null> {
  const keys = texts.map((t) => t.trim()).filter(Boolean)
  useVoices.setState((s) => ({
    recordingTexts: { ...s.recordingTexts, ...Object.fromEntries(keys.map((k) => [k, true as const])) },
  }))
  try {
    return (await recordEditedLines(keys)).error
  } catch {
    return copy.voices.failed('')
  } finally {
    useVoices.setState((s) => {
      const next = { ...s.recordingTexts }
      for (const k of keys) delete next[k]
      return { recordingTexts: next }
    })
  }
}

let player: HTMLAudioElement | null = null

function togglePlay(pathname: string, url: string) {
  const { playing } = useVoices.getState()
  player?.pause()
  if (playing === pathname) {
    useVoices.setState({ playing: null })
    return
  }
  const audio = new Audio(url)
  audio.onended = () => {
    if (useVoices.getState().playing === pathname) useVoices.setState({ playing: null })
  }
  player = audio
  useVoices.setState({ playing: pathname })
  void audio.play()
}

function setFresh(pathname: string, url: string) {
  useVoices.setState((s) => ({ fresh: { ...s.fresh, [pathname]: `${url}?v=${Date.now()}` } }))
}

/** Records one line (or an animal call); the new take replaces the old one in the UI. */
async function record(pathname: string, run: () => ReturnType<typeof recordVoiceLine>): Promise<boolean> {
  useVoices.setState((s) => ({ busy: { ...s.busy, [pathname]: true } }))
  const result = await run()
  useVoices.setState((s) => {
    const { [pathname]: _, ...busy } = s.busy
    const { [pathname]: __, ...errors } = s.errors
    return { busy, errors: result.error ? { ...errors, [pathname]: result.error } : errors }
  })
  if (result.url) setFresh(pathname, result.url)
  return Boolean(result.url)
}

function useTake(take: Take) {
  const fresh = useVoices((s) => s.fresh[take.pathname])
  const playing = useVoices((s) => s.playing === take.pathname)
  const busy = useVoices((s) => Boolean(s.busy[take.pathname] || (take.text && s.recordingTexts[take.text.trim()])))
  const error = useVoices((s) => s.errors[take.pathname])
  return { url: fresh ?? take.url, playing, busy, error }
}

export function voiceLabel(voice: VoiceName): string {
  return copy.voices.voiceNames[voice].split(' (')[0] ?? voice
}

/**
 * One recording, as quiet text: play it ("▶ Agus"), or record it if it's
 * missing. Re-recording and earlier versions sit in a menu that shows on hover.
 */
export function VoiceChip({
  take,
  label,
  canRecord,
  onRecord,
}: {
  take: Take
  label: string
  canRecord: boolean
  onRecord: () => ReturnType<typeof recordVoiceLine>
}) {
  const { url, playing, busy, error } = useTake(take)
  const [versions, setVersions] = useState(false)

  return (
    <div
      className={cn('group/voice inline-flex h-7 items-center text-xs', error && 'text-destructive')}
      title={error ?? take.text}
    >
      {url ? (
        <Button
          variant="ghost"
          size="xs"
          className={cn(
            'h-7 gap-1.5 px-2 font-medium',
            playing ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
          )}
          aria-label={`${c.play}: ${label}`}
          onClick={() => togglePlay(take.pathname, url)}
        >
          {playing ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}
          {label}
        </Button>
      ) : (
        <span className="inline-flex items-center gap-1.5 pl-2 font-medium text-muted-foreground">
          <span aria-hidden className="size-1.5 rounded-full bg-warning" />
          {label}
        </span>
      )}
      {busy ? (
        <span className="px-1.5 text-muted-foreground">{c.recording}</span>
      ) : !url ? (
        <Button
          variant="ghost"
          size="xs"
          className="h-7 text-primary"
          disabled={!canRecord}
          title={canRecord ? undefined : c.cantRecord}
          onClick={() => void record(take.pathname, onRecord)}
        >
          <MicrophoneIcon weight="fill" data-icon="inline-start" />
          {c.record}
        </Button>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                className="opacity-0 transition-opacity group-hover/voice:opacity-100 group-focus-within/voice:opacity-100 data-[popup-open]:opacity-100 -ml-1 text-muted-foreground"
                aria-label={`${label}: ${c.versions}`}
              />
            }
          >
            <DotsThreeIcon weight="bold" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            <DropdownMenuGroup>
              <DropdownMenuItem disabled={!canRecord} onClick={() => void record(take.pathname, onRecord)}>
                <MicrophoneIcon weight="fill" />
                {c.rerecord}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setVersions(true)}>
                <ClockCounterClockwiseIcon weight="bold" />
                {c.versions}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {versions && <VersionsDialog pathname={take.pathname} title={label} onClose={() => setVersions(false)} />}
    </div>
  )
}

/**
 * The recordings of one line: the kid's two voices (boy and girl), or the
 * animal's own voice. With `voice`, animal lines show only that animal's take.
 */
export function LineVoices({
  takes,
  canRecord,
  missingVoices,
  voice,
  className,
}: {
  takes: (Take & { voice: VoiceName; label?: string })[]
  canRecord: boolean
  missingVoices: readonly VoiceName[]
  /** This province's animal voice. */
  voice?: VoiceName
  className?: string
}) {
  const shown = voice ? takes.filter((t) => !ANIMAL_VOICES.includes(t.voice) || t.voice === voice) : takes
  if (shown.length === 0) return null
  return (
    <div className={cn('flex flex-wrap gap-0.5', className)}>
      {shown.map((take) => (
        <VoiceChip
          key={take.pathname}
          take={take}
          label={take.label ?? voiceLabel(take.voice)}
          canRecord={canRecord && !missingVoices.includes(take.voice)}
          onRecord={() => recordVoiceLine(take.pathname)}
        />
      ))}
    </div>
  )
}

/** An animal's call: play, (re)generate, versions. */
export function CallVoice({
  code,
  pathname,
  url,
  canRecord,
}: {
  code: ProvinceCode
  pathname: string
  url: string | null
  canRecord: boolean
}) {
  return (
    <VoiceChip take={{ pathname, url }} label={c.sound} canRecord={canRecord} onRecord={() => recordAnimalCall(code)} />
  )
}

/** Earlier takes of one recording: listen, or put one back in use. */
function VersionsDialog({ pathname, title, onClose }: { pathname: string; title: string; onClose: () => void }) {
  const [takes, setTakes] = useState<{ pathname: string; url: string; at: string }[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let live = true
    void voiceTakes(pathname).then((result) => {
      if (!live) return
      if (result.error) setError(result.error)
      else setTakes(result.takes ?? [])
    })
    return () => {
      live = false
    }
  }, [pathname])

  async function restore(takePathname: string) {
    setBusy(true)
    const result = await restoreVoiceTake(pathname, takePathname)
    setBusy(false)
    if (result.error) return setError(result.error)
    if (result.url) setFresh(pathname, result.url)
    onClose()
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {c.versions} · {title}
          </DialogTitle>
          <DialogDescription>{error ?? (takes?.length === 0 ? c.noVersions : null)}</DialogDescription>
        </DialogHeader>
        {!takes && !error && <Progress value={null} />}
        {takes && takes.length > 0 && (
          <ul className="grid gap-2">
            {takes.map((take) => (
              <li key={take.pathname} className="grid gap-2 rounded-xl border border-border p-3">
                <span className="text-xs text-muted-foreground">
                  {c.versionFrom(new Date(take.at).toLocaleString('es-AR'))}
                </span>
                <div className="flex items-center gap-2">
                  <audio src={take.url} controls preload="none" className="h-8 min-w-0 flex-1" />
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => void restore(take.pathname)}>
                    {c.useVersion}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  )
}

/** Records every missing line in a list, three at a time, with a progress bar. */
export function RecordMissing({
  missing,
  disabled,
  className,
}: {
  missing: { pathname: string; credits: number }[]
  disabled?: boolean
  className?: string
}) {
  const router = useRouter()
  const fresh = useVoices((s) => s.fresh)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const stop = useRef(false)
  const left = missing.filter((m) => !fresh[m.pathname])
  const credits = left.reduce((n, m) => n + m.credits, 0)

  async function run() {
    const queue = [...left]
    stop.current = false
    let done = 0
    setProgress({ done, total: queue.length })
    const worker = async () => {
      for (let item = queue.shift(); item && !stop.current; item = queue.shift()) {
        const { pathname } = item
        await record(pathname, () => recordVoiceLine(pathname))
        done++
        setProgress({ done, total: done + queue.length })
      }
    }
    await Promise.all([worker(), worker(), worker()])
    setProgress(null)
    router.refresh()
  }

  if (left.length === 0 && !progress) {
    return (
      <Badge variant="success-light" size="lg" className={className}>
        {c.allRecorded}
      </Badge>
    )
  }

  return (
    <div className={cn('grid gap-2', className)}>
      {progress ? (
        <>
          <div className="flex items-center gap-2">
            <Progress value={(progress.done / Math.max(1, progress.total)) * 100} className="flex-1" />
            <Button variant="outline" size="xs" onClick={() => (stop.current = true)}>
              <StopIcon weight="fill" data-icon="inline-start" />
              {c.stop}
            </Button>
          </div>
          <span className="text-xs text-muted-foreground">{c.recordingProgress(progress.done, progress.total)}</span>
        </>
      ) : (
        <Button size="sm" disabled={disabled} onClick={() => void run()} className="justify-self-start">
          <MicrophoneIcon weight="fill" data-icon="inline-start" />
          {c.recordMissing(left.length, credits)}
        </Button>
      )}
    </div>
  )
}
