import { Badge } from '@/components/reui/badge'
import { Frame, FrameDescription, FrameHeader, FramePanel, FrameTitle } from '@/components/reui/frame'
import { Progress } from '@/components/ui/progress'
import { copy } from '@/lib/copy/es-ar'

import type { CharactersOverview as Overview } from '../character-admin'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Message, MessageContent, MessageFooter, MessageHeader } from '@/components/ui/message'

import { ProvincesTable } from './provinces-table'
import { LineVoices, RecordMissing } from './voice-controls'

const c = copy.characters

/** The admin's home: how far along everything is, and every province in a table. */
export function CharactersOverview({ data }: { data: Overview }) {
  const percent = Math.round((data.linesDone / Math.max(1, data.linesTotal)) * 100)
  const clues = data.cards.reduce((n, card) => n + card.clues, 0)
  const account = data.account
  const voices = { canRecord: Boolean(account), missingVoices: account?.missingVoices ?? [] }

  return (
    <div className="grid gap-6">
      {/* Where things stand (ReUI stats-7). */}
      <Frame className="@container">
        <FramePanel className="grid grid-cols-1 overflow-hidden p-0! @3xl:grid-cols-3">
          <Stat title={c.voicesStat} subtitle={c.linesOf(data.linesDone, data.linesTotal)}>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold tracking-tight tabular-nums">{percent}%</span>
              <Badge variant={percent === 100 ? 'success-light' : 'warning-light'}>
                {c.linesOf(data.linesDone, data.linesTotal)}
              </Badge>
            </div>
            <RecordMissing missing={data.missing} disabled={!account} />
          </Stat>
          <Stat title={c.creditsStat} subtitle={account ? c.creditsOf(account.used, account.limit) : c.noAccount}>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                {account ? (account.limit - account.used).toLocaleString('es-AR') : '—'}
              </span>
              {account && <Badge variant="info-light">{account.tier}</Badge>}
            </div>
            {account && <Progress value={(account.used / Math.max(1, account.limit)) * 100} />}
          </Stat>
          <Stat title={c.contentStat} subtitle={c.contentValue(clues, data.songs)}>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold tracking-tight tabular-nums">{data.cards.length}</span>
              <Badge variant="primary-light">{c.nav}</Badge>
            </div>
          </Stat>
        </FramePanel>
      </Frame>

      {/* Every province. */}
      <ProvincesTable rows={data.cards} />

      {/* The end of the game, the same in every province. */}
      <Frame>
        <FrameHeader>
          <FrameTitle className="text-base">{c.finale}</FrameTitle>
          <FrameDescription>{c.finaleHelp}</FrameDescription>
        </FrameHeader>
        <FramePanel className="grid gap-4">
          <Message align="end">
            <MessageContent>
              <MessageHeader>{c.kid}</MessageHeader>
              <Bubble>
                <BubbleContent>{copy.dialogue.kidFoundFox}</BubbleContent>
              </Bubble>
              <MessageFooter>
                <LineVoices takes={data.finale.kid} {...voices} className="justify-end" />
              </MessageFooter>
            </MessageContent>
          </Message>
          <Message>
            <MessageContent>
              <MessageHeader>{c.fox}</MessageHeader>
              <Bubble variant="muted">
                <BubbleContent>{copy.dialogue.foxFound}</BubbleContent>
              </Bubble>
              <MessageFooter>
                <LineVoices takes={data.finale.fox} {...voices} />
              </MessageFooter>
            </MessageContent>
          </Message>
        </FramePanel>
      </Frame>
    </div>
  )
}

function Stat({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-5 border-y border-border p-6 first:border-t-0 last:border-b-0 @3xl:border-x @3xl:border-y-0 @3xl:first:border-l-0 @3xl:last:border-r-0">
      <div className="grid gap-0.5">
        <div className="text-lg font-semibold">{title}</div>
        <div className="text-sm text-muted-foreground">{subtitle}</div>
      </div>
      <div className="grid gap-3">{children}</div>
    </div>
  )
}

