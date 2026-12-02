import { expect, test } from 'bun:test'

import { nextMouth } from './character-art'

test('mouth opens with the level and holds near thresholds', () => {
  expect(nextMouth('closed', 0.05)).toBe('closed')
  expect(nextMouth('closed', 0.2)).toBe('mid')
  expect(nextMouth('closed', 0.5)).toBe('open')
  // Hysteresis: a mid mouth stays mid just under the opening threshold.
  expect(nextMouth('mid', 0.12)).toBe('mid')
  expect(nextMouth('mid', 0.08)).toBe('closed')
  expect(nextMouth('open', 0.33)).toBe('open')
  expect(nextMouth('open', 0.25)).toBe('mid')
})
