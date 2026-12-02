'use client'

import {
  CaretRightIcon,
  DotsSixVerticalIcon,
  DotsThreeVerticalIcon,
  MusicNotesIcon,
  PauseIcon,
  PencilSimpleIcon,
  PlayIcon,
  PlusIcon,
  TrashIcon,
} from '@phosphor-icons/react'
import { cn } from 'cn'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Fragment, useRef, useState, useTransition } from 'react'

import { Badge } from '@/components/reui/badge'
import { Sortable, SortableItem, SortableItemHandle } from '@/components/reui/sortable'
import {
  Timeline,
  TimelineContent,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from '@/components/reui/timeline'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { VoiceName } from '@/features/audio/audio-cast'
import { createClue, deleteClue, updateClue } from '@/features/clue/clue-actions'
import { deleteDialogue, reorderDialogue, saveDialogue } from '@/features/dialogue/dialogue-actions'
import type { DialogueKind, DialogueRow } from '@/features/dialogue/dialogue-book'
import { updateMusicTrack } from '@/features/music/music-actions'
import type { MusicTrackInfo } from '@/features/music/music-library'
import { copy } from '@/lib/copy/es-ar'

import type { CharacterPage } from '../character-admin'
import { CallVoice, LineVoices, RecordMissing, recordEdited, type Take, voiceLabel } from './voice-controls'

const c = copy.characters
const d = copy.dialogue

type LineTake = Take & { voice: VoiceName; label?: string }

/** One province's page: who lives there, then its dialogue (with voices), its clues or its music. */
export type ProvinceSection = 'talk' | 'clues' | 'music'

export function CharacterEditor({ data, section }: { data: CharacterPage; section: ProvinceSection }) {
  const takes = (speaker: string, text: string): LineTake[] =>
    (data.lines[`${speaker}|${text}`] ?? []).map((row) => ({
      pathname: row.pathname,
      url: row.url,
      voice: row.voice,
      text: row.text,
    }))
  const voices = { canRecord: data.canRecord, missingVoices: data.missingVoices, voice: data.voice }
  const allRows = Object.values(data.lines).flat()
  // Only what this page shows: the kid, the ranger, and this animal's own voice.
  const missing = allRows.filter(
    (r) => !r.url && !data.missingVoices.includes(r.voice) && (r.speaker !== 'animal' || r.voice === data.voice)
  )
  const local = data.dialogue.filter((r) => r.kind === 'local')
  const topics = data.dialogue.filter((r) => r.kind === 'topic')
  const who = data.dialogue.find((r) => r.kind === 'who')

  const speakerAnimal = { name: data.animal, photo: data.photo }
  const ctx: PairContext = { provinceCode: data.code, animal: speakerAnimal, takes, voices }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      {/* Who this is. */}
      <header className="flex flex-wrap items-center gap-5">
        <Avatar className="size-20 rounded-2xl after:rounded-2xl">
          <AvatarImage src={data.photo} alt="" className="rounded-2xl object-cover" />
          <AvatarFallback className="rounded-2xl">{data.animal.slice(0, 2)}</AvatarFallback>
        </Avatar>
        <div className="grid min-w-0 flex-1 gap-1.5">
          <h1 className="font-heading text-3xl leading-none text-balance">{data.province}</h1>
          <p className="text-pretty text-muted-foreground">
            {data.animal} · {data.region} · {c.capital(data.capital)}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="primary-light" size="lg">
              {c.voice(voiceLabel(data.voice))}
            </Badge>
            <CallVoice
              code={data.code}
              pathname={data.callPathname}
              url={data.call?.url ?? null}
              canRecord={data.canRecord}
            />
          </div>
        </div>
        <RecordMissing missing={missing} disabled={!data.canRecord} className="w-full sm:w-auto" />
      </header>

      {section === 'talk' && <TalkTimeline data={data} ctx={ctx} who={who} local={local} topics={topics} />}
      {section === 'clues' && <Clues data={data} takes={takes} voices={voices} />}
      {section === 'music' && <Music code={data.code} province={data.province} tracks={data.tracks} />}
    </div>
  )
}

