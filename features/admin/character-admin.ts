import 'server-only'

import { callPathname } from '@/features/audio/animal-calls'
import { type VoiceName, voiceFor } from '@/features/audio/audio-cast'
import { callRows, type CallRow, type VoiceRow, voiceAccount, voiceRows } from '@/features/audio/voice-admin'
import { getClues } from '@/features/clue/clue-queries'
import type { DialogueRow } from '@/features/dialogue/dialogue-book'
import { getDialogueRows } from '@/features/dialogue/dialogue-queries'
import { getMusicLibrary } from '@/features/music/music-queries'
import type { MusicTrackInfo } from '@/features/music/music-library'
import { animalPhoto, animalWithArticle, getProvince, PROVINCES, withArticle } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'
import { copy } from '@/lib/copy/es-ar'

/** Every line that belongs to one province's animal: its talk, its clues, hints about it. */
function provinceTexts(
  code: ProvinceCode,
  dialogue: readonly DialogueRow[],
  clues: readonly { text: string; ask: string | null }[]
): Set<string> {
  const d = copy.dialogue
  const p = getProvince(code)
  const texts = new Set<string>([
    // How every conversation goes (the same words everywhere, in this animal's voice).
    ...d.kidQuestions,
    copy.scene.askAgain,
    d.kidAsksMore,
    d.kidAsksWhere,
    copy.scene.thanksTravel,
    copy.scene.tryElsewhere,
    d.notSeenHere,
    d.notYetHere,
    d.noMoreHints,
    d.hintRegion(d.regionPhrases[p.region]),
    d.kidAsksWho,
    d.hintAnimal(animalWithArticle(p)),
    d.hintCapital(p.capital),
    d.rangerBriefingSpoken(withArticle(p)),
  ])
  for (const row of dialogue) {
    if (row.provinceCode !== code) continue
    if (row.ask) texts.add(row.ask)
    texts.add(row.answer)
  }
  for (const { text: clue, ask } of clues) {
    texts.add(clue)
    texts.add(d.kidRecallsClue(clue))
    if (ask) texts.add(ask)
    for (const opener of d.animalOpeners) texts.add(`${opener} ${clue}`)
  }
  return texts
}

export interface CharacterCard {
  code: ProvinceCode
  animal: string
  province: string
  photo: string
  voice: VoiceName
  clues: number
  linesDone: number
  linesTotal: number
  songs: number
  hasCall: boolean
}

export interface CharactersOverview {
  cards: CharacterCard[]
  linesDone: number
  linesTotal: number
  songs: number
  missing: { pathname: string; credits: number; voice: VoiceName }[]
  /** The end of the game: the kid finds Pancracio, Pancracio answers. */
  finale: { kid: VoiceRow[]; fox: VoiceRow[] }
  account: Awaited<ReturnType<typeof voiceAccount>>
}

/** The Provincias home: every province with how complete it is, and the totals. */
export async function charactersOverview(): Promise<CharactersOverview> {
  const [rows, calls, clues, dialogue, music, account] = await Promise.all([
    voiceRows(),
    callRows(),
    getClues(),
    getDialogueRows(),
    getMusicLibrary(),
    voiceAccount(),
  ])
  const cards = PROVINCES.map((p): CharacterCard => {
    const own = clues.filter((c) => c.provinceCode === p.code)
    const texts = provinceTexts(p.code, dialogue, own)
    const voice = voiceFor('animal', { province: p.code })
    // One voice per animal: its own lines, plus the kid's and the ranger's.
    const mine = rows.filter((r) => texts.has(r.text) && (r.speaker !== 'animal' || r.voice === voice))
    return {
      code: p.code,
      animal: p.animal,
      province: p.name,
      photo: animalPhoto(p.code),
      voice,
      clues: own.length,
      linesDone: mine.filter((r) => r.url).length,
      linesTotal: mine.length,
      songs: music.filter((t) => t.provinces.includes(p.code)).length,
      hasCall: Boolean(calls.find((c) => c.code === p.code)?.url),
    }
  })
  const missingVoices = new Set(account?.missingVoices ?? [])
  return {
    cards,
    linesDone: rows.filter((r) => r.url).length,
    linesTotal: rows.length,
    songs: music.length,
    finale: {
      kid: rows.filter((r) => r.speaker === 'kid' && r.text === copy.dialogue.kidFoundFox),
      fox: rows.filter((r) => r.speaker === 'fox'),
    },
    missing: rows
      .filter((r) => !r.url && !missingVoices.has(r.voice))
      .map((r) => ({ pathname: r.pathname, credits: r.credits, voice: r.voice })),
    account,
  }
}

export interface CharacterPage {
  code: ProvinceCode
  animal: string
  province: string
  region: string
  capital: string
  photo: string
  voice: VoiceName
  clue: string
  /** What the ranger says when the trip starts here. */
  briefing: string
  /** Hints any animal gives when you're lost on the way here. */
  hints: string[]
  /** Each clue, and the kid's echo of it asking where it is (null: the general question). */
  clues: { id: string; text: string; ask: string | null }[]
  dialogue: DialogueRow[]
  /** Recordings of each line, keyed "speaker|text". */
  lines: Record<string, VoiceRow[]>
  call: CallRow | null
  callPathname: string
  tracks: MusicTrackInfo[]
  canRecord: boolean
  missingVoices: VoiceName[]
}

/** Everything one animal's page shows. */
export async function characterPage(code: ProvinceCode): Promise<CharacterPage> {
  const [rows, calls, clues, dialogue, tracks, account] = await Promise.all([
    voiceRows(),
    callRows(),
    getClues(),
    getDialogueRows(),
    getMusicLibrary(),
    voiceAccount(),
  ])
  const p = getProvince(code)
  const own = clues.filter((c) => c.provinceCode === code)
  const texts = provinceTexts(code, dialogue, own)
  const lines: Record<string, VoiceRow[]> = {}
  for (const row of rows) {
    if (!texts.has(row.text)) continue
    ;(lines[`${row.speaker}|${row.text}`] ??= []).push(row)
  }
  return {
    code,
    animal: p.animal,
    province: p.name,
    region: copy.dialogue.regionPhrases[p.region],
    capital: p.capital,
    photo: animalPhoto(code),
    voice: voiceFor('animal', { province: code }),
    clue: p.clue,
    briefing: copy.dialogue.rangerBriefingSpoken(withArticle(p)),
    hints: [
      copy.dialogue.hintRegion(copy.dialogue.regionPhrases[p.region]),
      copy.dialogue.hintAnimal(animalWithArticle(p)),
      copy.dialogue.hintCapital(p.capital),
    ],
    clues: own.map((c) => ({ id: c.id, text: c.text, ask: c.ask })),
    dialogue: dialogue.filter((r) => r.provinceCode === code),
    lines,
    call: calls.find((c) => c.code === code) ?? null,
    callPathname: callPathname(code),
    tracks,
    canRecord: Boolean(account),
    missingVoices: account?.missingVoices ?? [],
  }
}
