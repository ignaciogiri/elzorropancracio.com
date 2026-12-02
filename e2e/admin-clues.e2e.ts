import { expect, type Page, test } from '@playwright/test'

import { copy } from '../lib/copy/es-ar'

// End to end against the real database: sign in, add a clue, see it listed,
// delete it again.

const password = process.env.ADMIN_PASSWORD

test.skip(!password, 'ADMIN_PASSWORD is not set')

async function cabaClueCount(page: Page) {
  await page.goto('/admin')
  // The list streams in after the static shell: wait for it before counting.
  const caba = page.getByTestId('province-1')
  await expect(caba.getByRole('listitem').first()).toBeVisible()
  return caba.getByRole('listitem').count()
}

async function signIn(page: Page) {
  await page.goto('/admin/login')
  await page.getByLabel(copy.admin.password).fill(password ?? '')
  await page.getByRole('button', { name: copy.admin.login }).click()
  await expect(page.getByRole('heading', { name: copy.admin.title })).toBeVisible()
}

test('admin adds and removes a clue', async ({ page }) => {
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/admin\/login/)
  await signIn(page)
  const before = await cabaClueCount(page)

  const text = `E2E test ${Date.now()}: wanted to see the Obelisco.`
  await page.getByLabel(copy.clueForm.clue, { exact: true }).fill(text)
  await page.getByRole('button', { name: copy.clueForm.submit }).click()
  await expect(page.getByText(copy.clueForm.added('Ciudad de Buenos Aires'))).toBeVisible()
  await expect(page.getByTestId('province-1').getByText(text)).toBeVisible()
  expect(await cabaClueCount(page)).toBe(before + 1)

  const row = page.getByTestId('province-1').getByRole('listitem').filter({ hasText: text })
  await row.getByRole('button', { name: copy.admin.deleteClue }).click()
  await expect(page.getByTestId('province-1').getByText(text)).toHaveCount(0)
  expect(await cabaClueCount(page)).toBe(before)
})

test('the last clue of a province cannot be deleted', async ({ page }) => {
  await signIn(page)
  const only = page.getByTestId('province-24').getByRole('button', { name: copy.admin.deleteClue })
  await expect(only).toBeDisabled()
})
