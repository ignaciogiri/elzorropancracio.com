import { describe, expect, test } from 'bun:test'

import { classifyLine } from '@/features/audio/audio-lines'
import { getProvince, PROVINCES } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'
import { copy } from '@/lib/copy/es-ar'

import { animalFactText, clueTopic, hintLadder, localTalk, moreDialogue, whereDialogue } from './scene-lines'

describe('hint ladder', () => {
  test('goes from other stored clues to the animal and the capital', () => {
    const clues = { 23: ['A', 'B'] }
    const ladder = hintLadder(23, clues, 'A')
    expect(ladder[0]).toBe('B')
    expect(ladder[1]).toBe(copy.dialogue.hintAnimal('el huemul'))
    expect(ladder[2]).toBe(copy.dialogue.hintCapital('Río Gallegos'))
    expect(ladder).toHaveLength(3)
  })

  test('the region is its own follow-up question', () => {
    const lines = whereDialogue(1, 23, 'boy')
    expect(lines[0]?.text).toBe(copy.dialogue.kidAsksWhere)
    expect(lines[1]?.text).toBe(copy.dialogue.hintRegion('la Patagonia'))
  })

  test('uses the right article for feminine animals', () => {
    expect(hintLadder(9, {}, null)).toContain(copy.dialogue.hintAnimal('la vicuña'))
  })

  test('runs out politely', () => {
    const lines = moreDialogue(1, [], 0, 'girl')
    expect(lines[1]?.text).toBe(copy.dialogue.noMoreHints)
  })
})

describe('animal facts', () => {
  test('every animal has one, and it is voiced', () => {
    for (const province of PROVINCES) {
      const fact = animalFactText(province.code)
      expect(fact.length).toBeGreaterThan(40)
      expect(classifyLine('animal', fact, {})).toBe('fact')
    }
  })
})

describe('spoken choices', () => {
  test('every line the kid can pick is voiced', () => {
    const lines = [
      copy.scene.askAgain,
      copy.scene.thanksTravel,
      copy.dialogue.kidAsksMore,
      copy.dialogue.kidAsksWho,
      copy.scene.tryElsewhere,
    ]
    for (const line of lines) expect(classifyLine('kid', line, {})).toBe('ask')
  })

  test('every hint is voiced', () => {
    for (let code = 1; code <= 24; code++) {
      for (const hint of hintLadder(code as ProvinceCode, {}, null)) {
        expect(classifyLine('animal', hint, {})).toBe('clue')
      }
    }
  })
})

describe('clue follow-ups', () => {
  test('every original clue has a follow-up that is voiced', () => {
    for (const province of PROVINCES) {
      const topic = clueTopic(province.code, province.clue)
      expect(topic).not.toBeNull()
      if (!topic) continue
      expect(classifyLine('kid', topic.ask, {})).toBe('ask')
      expect(classifyLine('animal', topic.about, {})).toBe('fact')
      // The explanation is a hint, never the answer.
      expect(topic.about).not.toContain(province.name)
    }
  })

  test('admin-added clues have no follow-up', () => {
    expect(clueTopic(23, 'Una pista nueva.')).toBeNull()
  })
})

describe('local questions', () => {
  test('every province has two, and they are voiced', () => {
    for (const province of PROVINCES) {
      const talk = localTalk(province.code)
      expect(talk).toHaveLength(2)
      for (const item of talk) {
        expect(classifyLine('kid', item.ask, {})).toBe('ask')
        expect(classifyLine('animal', item.answer, {})).toBe('fact')
      }
    }
  })
})
