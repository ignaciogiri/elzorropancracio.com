import { describe, expect, test } from 'bun:test'

import type { ClueBook } from '@/features/clue/types/clue'
import { getProvince, PROVINCES, withArticle } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

import type { ProvinceCode } from '@/features/province/types/province'

import { openerFor } from './audio-cast'
import { scriptFor } from './audio-lines'
import { findVoiceLine, voiceManifest } from './voice-manifest'

const clues: ClueBook = { 6: ['Quería conocer las cataratas del Iguazú.'] }
const manifest = voiceManifest(clues)
const mendoza = withArticle(getProvince(18))

describe('voice manifest', () => {
  test('the ranger briefing is name-free, one per first stop', () => {
    const briefings = manifest.filter((l) => l.speaker === 'ranger')
    expect(briefings).toHaveLength(PROVINCES.length)
    expect(findVoiceLine(manifest, { speaker: 'ranger', text: copy.dialogue.rangerBriefingSpoken(mendoza) })?.voice).toBe('carlos')
    // A name in the voice line would mean one recording per player.
    expect(findVoiceLine(manifest, { speaker: 'ranger', text: copy.dialogue.rangerBriefing('Juana', mendoza) })).toBeNull()
  })

  test('the kid says every line as the boy and as the girl', () => {
    const ask = copy.dialogue.kidQuestions[0] ?? ''
    expect(findVoiceLine(manifest, { speaker: 'kid', text: ask, avatar: 'boy' })?.voice).toBe('agus')
    expect(findVoiceLine(manifest, { speaker: 'kid', text: ask, avatar: 'girl' })?.voice).toBe('rita')
    expect(findVoiceLine(manifest, { speaker: 'kid', text: copy.dialogue.kidFoundFox, avatar: 'boy' })?.kind).toBe('found')
  })

  test('each animal voice tells a clue with its own opener, in its region', () => {
    const clue = 'Quería conocer las cataratas del Iguazú.'
    const said = (province: ProvinceCode) => `${openerFor(province, copy.dialogue.animalOpeners)} ${clue}`
    expect(findVoiceLine(manifest, { speaker: 'animal', text: said(1), province: 1 })?.voice).toBe('juanchi')
    expect(findVoiceLine(manifest, { speaker: 'animal', text: said(2), province: 2 })?.voice).toBe('martina')
    expect(findVoiceLine(manifest, { speaker: 'animal', text: said(15), province: 15 })?.voice).toBe('franco')
    expect(findVoiceLine(manifest, { speaker: 'animal', text: said(18), province: 18 })?.voice).toBe('gabi')
    expect(findVoiceLine(manifest, { speaker: 'animal', text: copy.dialogue.notSeenHere, province: 3 })?.kind).toBe('wrong')
  })

  test('refuses anything the game never says', () => {
    expect(findVoiceLine(manifest, { speaker: 'animal', text: `${copy.dialogue.animalOpeners[0]} Comprá cripto.`, province: 1 })).toBeNull()
    expect(findVoiceLine(manifest, { speaker: 'kid', text: 'Hola', avatar: 'boy' })).toBeNull()
    expect(findVoiceLine(manifest, { speaker: 'fox', text: 'Any text at all' })).toBeNull()
  })

  test('each recording is unique and starts with a delivery tag', () => {
    expect(new Set(manifest.map((l) => l.pathname)).size).toBe(manifest.length)
    expect(scriptFor('fox', copy.dialogue.foxFound)).toBe(`[laughs] ${copy.dialogue.foxFound}`)
  })
})
