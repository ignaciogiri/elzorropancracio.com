'use client'

import { useEffect, useState } from 'react'

import { difficultyOf, elapsedMs } from '@/features/game/game-logic'
import { useGame } from '@/features/game/game-store'

import { type SubmitScoreResult, submitScore } from '../score-actions'

export type ScoreStatus = { status: 'idle' | 'saving' | 'failed' } | SubmitScoreResult

/**
 * Sends the game to the public board the moment Pancracio is found, once per
 * game (a remount or Strict Mode's double effect reuses the same request).
 */
const requests = new Map<number, Promise<SubmitScoreResult>>()

export function useSubmitScore(): ScoreStatus {
  const won = useGame((s) => s.phase === 'won')
  const startedAt = useGame((s) => s.startedAt)
  const [status, setStatus] = useState<ScoreStatus>({ status: 'idle' })

  useEffect(() => {
    if (!won || startedAt === null) return
    let request = requests.get(startedAt)
    if (!request) {
      const game = useGame.getState()
      if (!game.player) return
      request = submitScore({
        name: game.player.name,
        avatar: game.player.avatar,
        difficulty: difficultyOf(game),
        errors: game.errors,
        ms: elapsedMs(game),
        route: game.route,
        trail: game.trail,
      })
      requests.set(startedAt, request)
    }
    let live = true
    setStatus({ status: 'saving' })
    request.then(
      (result) => live && setStatus(result),
      () => live && setStatus({ status: 'failed' })
    )
    return () => {
      live = false
    }
  }, [won, startedAt])

  return status
}
