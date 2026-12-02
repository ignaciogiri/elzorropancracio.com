'use client'

import { useLenis } from 'lenis/react'
import dynamic from 'next/dynamic'
import { use, useCallback, useEffect, useRef, useState } from 'react'

import { audio, type MusicMood } from '@/features/audio/audio-engine'
import { rehydrate as rehydrateAudioSettings } from '@/features/audio/hooks/use-audio-settings'
import { type DialogueBook, setDialogueBook } from '@/features/dialogue/dialogue-book'
import type { MusicTrackInfo } from '@/features/music/music-library'
import { setClueAsks } from '@/features/clue/clue-asks'
import type { ClueAsks, ClueBook } from '@/features/clue/types/clue'
import { AdventureScene } from '@/features/scene/components/adventure-scene'

import type { Phase } from '../game-logic'
import { BriefingScene } from '@/features/scene/components/briefing-scene'
import { IrisReveal } from '@/features/scene/components/iris-reveal'

import { useGame } from '../game-store'
import { FlightBanner } from './flight-banner'
import { GameHud } from './game-hud'
import { PickerPanel } from './picker-panel'

// WebGL only exists in the browser; the landing renders without it.
const World = dynamic(() => import('@/features/map/components/world').then((m) => m.World), { ssr: false })

function moodFor(phase: Phase, pickerOpen: boolean): MusicMood {
  switch (phase) {
    case 'idle':
      return 'title'
    case 'briefing':
      return 'map'
    case 'flying':
      return 'flight'
    case 'won':
      return 'win'
    case 'clue':
    case 'wrong':
      return pickerOpen ? 'map' : 'province'
  }
}

/** Owns the persistent 3D world and the in-game UI layered over it. */
export function GameRoot({
  clues,
  clueAsks,
  dialogue,
  music,
}: {
  clues: Promise<ClueBook>
  clueAsks: Promise<ClueAsks>
  dialogue: Promise<DialogueBook>
  music: Promise<MusicTrackInfo[]>
}) {
  const clueBook = use(clues)
  // What the animals say, as edited in the admin. Set before the scenes render.
  setDialogueBook(use(dialogue))
  setClueAsks(use(clueAsks))
  const musicLibrary = use(music)
  const location = useGame((s) => s.location)
  const phase = useGame((s) => s.phase)
  const pickerOpen = useGame((s) => s.pickerOpen)
  const trailLength = useGame((s) => s.trail.length)
  const setClueBook = useGame((s) => s.setClueBook)
  const lenis = useLenis()
  const previousPhase = useRef<Phase>(phase)
  const playing = phase !== 'idle'

  // When a scene closes (to the picker or a flight), iris the map open.
  const sceneVisible = (phase === 'clue' || phase === 'wrong' || phase === 'won') && !pickerOpen
  const wasSceneVisible = useRef(sceneVisible)
  const [reveal, setReveal] = useState(0)
  useEffect(() => {
    if (wasSceneVisible.current && !sceneVisible && playing) setReveal((n) => n + 1)
    wasSceneVisible.current = sceneVisible
  }, [sceneVisible, playing])
  const endReveal = useCallback(() => setReveal(0), [])

  useEffect(() => setClueBook(clueBook), [clueBook, setClueBook])

  useEffect(() => {
    void useGame.persist.rehydrate()
    rehydrateAudioSettings()
  }, [])

  // While playing, the page is one fixed screen: no scrolling the landing.
  useEffect(() => {
    document.documentElement.toggleAttribute('data-playing', playing)
    if (playing) {
      lenis?.scrollTo(0, { immediate: true })
      if (lenis && 'lock' in lenis) lenis.lock()
    } else {
      if (lenis && 'unlock' in lenis) lenis.unlock()
    }
  }, [playing, lenis])

  useEffect(() => {
    audio.setMusicMood(moodFor(phase, pickerOpen))
    // In a province's scene, its own songs; everywhere else, the general ones.
    const inScene = (phase === 'clue' || phase === 'wrong' || phase === 'won') && !pickerOpen && location !== null
    audio.setMusicPlace(inScene ? location : 'general')
  }, [phase, pickerOpen, location])

  // The songs from Admin → Música.
  useEffect(() => audio.setMusicLibrary(musicLibrary), [musicLibrary])

  useEffect(() => {
    const before = previousPhase.current
    previousPhase.current = phase
    if (before !== 'flying') return
    if (phase === 'clue') audio.playSfx('correct')
    if (phase === 'wrong') audio.playSfx('wrong')
  }, [phase])

  return (
    <>
      <div className="fixed inset-0 z-0">
        <World />
      </div>

      {playing && <GameHud />}
      {reveal > 0 && <IrisReveal key={reveal} onDone={endReveal} />}
      {phase === 'briefing' && <BriefingScene />}
      {phase === 'flying' && <FlightBanner />}
      {(phase === 'clue' || phase === 'wrong') && pickerOpen && <PickerPanel />}
      {(phase === 'clue' || phase === 'wrong' || phase === 'won') && !pickerOpen && (
        <AdventureScene key={`${trailLength}-${phase}`} />
      )}
    </>
  )
}