/**
 * The conversation in this province, in the order the game plays it, as a
 * ReUI timeline: each step a moment of the visit, each line a script row
 * with its voices. Questions and answers are edited in place.
 */
function TalkTimeline({
  data,
  ctx,
  who,
  local,
  topics,
}: {
  data: CharacterPage
  ctx: PairContext
  who: DialogueRow | undefined
  local: DialogueRow[]
  topics: DialogueRow[]
}) {
  const { takes, voices } = ctx
  const animal = data.animal
  const kidSays = (text: string) => <Say kid who={c.kid} text={text} takes={takes('kid', text)} voices={voices} />
  const animalSays = (text: string) => <Say who={animal} text={text} takes={takes('animal', text)} voices={voices} />
  // `shared`: the same lines in every province, shown quieter so this one's own stand out.
  const steps: { title: string; help?: string; shared?: boolean; icon: React.ReactNode; body: React.ReactNode }[] = [
    {
      title: c.briefing,
      icon: '🧢',
      body: <Say who={c.ranger} text={data.briefing} takes={takes('ranger', data.briefing)} voices={voices} />,
    },
    {
      title: c.arrival,
      shared: true,
      icon: '👋',
      body: d.kidQuestions.map((ask) => <Fragment key={ask}>{kidSays(ask)}</Fragment>),
    },
    {
      title: c.ifNotHere,
      shared: true,
      icon: '🤷',
      body: (
        <>
          {animalSays(d.notSeenHere)}
          {animalSays(d.notYetHere)}
          {kidSays(copy.scene.tryElsewhere)}
        </>
      ),
    },
    {
      title: c.ifHereTitle,
      shared: true,
      icon: '🦊',
      body: (
        <>
          {kidSays(d.kidAsksWhere)}
          <Note>{c.whereNote}</Note>
          {kidSays(d.kidAsksMore)}
          {animalSays(d.noMoreHints)}
          {kidSays(copy.scene.thanksTravel)}
        </>
      ),
    },
    {
      title: c.local(data.province),
      icon: '💬',
      body: <PairList key={listKey(local)} kind="local" rows={local} ctx={ctx} />,
    },
    {
      title: c.who,
      icon: <AnimalIcon data={data} />,
      body: (
        <Pair key={`who-${who?.id ?? 'new'}-${who?.answer}`} kind="who" row={who} ctx={ctx} fixedAsk={d.kidAsksWho} />
      ),
    },
    {
      title: c.askAgainNote,
      shared: true,
      icon: '🔁',
      body: kidSays(copy.scene.askAgain),
    },
    {
      title: c.topics,
      help: c.topicsHelp(data.clue),
      icon: '🔎',
      body: <PairList key={listKey(topics)} kind="topic" rows={topics} ctx={ctx} />,
    },
  ]

  const own = steps.filter((step) => !step.shared)
  const shared = steps.filter((step) => step.shared)

  return (
    <div className="grid gap-10 pt-2">
      <Timeline value={own.length}>
        {own.map((step, i) => (
          <TimelineItem key={step.title} step={i + 1} className="group-data-[orientation=vertical]/timeline:ms-12">
            <TimelineHeader>
              <TimelineSeparator className="group-data-[orientation=vertical]/timeline:-left-9 group-data-[orientation=vertical]/timeline:h-[calc(100%-2.5rem)] group-data-[orientation=vertical]/timeline:translate-y-8" />
              <TimelineIndicator className="flex size-8 items-center justify-center overflow-hidden border-none bg-muted text-base group-data-[orientation=vertical]/timeline:-left-9">
                {step.icon}
              </TimelineIndicator>
              <TimelineTitle className="pt-1 text-base">{step.title}</TimelineTitle>
            </TimelineHeader>
            <TimelineContent className="mt-2 grid gap-2">
              {step.help && <p className="text-sm text-pretty text-muted-foreground">{step.help}</p>}
              {step.body}
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>

      {/* The lines every province shares: tucked away, opened only to listen or record. */}
      <Collapsible className="border-t border-border/60 pt-4">
        <CollapsibleTrigger className="group/shared flex w-full cursor-pointer items-center gap-2 text-left text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground">
          <CaretRightIcon
            weight="bold"
            className="size-3.5 transition-transform group-data-[panel-open]/shared:rotate-90"
          />
          {c.sharedLines}
        </CollapsibleTrigger>
        <CollapsibleContent className="grid gap-6 pt-5 pl-5.5 text-muted-foreground">
          {shared.map((step) => (
            <div key={step.title} className="grid gap-2">
              <h3 className="text-sm font-medium text-foreground">{step.title}</h3>
              {step.body}
            </div>
          ))}
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}

function AnimalIcon({ data }: { data: CharacterPage }) {
  return (
    <Avatar className="size-8">
      <AvatarImage src={data.photo} alt="" className="object-cover" />
      <AvatarFallback>{data.animal.slice(0, 2)}</AvatarFallback>
    </Avatar>
  )
}

/** One line of the script: who says it, the words, its voices. */
function Say({
  who,
  text,
  takes,
  voices,
  kid = false,
}: {
  who: string
  text: string
  takes: LineTake[]
  voices: PairContext['voices']
  kid?: boolean
}) {
  return (
    <div className="grid items-start gap-x-4 gap-y-1.5 sm:grid-cols-[6.5rem_minmax(0,1fr)_auto]">
      <span className={cn('pt-1 text-xs font-semibold', kid ? 'text-primary' : 'text-foreground')}>{who}</span>
      <p className="pt-0.5 text-pretty">{text}</p>
      <LineVoices takes={takes} {...voices} className="sm:justify-end" />
    </div>
  )
}

/** A stage direction between lines. */
function Note({ children }: { children: string }) {
  return <p className="text-sm text-pretty text-muted-foreground italic sm:pl-[7.5rem]">{children}</p>
}

function listKey(rows: DialogueRow[]): string {
  return rows.map((r) => `${r.id}:${r.ask}:${r.answer}`).join('|')
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4">
      <header className="grid gap-1">
        <h2 className="text-base font-medium">{title}</h2>
        <p className="text-sm text-pretty text-muted-foreground">{description}</p>
      </header>
      <div className="grid gap-3">{children}</div>
    </section>
  )
}

interface PairContext {
  provinceCode: CharacterPage['code']
  /** Who answers: this animal, or null for "any animal" (the clue topics). */
  animal: { name: string; photo: string } | null
  takes: (speaker: string, text: string) => LineTake[]
  voices: { canRecord: boolean; missingVoices: VoiceName[]; voice?: VoiceName }
}

/** Questions and answers in the game's order; drag to reorder, add more at the end. */
function PairList({ kind, rows, ctx }: { kind: DialogueKind; rows: DialogueRow[]; ctx: PairContext }) {
  const router = useRouter()
  const [items, setItems] = useState(rows)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)

  return (
    <>
      {items.length === 0 && !adding && <p className="text-sm text-muted-foreground">{c.noQuestions}</p>}
      <Sortable
        value={items}
        onValueChange={setItems}
        getItemValue={(row) => row.id}
        onValueCommit={(next, meta) => {
          void reorderDialogue(
            ctx.provinceCode,
            kind,
            next.map((r) => r.id)
          ).then((result) => {
            if (!result.error) return setError(null)
            setItems(meta.previousValue)
            setError(c.reorderFailed)
            router.refresh()
          })
        }}
        className="grid gap-1"
      >
        {items.map((row) => (
          <SortableItem key={row.id} value={row.id}>
            <Pair
              kind={kind}
              row={row}
              ctx={ctx}
              handle={
                <SortableItemHandle
                  aria-label={c.reorder}
                  className="mt-1 cursor-grab rounded-md p-1 text-muted-foreground hover:text-foreground active:cursor-grabbing"
                >
                  <DotsSixVerticalIcon weight="bold" className="size-4" />
                </SortableItemHandle>
              }
            />
          </SortableItem>
        ))}
      </Sortable>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {adding ? (
        <Pair kind={kind} ctx={ctx} onDone={() => setAdding(false)} />
      ) : (
        <Button variant="outline" size="sm" className="justify-self-start" onClick={() => setAdding(true)}>
          <PlusIcon weight="bold" data-icon="inline-start" />
          {c.addQuestion}
        </Button>
      )}
    </>
  )
}

/**
 * One exchange: the kid asks, the animal answers, each line with its voices.
 * Edit both in place; saving records the changed lines.
 */
function Pair({
  kind,
  row,
  ctx,
  handle,
  fixedAsk,
  onDone,
}: {
  kind: DialogueKind
  row?: DialogueRow
  ctx: PairContext
  handle?: React.ReactNode
  /** The kid's question when it can't be edited ("¿Y vos quién sos?"). */
  fixedAsk?: string
  onDone?: () => void
}) {
  const router = useRouter()
  const [editing, setEditing] = useState(!row)
  const [ask, setAsk] = useState(row?.ask ?? '')
  const [answer, setAnswer] = useState(row?.answer ?? '')
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()
  const shownAsk = fixedAsk ?? row?.ask ?? ''

  const run = (action: () => Promise<{ error: string | null }>, after?: () => void) =>
    start(async () => {
      const result = await action()
      setError(result.error)
      if (result.error) return
      after?.()
      router.refresh()
    })

  // Saving records the changed lines' voices right away (new text, new recording).
  const save = () => {
    const changed = [
      ...(fixedAsk || ask.trim() === row?.ask ? [] : [ask]),
      ...(answer.trim() === row?.answer ? [] : [answer]),
    ]
    run(
      () => saveDialogue({ id: row?.id, kind, provinceCode: ctx.provinceCode, ask, answer }),
      () => {
        if (row) setEditing(false)
        else onDone?.()
        if (changed.length === 0) return
        void recordEdited(changed).then((failed) => {
          if (failed) setError(failed)
          router.refresh()
        })
      }
    )
  }
  const cancel = () => {
    if (!row) return onDone?.()
    setAsk(row.ask)
    setAnswer(row.answer)
    setError(null)
    setEditing(false)
  }

  return (
    <div className="group/row flex items-start gap-2 rounded-lg p-2 transition-colors hover:bg-muted/20">
      {handle && (
        <div className="opacity-0 transition-opacity group-hover/row:opacity-100 group-focus-within/row:opacity-100">
          {handle}
        </div>
      )}
      <div className="grid min-w-0 flex-1 gap-3">
        {editing ? (
          <>
            {fixedAsk ? (
              <Say kid who={c.kid} text={fixedAsk} takes={ctx.takes('kid', fixedAsk)} voices={ctx.voices} />
            ) : (
              <Input
                value={ask}
                onChange={(e) => setAsk(e.target.value)}
                placeholder={c.ask}
                aria-label={c.ask}
                autoFocus={!row}
              />
            )}
            <Textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder={c.answer}
              aria-label={c.answer}
              rows={3}
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" disabled={pending || !answer.trim() || (!fixedAsk && !ask.trim())} onClick={save}>
                {pending ? c.saving : c.save}
              </Button>
              <Button size="sm" variant="ghost" disabled={pending} onClick={cancel}>
                {c.cancel}
              </Button>
            </div>
          </>
        ) : (
          <>
            <Say kid who={c.kid} text={shownAsk} takes={ctx.takes('kid', shownAsk)} voices={ctx.voices} />
            {row && (
              <Say
                who={ctx.animal?.name ?? ''}
                text={row.answer}
                takes={ctx.takes('animal', row.answer)}
                voices={ctx.voices}
              />
            )}
          </>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>

      {row && !editing && (
        <div className="opacity-0 transition-opacity group-hover/row:opacity-100 group-focus-within/row:opacity-100 has-data-[popup-open]:opacity-100">
          <RowMenu
            onEdit={() => setEditing(true)}
            onRemove={kind === 'who' ? undefined : () => run(() => deleteDialogue(row.id))}
            pending={pending}
          />
        </div>
      )}
    </div>
  )
}

function RowMenu({ onEdit, onRemove, pending }: { onEdit?: () => void; onRemove?: () => void; pending: boolean }) {
  const [confirming, setConfirming] = useState(false)
  return (
    <DropdownMenu onOpenChange={(open) => !open && setConfirming(false)}>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" disabled={pending} aria-label={c.edit} />}>
        <DotsThreeVerticalIcon weight="bold" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuGroup>
          {onEdit && (
            <DropdownMenuItem onClick={onEdit}>
              <PencilSimpleIcon weight="bold" />
              {c.edit}
            </DropdownMenuItem>
          )}
          {onRemove && (
            <>
              {onEdit && <DropdownMenuSeparator />}
              <DropdownMenuItem
                variant="destructive"
                closeOnClick={confirming}
                onClick={() => (confirming ? onRemove() : setConfirming(true))}
              >
                <TrashIcon weight="bold" />
                {confirming ? c.confirmRemove : c.remove}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * The clues that lead here, then the hints: one plain row per line, its
 * recordings beside it. The kid's "Mi pista dice: «…»" only repeats the clue,
 * so it's just two more voices (its words are in their tooltip).
 */
function Clues({
  data,
  takes,
  voices,
}: {
  data: CharacterPage
  takes: (speaker: string, text: string) => LineTake[]
  voices: PairContext['voices']
}) {
  const router = useRouter()
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()
  const only = data.clues.length <= 1
  const canAdd = !pending && text.trim().length >= 8

  // Every voice of a clue: each animal says it (alone and after its opener), the kid notes it down and echoes it.
  const clueTexts = (clue: string, ask = '') => [
    clue,
    ...d.animalOpeners.map((o) => `${o} ${clue}`),
    d.kidRecallsClue(clue),
    ...(ask ? [ask] : []),
  ]
  const recordClue = (clue: string, ask = '') =>
    void recordEdited(clueTexts(clue.trim(), ask.trim())).then((failed) => {
      if (failed) setError(failed)
      router.refresh()
    })

  const add = () =>
    start(async () => {
      const form = new FormData()
      form.set('provinceCode', String(data.code))
      form.set('text', text)
      const result = await createClue({ status: 'idle' }, form)
      if (result.status === 'error') return setError(result.message)
      setError(null)
      setText('')
      router.refresh()
      recordClue(text)
    })

  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [draftAsk, setDraftAsk] = useState('')
  const saveEdit = (id: string, before: { text: string; ask: string | null }) =>
    start(async () => {
      const textChanged = draft.trim() !== before.text
      const askChanged = draftAsk.trim() !== (before.ask ?? '')
      if (!textChanged && !askChanged) return setEditingId(null)
      const result = await updateClue(id, draft, draftAsk)
      setError(result.error)
      if (result.error) return
      setEditingId(null)
      router.refresh()
      // Record only what changed: the clue's lines, the echo, or both.
      if (textChanged) recordClue(draft, askChanged ? draftAsk : '')
      else
        void recordEdited([draftAsk.trim()]).then((failed) => {
          if (failed) setError(failed)
          router.refresh()
        })
    })

  const remove = (id: string) =>
    start(async () => {
      const result = await deleteClue(id)
      setError(result.error)
      if (!result.error) router.refresh()
    })

  return (
    <>
      <Section title={c.cluesTitle(data.province)} description={c.cluesHelp}>
        <ol className="grid divide-y divide-border/60">
          {data.clues.map((clue) => {
            const noted = d.kidRecallsClue(clue.text)
            return (
              <li key={clue.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 first:pt-0">
                {editingId === clue.id ? (
                  <form
                    className="grid min-w-0 flex-1 basis-full gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
                    onSubmit={(e) => {
                      e.preventDefault()
                      saveEdit(clue.id, clue)
                    }}
                  >
                    <Input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      aria-label={c.edit}
                      maxLength={200}
                      autoFocus
                      className="min-w-0"
                    />
                    <Input
                      value={draftAsk}
                      onChange={(e) => setDraftAsk(e.target.value)}
                      aria-label={c.clueAsk}
                      placeholder={c.clueAskPlaceholder}
                      maxLength={200}
                      className="min-w-0 sm:order-last sm:col-span-3"
                    />
                    <Button type="submit" size="sm" disabled={pending || draft.trim().length < 8}>
                      {pending ? c.saving : c.save}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={pending}
                      onClick={() => setEditingId(null)}
                    >
                      {c.cancel}
                    </Button>
                  </form>
                ) : (
                  <div className="grid min-w-0 flex-1 basis-72 gap-1">
                    <p className="text-pretty">{clue.text}</p>
                    <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                      <span className="text-xs font-semibold text-primary">{c.clueAsk}</span>
                      {clue.ask ? (
                        <span className="text-pretty">{clue.ask}</span>
                      ) : (
                        <span className="italic">{c.clueAskNone}</span>
                      )}
                      {clue.ask && <LineVoices takes={takes('kid', clue.ask)} {...voices} />}
                    </p>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-1.5">
                  <LineVoices takes={takes('animal', clue.text)} {...voices} />
                  <span className="ml-2 text-xs text-muted-foreground" title={noted}>
                    {c.kidRecalls}
                  </span>
                  <LineVoices takes={takes('kid', noted)} {...voices} />
                </div>
                {editingId !== clue.id && (
                  <RowMenu
                    onEdit={() => {
                      setDraft(clue.text)
                      setDraftAsk(clue.ask ?? '')
                      setEditingId(clue.id)
                    }}
                    onRemove={only ? undefined : () => remove(clue.id)}
                    pending={pending}
                  />
                )}
              </li>
            )
          })}
        </ol>
        {only && <p className="text-xs text-muted-foreground">{c.lastClue}</p>}
        <form
          className="flex gap-2 border-t border-border/60 pt-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (canAdd) add()
          }}
        >
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={copy.clueForm.placeholder}
            aria-label={c.newClue}
            maxLength={200}
            className="min-w-0 flex-1"
          />
          <Button type="submit" disabled={!canAdd}>
            <PlusIcon weight="bold" data-icon="inline-start" />
            {pending ? c.saving : c.addClue}
          </Button>
        </form>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </Section>

      <Section title={c.hints} description={c.hintsHelp}>
        <ul className="grid divide-y divide-border/60">
          {data.hints.map((hint) => (
            <li key={hint} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0">
              <p className="min-w-0 flex-1 basis-72 text-pretty">{hint}</p>
              <LineVoices takes={takes('animal', hint)} {...voices} />
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}

/** Which songs play when you arrive here. */
function Music({
  code,
  province,
  tracks,
}: {
  code: CharacterPage['code']
  province: string
  tracks: MusicTrackInfo[]
}) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [playing, setPlaying] = useState<string | null>(null)
  const audio = useRef<HTMLAudioElement | null>(null)

  const toggle = (track: MusicTrackInfo, on: boolean) =>
    start(async () => {
      const provinces = on ? [...new Set([...track.provinces, code])] : track.provinces.filter((p) => p !== code)
      const result = await updateMusicTrack(track.id, { provinces })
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

  if (tracks.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <MusicNotesIcon weight="fill" />
          </EmptyMedia>
          <EmptyTitle>{c.noTracks}</EmptyTitle>
          <EmptyDescription>{c.noTracksHelp}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="sm" nativeButton={false} render={<Link href="/admin/musica" />}>
            {c.toLibrary}
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <Section title={c.musicTitle(province)} description={c.musicHelp}>
      <ul className="grid divide-y divide-border/70">
        {tracks.map((track) => {
          const on = track.provinces.includes(code)
          return (
            <li key={track.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <Button variant="ghost" size="icon-sm" aria-label={c.play} onClick={() => play(track)}>
                {playing === track.id ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}
              </Button>
              <span className="min-w-0 flex-1 truncate font-medium">{track.title}</span>
              {track.general && (
                <Badge variant="outline" size="sm">
                  {c.general}
                </Badge>
              )}
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                {c.playsHere}
                <Switch checked={on} disabled={pending} onCheckedChange={(checked) => toggle(track, checked)} />
              </label>
            </li>
          )
        })}
      </ul>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button
        variant="link"
        size="sm"
        className="justify-self-start px-0"
        nativeButton={false}
        render={<Link href="/admin/musica" />}
      >
        {c.toLibrary}
      </Button>
    </Section>
  )
}
