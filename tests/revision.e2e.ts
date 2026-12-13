import { test, expect, type Page } from '@playwright/test'
import { initial, day, submit } from '../lib/progress'
import { catalog } from '../lib/catalog'
async function seed(page: Page) {
  const at = Date.now() - day * 2
  const e = {
    at,
    i: 0,
    stage: 6,
    ok: true,
    lang: 'JavaScript',
    code: '',
    seconds: 4,
    message: '',
    verified: false,
  }
  const saved = submit({ ...initial, prefs: { language: 'JavaScript' } }, catalog[0], e)
  const data = submit(saved, catalog[2], {
    ...e,
    i: 2,
    ok: false,
    message: 'Wrong answer',
    at: at + day,
  })
  await page.goto('/')
  await page.evaluate((state) => localStorage.setItem('arena', JSON.stringify(state)), data)
}
async function solve(page: Page, body: string) {
  await page.locator('.monaco-editor .view-lines').first().click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText('function solve(a){return ' + body + '}')
  await page.getByText('Submit', { exact: true }).click()
  await expect(page.getByText(/All tests passed/)).toBeVisible()
}
test('save a reflection, complete a personal session and verify recovery', async ({ page }) => {
  await seed(page)
  await page.goto('/revision')
  await page.getByRole('button', { name: /Mistake notebook/ }).click()
  await page.getByLabel('Reflection for Reverse an Array').fill('Check the middle index')
  await page.reload()
  await expect(page.getByLabel('Reflection for Reverse an Array')).toHaveValue('Check the middle index')
  await page.getByText('Start revision').click()
  await expect(page.locator('.sessionBar')).toContainText('0 / 2')
  await solve(page, 'Math.max(...a)')
  await page.getByText('Next exercise', { exact: true }).click()
  await solve(page, 'a.reverse()')
  await expect(page.locator('.sessionBar')).toContainText('Session complete')
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/revision#mistakes')
  await expect(page.locator('.revRows')).toContainText('Resolved')
  await expect(page.getByLabel('Reflection for Reverse an Array')).toHaveValue('Check the middle index')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
})
test('daily challenge follows the oldest review and stays completed on reload', async ({ page }) => {
  await seed(page)
  await page.goto('/daily-challenge')
  await expect(page.locator('.description h2')).toHaveText('Largest Element')
  await solve(page, 'Math.max(...a)')
  await page.reload()
  await expect(page.locator('.sessionBar')).toContainText('Daily challenge complete')
  await expect(page.locator('.description h2')).toHaveText('Largest Element')
  await page.goto('/dashboard')
  await expect(page.locator('a[href="/daily-challenge"].dailyCard')).toContainText(
    'Daily challenge complete',
  )
})
