import { test, expect, type Page } from '@playwright/test'
async function answer(page: Page, choices: number[]) {
  const dialog = page.getByRole('dialog')
  for (const [i, c] of choices.entries()) {
    await dialog.getByRole('radio').nth(c).check()
    await dialog.getByRole('button', { name: i === 2 ? 'Check answers' : 'Next question' }).click()
  }
}
test('test out from a locked branch, review mistakes and retain one reward', async ({ page }) => {
  await page.goto('/roadmap')
  await page.getByRole('button', { name: 'Strings, Locked' }).click()
  await page.getByText('Test out of Arrays').click()
  await answer(page, [0, 0, 2])
  await expect(page.getByText('Practice this skill')).toHaveCount(1)
  await page.getByText('Try again').click()
  await answer(page, [1, 0, 2])
  await expect(page.getByText('Unlocked Strings and Linked Lists')).toBeVisible()
  await page.getByText('Back to map').click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Strings, Available' })).toBeVisible()
  await page.getByText('Retake assessment').click()
  await answer(page, [1, 0, 2])
  await expect(page.getByText('Previously rewarded')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.tripStats')).toContainText('30 practice XP')
})
test('mobile map allows direct practice and switching to the searchable plan', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/roadmap')
  await page.getByRole('button', { name: 'Linked Lists, Locked' }).click()
  await expect(page.locator('.roadTasks a').first()).toHaveAttribute('href', /^\/coding-gym\//)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.getByText('Study plan', { exact: true }).click()
  await page.getByPlaceholder('Search problems…').fill('Largest Element')
  await expect(page.locator('.list a')).toHaveCount(2)
  await expect(page.getByRole('link', { name: /Day 1 · Largest Element/ })).toBeVisible()
})
