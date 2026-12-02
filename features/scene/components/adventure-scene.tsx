'use client'

import { BookOpenTextIcon, CaretDownIcon, MapTrifoldIcon } from '@phosphor-icons/react'
import { cn } from 'cn'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { Confetti } from '@/components/effects/confetti'
import { audio } from '@/features/audio/audio-engine'
import { stopDialogue } from '@/features/game/game-dialogue'
import { lastRightProvince, nextOnRoute } from '@/features/game/game-logic'
import { useGame } from '@/features/game/game-store'
import { useMap } from '@/features/map/map-store'
import { ProvinceSheet } from '@/features/province/components/province-sheet'
import { animalPhoto, getProvince, provincePhoto } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'
import { gsap, useGSAP } from '@/lib/gsap'

import { useIris } from '../hooks/use-iris'
import { useSceneDialogue } from '../hooks/use-scene-dialogue'
import {
  clueTopic,
  localDialogue,
  localTalk,
  hintLadder,
  kidSays,
  moreDialogue,
  topicDialogue,
  whereDialogue,
  whoDialogue,
} from '../scene-lines'
import { AnimalPortrait } from './animal-portrait'
import { EndCard } from './end-card'
import { SceneBackdrop } from './scene-backdrop'
import { SceneCharacter } from './scene-character'
import { type SceneChoice, SceneChoices } from './scene-choices'
import './scene.css'
import { SPEECH_COLOR } from './speech-text'
import { Typewriter } from '@/features/game/components/typewriter'
import { speakerName } from '@/features/game/components/speaker-portrait'

/** Stops whose opening exchange was already heard (e.g. before opening the map). */
const heardStops = new Set<string>()

const CHARS_PER_SECOND = 34

/**
 * A province stop as a point-and-click adventure scene: painted backdrop, the
 * kid and the local animal talking (coloured speech over their heads), then
 * things to say, and the clues collected so far.
 */
