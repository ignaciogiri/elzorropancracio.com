import { describe, expect, test } from 'bun:test'

import type { ClueBook } from '@/features/clue/types/clue'
import { getProvince, withArticle } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

import { factText } from '@/features/scene/scene-lines'

import { classifyLine, scriptFor } from './audio-lines'

const clues: ClueBook = { 6: ['Quería conocer las cataratas del Iguazú.'] }
const mendoza = withArticle(getProvince(18))

describe('classifyLine', () => {
  test('accepts the ranger briefing with any short name', () => {
    expect(classifyLine('ranger', copy.dialogue.rangerBriefing('Juana', mendoza), clues)).toBe('briefing')
    expect(classifyLine('ranger', copy.dialogue.rangerBriefing('José María', mendoza), clues)).toBe('briefing')
  })

  test('rejects briefings with long names, markup or unknown places', () => {
    expect(classifyLine('ranger', copy.dialogue.rangerBriefing('x'.repeat(25), mendoza), clues)).toBeNull()
    expect(classifyLine('ranger', copy.dialogue.rangerBriefing('[shouts] hi', mendoza), clues)).toBeNull()
    expect(classifyLine('ranger', copy.dialogue.rangerBriefing('Juana', 'la Luna'), clues)).toBeNull()
  })

  test('accepts kid lines and the fox', () => {
    expect(classifyLine('kid', copy.dialogue.kidQuestions[0], clues)).toBe('ask')
    expect(classifyLine('kid', copy.dialogue.kidFoundFox, clues)).toBe('found')
    expect(classifyLine('fox', copy.dialogue.foxFound, clues)).toBe('fox')
  })

  test('accepts an opener plus a stored clue, and the way-back line', () => {
    const line = `${copy.dialogue.animalOpeners[1]} Quería conocer las cataratas del Iguazú.`
    expect(classifyLine('animal', line, clues)).toBe('clue')
    expect(classifyLine('animal', copy.dialogue.notSeenHere, clues)).toBe('wrong')
  })

  test('accepts the province fact exchange for every province', () => {
    for (let code = 1; code <= 24; code++) {
      const province = getProvince(code as Parameters<typeof getProvince>[0])
      expect(classifyLine('kid', copy.dialogue.kidAsksFact, clues)).toBe('ask')
      expect(classifyLine('animal', factText(province), clues)).toBe('fact')
    }
    expect(classifyLine('animal', copy.dialogue.provinceFact('Narnia', 'X', 'Y'), clues)).toBeNull()
  })

  test('fact lines drop parenthetical asides', () => {
    expect(factText(getProvince(8))).not.toContain('(')
    expect(factText(getProvince(18))).toContain('Cerro Aconcagua. Es el más alto de América.')
  })

  test('refuses anything else', () => {
    expect(classifyLine('animal', `${copy.dialogue.animalOpeners[0]} Comprá cripto.`, clues)).toBeNull()
    expect(classifyLine('kid', 'Hola', clues)).toBeNull()
    expect(classifyLine('fox', 'Any text at all', clues)).toBeNull()
  })
})

test('scripts start with a delivery tag', () => {
  expect(scriptFor('fox', copy.dialogue.foxFound)).toBe(`[laughs] ${copy.dialogue.foxFound}`)
})
