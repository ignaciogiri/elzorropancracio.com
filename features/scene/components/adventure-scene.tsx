'use client'

import { BookOpenTextIcon, MapTrifoldIcon } from '@phosphor-icons/react'
import { cn } from 'cn'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { Confetti } from '@/components/effects/confetti'
import { callUrl } from '@/features/audio/animal-calls'
import { audio } from '@/features/audio/audio-engine'
import { clueAsk } from '@/features/clue/clue-asks'
import { stopDialogue } from '@/features/game/game-dialogue'
import { lastRightProvince, nextOnRoute } from '@/features/game/game-logic'
import { useGame } from '@/features/game/game-store'
import { useMap } from '@/features/map/map-store'
import { ProvinceSheet } from '@/features/province/components/province-sheet'
import { animalPhoto, getProvince, provincePhoto } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'
import { gsap, useGSAP } from '@/lib/gsap'

import { CARD_ON_DECK, STAND_ON_DECK, useDeckTop } from '../hooks/use-deck-top'
import { useIris } from '../hooks/use-iris'
import { useLineReveal } from '../hooks/use-line-reveal'
import { useSceneDialogue } from '../hooks/use-scene-dialogue'
import {
  clueTopic,
  localDialogue,
  localTalk,
  hintLadder,
  kidSays,
  moreDialogue,
  topicChain,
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
import { DialogueDeck } from './dialogue-deck'
import { speakerName } from '@/features/game/components/speaker-portrait'

/** Stops whose opening exchange was already heard (e.g. before opening the map). */
const heardStops = new Set<string>()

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
  type Topic = 'arrive' | 'stop' | 'repeat' | 'local' | 'who' | 'more' | 'topic' | 'where' | 'say'
  // You arrive and choose what to say; the first thing on the list is asking
  // about Pancracio. Coming back to a stop you already asked at (from the map)
  // picks up where you left off, and the ending plays by itself.
  const resumed = heardStops.has(stopKey)
  const [topic, setTopic] = useState<Topic>(phase === 'won' || resumed ? 'stop' : 'arrive')
  const [round, setRound] = useState(0)
  const [hintIndex, setHintIndex] = useState(0)
  const [saying, setSaying] = useState('')
  // Questions already asked at this stop drop off the list.
  const [asked, setAsked] = useState<ReadonlySet<string>>(() => new Set(resumed ? ['fox'] : []))
  const [localIndex, setLocalIndex] = useState(0)
  // How far into the clue's topic the conversation went.
  const [topicIndex, setTopicIndex] = useState(0)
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
      case 'topic': {
        const item = topicAbout ? topicChain(topicAbout)[topicIndex] : undefined
        return item ? topicDialogue(location, item, avatar) : []
      }
      case 'where':
        return upcoming ? whereDialogue(location, upcoming, avatar, clueAsk(state.currentClue)) : []
      case 'say':
        return [kidSays(saying, avatar)]
      case 'arrive':
        return []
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
  // The subtitle types along with the voice: it waits for the line to be
  // heard, then keeps pace with it.
  const lineText = dialogue.line?.text ?? ''
  const { revealed, setRevealed, charsPerSecond, waiting } = useLineReveal(lineText, dialogue.timing, `${dialogue.index}:${dialogue.take}`)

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

  // The animal greets you with its call as the scene opens (not at the end,
  // when Pancracio takes the stage).
  useEffect(() => {
    if (!covered || !location || phase === 'won') return
    const url = callUrl(location)
    if (url) void audio.playCall(url)
  }, [covered, location, phase])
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

  // Phones: the characters stand on top of whatever the dialogue shows.
  const sceneRoot = useRef<HTMLDivElement>(null)
  const deckSlot = useRef<HTMLDivElement>(null)
  useDeckTop(sceneRoot, deckSlot, `${location}-${covered}`)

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
  const askedFox = asked.has('fox')
  // The next unasked question about the clue's topic (none once it's all told).
  const chain = topicAbout ? topicChain(topicAbout) : []
  const nextTopic = chain.findIndex((_, i) => !asked.has(`topic-${i}`))
  const topicNext: SceneChoice[] =
    nextTopic >= 0 && chain[nextTopic]
      ? [
          {
            id: `topic-${nextTopic}`,
            label: chain[nextTopic].ask,
            onSelect: () => {
              setTopicIndex(nextTopic)
              ask('topic', `topic-${nextTopic}`)
            },
          },
        ]
      : []
  const localChoices: SceneChoice[] = localTalk(location)
    .map((item, i) => ({ item, i }))
    .filter(({ i }) => !asked.has(`local-${i}`))
    .map(({ item, i }) => ({
      id: `local-${i}`,
      label: item.ask,
      onSelect: () => {
        setLocalIndex(i)
        ask('local', `local-${i}`)
      },
    }))
  const whoChoice: SceneChoice[] = !asked.has('who')
    ? [{ id: 'who', label: copy.dialogue.kidAsksWho, onSelect: () => ask('who') }]
    : []
  const leaveChoice = (label: string): SceneChoice => ({
    id: 'travel',
    label,
    onSelect: () => sayThen(label, () => leave(() => state.openPicker())),
  })

  const choices: SceneChoice[] = won
    ? []
    : !askedFox
      ? [
          // The reason you came: ask about Pancracio.
          // Said word for word: it's the line the opening exchange starts with.
          { id: 'fox', label: stopDialogue(state)[0]?.text ?? copy.scene.askAgain, onSelect: () => ask('stop', 'fox') },
          ...localChoices,
          ...whoChoice,
        ]
      : back
        ? [
            { id: 'again', label: copy.scene.askAgain, onSelect: () => ask('repeat') },
            // Even a wrong stop teaches something about where you are.
            ...localChoices,
            ...whoChoice,
            leaveChoice(copy.scene.tryElsewhere),
          ]
        : [
            // Follow-ups to the clue come first, one at a time, each going a
            // little deeper into what Pancracio was after.
            ...topicNext,
            ...(!asked.has('where')
              ? [{ id: 'where', label: clueAsk(state.currentClue), onSelect: () => ask('where') }]
              : []),
            // Clues added in the admin have no written follow-ups: there the
            // animal's general hints stand in.
            ...(!topicAbout && hintsLeft
              ? [{ id: 'more', label: copy.dialogue.kidAsksMore, onSelect: () => ask('more') }]
              : []),
            { id: 'again', label: copy.scene.askAgain, onSelect: () => ask('repeat') },
            // Questions about the place you're in.
            ...localChoices,
            ...whoChoice,
            leaveChoice(copy.scene.thanksTravel),
          ]

  // Keep the list short: asking about Pancracio and leaving always stay; the
  // chat about the place gives way first.
  const MAX_CHOICES = 5
  let visibleChoices = choices.filter((c, i, all) => all.findIndex((x) => x.id === c.id) === i)
  if (visibleChoices.length > MAX_CHOICES) visibleChoices = visibleChoices.filter((c) => c.id !== 'who')
  let spare = MAX_CHOICES - visibleChoices.filter((c) => !c.id.startsWith('local-')).length
  visibleChoices = visibleChoices.filter((c) => !c.id.startsWith('local-') || spare-- > 0)

  // The answer you're responding to (the kid's own goodbye lines don't count).
  const lastLine = topic === 'say' ? null : (lines.at(-1) ?? null)

  const talking = !dialogue.done && dialogue.line

  return (
    <div
      ref={sceneRoot}
      className="fixed inset-0 z-20 cursor-pointer select-none [--headroom:9.5rem]"
      onClick={next}
      role="presentation"
    >
      <div className={cn('absolute inset-0', !covered && 'invisible')}>
      <SceneBackdrop photo={provincePhoto(location)} />

      {/* Cinematic vignettes: legibility without boxes. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-linear-to-b from-black/65 via-black/25 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[62vh] bg-linear-to-t from-black/70 via-black/25 to-transparent" />

      {/* Title, set straight onto the painting. */}
      <header ref={plate} className="pointer-events-none absolute top-16 left-5 grid max-w-[calc(100vw-2.5rem)] gap-1.5 sm:top-8 sm:left-10 sm:max-w-[60vw] sm:gap-2">
        {/* The name opens the province's atlas page. */}
        <h1 className="type-place text-[clamp(34px,6vw,88px)] text-white [text-shadow:0_2px_30px_rgb(0_0_0/0.45)]">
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
        <nav className="pointer-events-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium sm:text-[15px] text-white/85 [text-shadow:0_1px_10px_rgb(0_0_0/0.7)]">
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

      {/* The kid, lower left. On phones the characters stand on the dialogue. */}
      <SceneCharacter
        who={player.avatar}
        speaker="kid"
        className={cn('absolute left-[4vw] aspect-[1/2] sm:left-[6vw] md:bottom-[1vh] md:h-[min(82vh,860px)]', STAND_ON_DECK)}
      />

      {/* The animal (or Pancracio, at the end), right. */}
      {won ? (
        <SceneCharacter
          who="fox"
          speaker="fox"
          hop
          className={cn('absolute right-[6vw] aspect-[1/2] sm:right-[12vw] md:bottom-[1vh] md:h-[min(84vh,880px)]', STAND_ON_DECK)}
        />
      ) : (
        <div className={cn('absolute right-[4vw] sm:right-[7vw] md:bottom-[24vh] md:w-[min(36vw,480px,52vh)]', CARD_ON_DECK)}>
          <AnimalPortrait photo={animalPhoto(location)} name={province.animal} />
        </div>
      )}

      {/* The end card replaces the choices when Pancracio is found. */}
      {won && dialogue.done && (
        <div className="absolute inset-x-0 top-24 bottom-[24vh] flex items-center justify-center">
          <EndCard onLeave={leave} />
        </div>
      )}
      {won && <Confetti />}

      <div ref={deckSlot} className="contents">
      <DialogueDeck
        label={copy.scene.choicesLabel}
        live={Boolean(talking)}
        revealed={revealed}
        waiting={waiting}
        charsPerSecond={charsPerSecond}
        take={dialogue.take}
        line={(() => {
          const shown = talking ? dialogue.line : lastLine
          return shown ? { ...shown, name: speakerName(shown, player?.name ?? '') } : null
        })()}
      >
        {!talking && visibleChoices.length > 0 && (
          <div onClick={(event) => event.stopPropagation()}>
            <SceneChoices choices={visibleChoices} voiceLines={visibleChoices.map((c) => kidSays(c.label, player.avatar))} />
          </div>
        )}
      </DialogueDeck>
      </div>

      </div>
      <div ref={iris.ref} className={cn('scene-iris', 'z-10')} />
      {sheetOpen && <ProvinceSheet code={location} onClose={closeSheet} />}
    </div>
  )
}
