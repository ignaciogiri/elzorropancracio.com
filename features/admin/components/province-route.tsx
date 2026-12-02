import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'

import { getProvince, isProvinceCode, PROVINCES } from '@/features/province/province-data'
import type { ProvinceCode } from '@/features/province/types/province'
import { copy } from '@/lib/copy/es-ar'

import { verifyAdmin } from '../admin-session'
import { characterPage } from '../character-admin'
import { AdminSpinner } from './admin-spinner'
import { CharacterEditor, type ProvinceSection } from './character-editor'

type Params = Promise<{ code: string }>

export function provinceParams() {
  return PROVINCES.map((p) => ({ code: String(p.code) }))
}

function codeOf(raw: string): ProvinceCode {
  const code = Number(raw)
  if (!isProvinceCode(code)) notFound()
  return code
}

const SECTION_TITLES: Record<ProvinceSection, string> = {
  talk: copy.characters.talk,
  clues: copy.characters.cluesTab,
  music: copy.characters.musicTab,
}

export async function provinceMetadata(params: Params, section: ProvinceSection): Promise<Metadata> {
  const province = getProvince(codeOf((await params).code))
  return { title: `Admin · ${province.name} · ${SECTION_TITLES[section]}` }
}

async function Province({ params, section }: { params: Params; section: ProvinceSection }) {
  await verifyAdmin()
  await connection()
  const code = codeOf((await params).code)
  return <CharacterEditor data={await characterPage(code)} section={section} />
}

/** One province's page (its dialogue, clues or music), behind the admin login. */
export function ProvinceRoute({ params, section }: { params: Params; section: ProvinceSection }) {
  return (
    <main className="mx-auto grid w-full max-w-5xl grid-cols-[minmax(0,1fr)] gap-6 py-2">
      {/* Its own boundary, so moving between a province's pages streams too. */}
      <Suspense fallback={<AdminSpinner />}>
        <Province params={params} section={section} />
      </Suspense>
    </main>
  )
}
