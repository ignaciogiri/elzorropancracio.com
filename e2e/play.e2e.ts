import { expect, type Page, test } from '@playwright/test'

import { PROVINCES } from '../features/province/province-data'
import { copy } from '../lib/copy/es-ar'

// Plays a whole game the way a kid would: read the animal's clue, work out
// the province, fly there. One deliberate wrong guess checks the way back.
// Needs real WebGL (the plane must land), so it runs in the `webgl` project.

test.setTimeout(240_000)

const shots = (name: string) => `test-results/play/${name}.png`

function provinceForClue(text: string) {
  return PROVINCES.find((p) => text.includes(p.clue))
}

async function skipDialogue(page: Page) {
  const skip = page.getByRole('button', { name: copy.common.skip })
  // Lines play one after another; skip jumps to the end.
  for (let i = 0; i < 3; i++) {
    if (await skip.isVisible().catch(() => false)) await skip.click()
    await page.waitForTimeout(150)
  }
}

async function flyVia(page: Page, provinceName: string) {
  await page.getByRole('button', { name: copy.stop.travel, exact: true }).click()
  const picker = page.getByRole('complementary', { name: copy.picker.title })
  await picker.getByRole('button', { name: provinceName, exact: true }).click()
  await page.getByRole('button', { name: copy.picker.travelTo(provinceName) }).click()
}

test('play a whole game', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.waitForTimeout(2500)
  await page.screenshot({ path: shots('01-landing') })

  await page.getByLabel(copy.start.nameLabel).fill('Juana')
  await page.getByText(copy.start.girl, { exact: true }).click()
  await page.getByRole('button', { name: copy.start.submit }).click()

  // Briefing: the ranger names the first province.
  const briefing = page.getByRole('complementary', { name: copy.speakers.ranger })
  await expect(briefing).toBeVisible()
  await page.waitForTimeout(1500)
  await page.screenshot({ path: shots('02-briefing') })
  await skipDialogue(page)
  await briefing.getByRole('button', { name: /^Viajar a / }).click()
  await page.waitForTimeout(1200)
  await page.screenshot({ path: shots('03-flying') })

  let wrongDone = false
  for (let stop = 1; stop <= 12; stop++) {
    const panel = page.getByRole('complementary').last()
    await expect(page.getByRole('button', { name: copy.stop.travel, exact: true })
      .or(page.getByRole('button', { name: /^Volver a / }))
      .or(page.getByRole('heading', { name: copy.win.title })))
      .toBeVisible({ timeout: 20_000 })

    if (await page.getByRole('heading', { name: copy.win.title }).isVisible()) break

    await page.waitForTimeout(2200)
    await page.screenshot({ path: shots(`04-stop-${String(stop).padStart(2, '0')}`) })
    await skipDialogue(page)


    const said = (await panel.textContent()) ?? ''
    const next = provinceForClue(said)
    expect(next, `no province matches: ${said}`).toBeTruthy()
    if (!next) return

    if (!wrongDone && stop === 2) {
      wrongDone = true
      const wrong = PROVINCES.find((p) => p.code !== next.code && !said.includes(p.name))
      if (wrong) {
        await flyVia(page, wrong.name)
        continue
      }
    }

    if (stop === 3) {
      await page.getByRole('button', { name: copy.stop.travel, exact: true }).click()
      await page.waitForTimeout(1500)
      await page.screenshot({ path: shots('05-picker') })
      await page.getByRole('button', { name: copy.picker.back }).click()
    }
    await flyVia(page, next.name)
  }

  await expect(page.getByRole('heading', { name: copy.win.title })).toBeVisible({ timeout: 20_000 })
  await page.waitForTimeout(2500)
  await page.screenshot({ path: shots('06-won') })
  await expect(page.getByText(copy.hud.errors(1), { exact: true })).toBeVisible()
  expect(errors).toEqual([])
})