export function AdventureScene() {
  const state = useGame()
  const { phase, location, player, trail } = state
  const setSceneCovering = useMap((m) => m.setSceneCovering)
  const stopKey = `${trail.length}-${phase}`

  // What the current exchange is about. Every choice is said out loud by the
  // kid, word for word, then answered (or followed by leaving).
  type Topic = 'stop' | 'repeat' | 'local' | 'who' | 'more' | 'topic' | 'where' | 'say'
  const [topic, setTopic] = useState<Topic>('stop')
  const [round, setRound] = useState(0)
  const [hintIndex, setHintIndex] = useState(0)
  const [saying, setSaying] = useState('')
  // Questions already asked at this stop drop off the list.
  const [asked, setAsked] = useState<ReadonlySet<string>>(new Set())
  const [localIndex, setLocalIndex] = useState(0)
  const afterSaying = useRef<(() => void) | null>(null)

  const upcoming = state.phase === 'clue' ? nextOnRoute(state) : null
  const hints = useMemo(
    () => (upcoming ? hintLadder(upcoming, state.clueBook, state.currentClue) : []),
    [upcoming, state.clueBook, state.currentClue]
  )
  const topicAbout = upcoming ? clueTopic(upcoming, state.currentClue) : null

  const lines = useMemo(() => {
    if (!location) return []
    const avatar = player?.avatar
    switch (topic) {
      case 'repeat':
        return [kidSays(copy.scene.askAgain, avatar), ...stopDialogue(state).slice(1)]
      case 'local':
        return localDialogue(location, localIndex, avatar)
      case 'who':
        return whoDialogue(location, avatar)
      case 'more':
        return moreDialogue(location, hints, hintIndex, avatar)
      case 'topic':
        return topicAbout ? topicDialogue(location, topicAbout, avatar) : []
      case 'where':
        return upcoming ? whereDialogue(location, upcoming, avatar) : []
      case 'say':
        return [kidSays(saying, avatar)]
      default:
        return stopDialogue(state)
    }
    // Deliberately keyed: the conversation only changes with the stop, the
    // topic or a new round, not with every store update.
  }, [topic, round, stopKey])
  const startDone = topic === 'stop' && round === 0 && heardStops.has(stopKey)
  const dialogue = useSceneDialogue(lines, `${stopKey}-${topic}-${round}`, startDone)

  useEffect(() => {
    if (dialogue.done && topic === 'stop') heardStops.add(stopKey)
  }, [dialogue.done, topic, stopKey])

  // A hint, once heard, goes into the notebook.
  useEffect(() => {
    if (!dialogue.done || topic !== 'more') return
    const hint = hints[hintIndex]
    if (hint) {
      state.noteHint(hint)
      setHintIndex((i) => i + 1)
    }
    // Only when this exchange ends.
  }, [dialogue.done])

  // After the kid says a goodbye line, act on it.
  useEffect(() => {
    if (!dialogue.done || topic !== 'say') return
    const action = afterSaying.current
    afterSaying.current = null
    action?.()
  }, [dialogue.done, topic])

  // Typewriter state: a click first completes the line, then moves on.
  const [revealed, setRevealed] = useState(false)
  const lineText = dialogue.line?.text ?? ''
  useEffect(() => {
    setRevealed(false)
    if (!lineText) return
    const id = setTimeout(() => setRevealed(true), (lineText.length / CHARS_PER_SECOND) * 1000 + 100)
    return () => clearTimeout(id)
  }, [lineText, dialogue.index])

  const next = useCallback(() => {
    if (dialogue.done) return
    if (!revealed) setRevealed(true)
    else dialogue.advance()
  }, [dialogue, revealed])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== ' ' && event.key !== 'Enter') return
      if (event.target instanceof HTMLButtonElement) return
      event.preventDefault()
      next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next])

  // Iris in on arrival; iris out before leaving. The world may pause while
  // the scene covers it.
  // The scene stays hidden while the iris closes over the map.
  const [covered, setCovered] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const closeSheet = useCallback(() => setSheetOpen(false), [])
  const iris = useIris(
    () => setSceneCovering(true),
    () => setSceneCovering(false),
    () => setCovered(true)
  )
  useEffect(() => () => setSceneCovering(false), [setSceneCovering])
  const leave = iris.closeThen

  // Location plate: slams in once the iris opens.
  const plate = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      gsap
        .matchMedia()
        .add('(prefers-reduced-motion: no-preference)', () => {
          gsap.from(plate.current, { y: -30, rotate: -4, scale: 0.85, opacity: 0, duration: 0.8, delay: 0.75, ease: 'back.out(2.2)' })
        })
    },
    { dependencies: [stopKey] }
  )

  if (!location || !player) return null
  const province = getProvince(location)
  const won = phase === 'won'
  const back = phase === 'wrong' ? lastRightProvince(state) : null

  const ask = (about: Topic, id: string = about) => {
    if (about !== 'more' && about !== 'repeat') setAsked((prev) => new Set(prev).add(id))
    setTopic(about)
    setRound((r) => r + 1)
  }
  const sayThen = (text: string, action: () => void) => {
    afterSaying.current = action
    setSaying(text)
    ask('say')
  }

  const hintsLeft = hintIndex <= hints.length
  const choices: SceneChoice[] = won
    ? []
    : back
      ? [
          { id: 'again', label: copy.scene.askAgain, onSelect: () => ask('repeat') },
          // Even a wrong stop teaches something about where you are.
          ...localTalk(location)
            .map((item, i) => ({ item, i }))
            .filter(({ i }) => !asked.has(`local-${i}`))
            .map(({ item, i }) => ({
              id: `local-${i}`,
              label: item.ask,
              onSelect: () => {
                setLocalIndex(i)
                ask('local', `local-${i}`)
              },
            })),
          ...(!asked.has('who') ? [{ id: 'who', label: copy.dialogue.kidAsksWho, onSelect: () => ask('who') }] : []),
          {
            id: 'elsewhere',
            label: copy.scene.tryElsewhere,
            onSelect: () => sayThen(copy.scene.tryElsewhere, () => leave(() => state.openPicker())),
          },
        ]
      : [
          // Follow-ups to what the animal just said come first.
          ...(topicAbout && !asked.has('topic')
            ? [{ id: 'topic', label: topicAbout.ask, onSelect: () => ask('topic') }]
            : []),
          ...(!asked.has('where')
            ? [{ id: 'where', label: copy.dialogue.kidAsksWhere, onSelect: () => ask('where') }]
            : []),
          // Questions about the place you're in.
          ...localTalk(location)
            .map((item, i) => ({ item, i }))
            .filter(({ i }) => !asked.has(`local-${i}`))
            .map(({ item, i }) => ({
              id: `local-${i}`,
              label: item.ask,
              onSelect: () => {
                setLocalIndex(i)
                ask('local', `local-${i}`)
              },
            })),
          ...(hintsLeft ? [{ id: 'more', label: copy.dialogue.kidAsksMore, onSelect: () => ask('more') }] : []),
          { id: 'again', label: copy.scene.askAgain, onSelect: () => ask('repeat') },
          ...(!asked.has('who') ? [{ id: 'who', label: copy.dialogue.kidAsksWho, onSelect: () => ask('who') }] : []),

          {
            id: 'travel',
            label: copy.scene.thanksTravel,
            onSelect: () => sayThen(copy.scene.thanksTravel, () => leave(() => state.openPicker())),
          },
        ]

  // Keep the list short: general questions wait while clue follow-ups remain.
  const MAX_CHOICES = 5
  const shown =
    choices.length <= MAX_CHOICES
      ? choices
      : choices.filter((c) => c.id !== 'again' && c.id !== 'who').slice(0, MAX_CHOICES - 1).concat(choices.filter((c) => c.id === 'travel'))
  const visibleChoices = shown.filter((c, i, all) => all.findIndex((x) => x.id === c.id) === i)

  // The answer you're responding to (the kid's own goodbye lines don't count).
  const lastLine = topic === 'say' ? null : (lines.at(-1) ?? null)

  const speaker = dialogue.line?.speaker
  const talking = !dialogue.done && dialogue.line
  const speakerLabel = dialogue.line ? speakerName(dialogue.line, player?.name ?? '') : ''

  return (
    <div
      className="fixed inset-0 z-20 cursor-pointer select-none [--band:clamp(132px,19vh,176px)]"
      onClick={next}
      role="presentation"
    >
      <div className={cn('absolute inset-0', !covered && 'invisible')}>
      <SceneBackdrop photo={provincePhoto(location)} />

      {/* Cinematic vignettes: legibility without boxes. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-linear-to-b from-black/65 via-black/25 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[58vh] bg-linear-to-t from-black/85 via-black/45 to-transparent" />

      {/* Title, set straight onto the painting. */}
      <header ref={plate} className="pointer-events-none absolute top-6 left-6 grid max-w-[60vw] gap-2 sm:top-8 sm:left-10">
        {/* The name opens the province's atlas page. */}
        <h1 className="type-place text-[clamp(44px,6vw,88px)] text-white [text-shadow:0_2px_30px_rgb(0_0_0/0.45)]">
          <button
            type="button"
            aria-label={copy.sheet.openLabel(province.name)}
            className="pointer-events-auto cursor-pointer text-left uppercase outline-none focus-visible:underline"
            onClick={(event) => {
              event.stopPropagation()
              audio.playSfx('click')
              setSheetOpen(true)
            }}
          >
            {province.name}
          </button>
        </h1>
        {/* Quiet text links where a caption would sit, not a row of buttons. */}
        <nav className="pointer-events-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] font-medium text-white/85 [text-shadow:0_1px_10px_rgb(0_0_0/0.7)]">
          <button
            type="button"
            className="group/link inline-flex cursor-pointer items-center gap-1.5 outline-none hover:text-white focus-visible:text-white"
            onClick={(event) => {
              event.stopPropagation()
              audio.playSfx('click')
              setSheetOpen(true)
            }}
          >
            <BookOpenTextIcon weight="bold" className="size-4" aria-hidden />
            <span className="underline-offset-4 group-hover/link:underline group-focus-visible/link:underline">{copy.sheet.open}</span>
          </button>
          {!won && (
            <>
              <span aria-hidden className="text-white/40">·</span>
              <button
                type="button"
                className="group/link inline-flex cursor-pointer items-center gap-1.5 outline-none hover:text-white focus-visible:text-white"
                onClick={(event) => {
                  event.stopPropagation()
                  audio.playSfx('click')
                  leave(() => state.openPicker())
                }}
              >
                <MapTrifoldIcon weight="bold" className="size-4" aria-hidden />
                <span className="underline-offset-4 group-hover/link:underline group-focus-visible/link:underline">{copy.scene.backToMap}</span>
              </button>
            </>
          )}
        </nav>
      </header>

      {/* The kid, lower left. */}
      <SceneCharacter
        who={player.avatar}
        speaker="kid"
        className="absolute bottom-[calc(var(--band)-0.5vh)] left-[4vw] aspect-[1/2] h-[min(54vh,580px)] sm:left-[8vw]"
      />

      {/* The animal (or Pancracio, at the end), right. */}
      {won ? (
        <SceneCharacter
          who="fox"
          speaker="fox"
          hop
          className="absolute right-[6vw] bottom-[calc(var(--band)-0.5vh)] aspect-[1/2] h-[min(56vh,600px)] sm:right-[12vw]"
        />
      ) : (
        <div className="absolute right-[4vw] bottom-[calc(var(--band)+7vh)] w-[min(40vw,500px)] sm:right-[7vw]">
          <AnimalPortrait photo={animalPhoto(location)} name={province.animal} />
        </div>
      )}

      {/* The end card replaces the choices when Pancracio is found. */}
      {won && dialogue.done && (
        <div className="absolute inset-x-0 top-24 bottom-[calc(var(--band)+2vh)] flex items-center justify-center">
          <EndCard onLeave={leave} />
        </div>
      )}
      {won && <Confetti />}

      {/* Dialogue as film subtitles, then what to say: plain type, no boxes. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center px-6 sm:bottom-10 md:justify-start md:pl-[23vw]">
        {/* Text column stays clear of the kid (left) and the animal portrait (right). */}
        <div className="w-full max-w-3xl md:max-w-[min(32rem,33vw)]">
          {talking && speaker ? (
            <figure aria-live="polite" className="grid gap-2">
              <blockquote className="type-dialogue text-[clamp(22px,2.3vw,32px)] text-white [text-shadow:0_2px_18px_rgb(0_0_0/0.6)]">
                <span aria-hidden className="text-white/40">«</span>
                <Typewriter key={dialogue.line?.text} text={dialogue.line?.text ?? ''} instant={revealed} charsPerSecond={34} />
                {/* The closing mark is always laid out (just invisible while typing), and the
                    caret takes no width, so the line never re-wraps when it finishes. */}
                <span aria-hidden className={cn('text-white/40', !revealed && 'opacity-0')}>»</span>
                <span className="relative inline-block w-0">
                  {revealed && (
                    <CaretDownIcon
                      weight="fill"
                      aria-label={copy.scene.clickToContinue}
                      className="absolute bottom-[0.15em] left-2 size-[0.6em] text-fox motion-safe:animate-bounce"
                    />
                  )}
                </span>
              </blockquote>
              <figcaption className="type-meta flex items-center gap-3" style={{ color: SPEECH_COLOR[speaker] }}>
                — {speakerLabel}
              </figcaption>
            </figure>
          ) : (
            <div className="grid gap-5">
              {/* The last thing said stays up while you choose what to answer. */}
              {lastLine && (
                <figure className="grid gap-2">
                  <blockquote className="type-dialogue text-[clamp(22px,2.3vw,32px)] text-white [text-shadow:0_2px_18px_rgb(0_0_0/0.6)]">
                    <span aria-hidden className="text-white/40">«</span>
                    {lastLine.text}
                    <span aria-hidden className="text-white/40">»</span>
                  </blockquote>
                  <figcaption className="type-meta" style={{ color: SPEECH_COLOR[lastLine.speaker] }}>
                    — {speakerName(lastLine, player?.name ?? '')}
                  </figcaption>
                </figure>
              )}
              {visibleChoices.length > 0 && (
                <div className="pointer-events-auto" onClick={(event) => event.stopPropagation()}>
                  <SceneChoices choices={visibleChoices} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      </div>
      <div ref={iris.ref} className={cn('scene-iris', 'z-10')} />
      {sheetOpen && <ProvinceSheet code={location} onClose={closeSheet} />}
    </div>
  )
}
