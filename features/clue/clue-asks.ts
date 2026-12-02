import { copy } from '@/lib/copy/es-ar'

import type { ClueAsks } from './types/clue'

/**
 * The kid's echo of the clue just heard ("¿El cablecarril de Chilecito? ¿Y
 * eso dónde queda?"), as edited in the admin (Pistas). Set by the game root
 * before the scenes render; a clue without one gets the general question.
 */
let asks: ClueAsks = {}

export function setClueAsks(next: ClueAsks): void {
  asks = next
}

export function clueAsk(clue: string | null): string {
  return (clue && asks[clue]) || copy.dialogue.kidAsksWhere
}
