import { test, expect } from '@playwright/test'
test('demo passes, rejects mistakes and terminates infinite loops', async ({ page }) => {
  await page.goto('/')
  const field = page.getByLabel('JavaScript challenge')
  for (const [body, status] of [
    ['return a', 'Try again'],
    ['while(true){}', 'interrupted'],
    ['return a.reverse()', '2/2 tests passed'],
  ]) {
    await field.fill('function solve(a){' + body + '}')
    await page.getByText('Run code').click()
    await expect(page.locator('.demo [role=status]')).toContainText(status)
  }
})
test('mobile onboarding and preferences', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByText('Start Free', { exact: true }).click()
  await page.getByLabel('Preferred name').fill('Ash')
  await page.getByText('Minimal Light').click()
  await page.getByRole('button', { name: 'Start training' }).click()
  await expect(page.getByText('Welcome, Ash')).toBeVisible()
  await expect(page.locator('.app')).toHaveAttribute('data-theme', 'Minimal Light')
  for (const path of ['/', '/roadmap', '/coding-gym/reverse-an-array', '/settings', '/playground']) {
    await page.goto(path)
    await page.waitForTimeout(450)
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(
      375,
    )
  }
})
test('keyboard navigation, recognition, arrangement and unavailable Java', async ({ page }) => {
  await page.goto('/coding-gym/reverse-an-array')
  await page.getByText('Continue to Recognize').press('Enter')
  await page.getByText('Two pointers', { exact: true }).click()
  await page.getByText('Continue to Arrange').click()
  await page.getByLabel('Move up').last().press('Enter')
  await page.getByLabel('Move up').nth(2).press('Enter')
  await page.getByLabel('Move up').nth(1).press('Enter')
  await page.getByText('Check order').click()
  await page.getByText('Continue to Fill gaps').click()
  await expect(page.locator('.monaco-editor').first()).toBeVisible()
  await page.keyboard.press('Control+Enter')
  await expect(page.getByText(/Java execution unavailable/)).toBeVisible()
})
test('Monaco autosave, submit and revision', async ({ page }) => {
  await page.goto('/playground')
  await page.locator('.monaco-editor .view-lines').first().click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText('function solve(a){return a.reverse()}')
  await page.waitForTimeout(350)
  await page.reload()
  await expect(page.locator('.view-lines').first()).toContainText('reverse')
  await page.getByText('Submit', { exact: true }).click()
  await expect(page.getByText(/All tests passed/)).toBeVisible()
  await page.goto('/revision')
  await expect(page.getByText('Reverse an Array')).toBeVisible()
})
test('gap exercise accepts equivalent logic and review starts fresh', async ({ page }) => {
  await page.goto('/coding-gym/reverse-an-array')
  await page.getByText('4. Fill gaps').click()
  await page.getByLabel('Language', { exact: true }).selectOption('JavaScript')
  await expect(page.locator('.view-lines').first()).toContainText('___')
  await page.locator('.monaco-editor .view-lines').first().click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText('function solve(a){return a.reverse()}')
  await page.getByText('Submit', { exact: true }).click()
  await expect(page.getByText(/All tests passed/)).toBeVisible()
  await page.getByText('7. Blank editor').click()
  await page.locator('.monaco-editor .view-lines').first().click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText('function solve(a){return a.reverse()}')
  await page.getByText('Submit', { exact: true }).click()
  await expect(page.getByText(/All tests passed/)).toBeVisible()
  await page.goto('/revision/reverse-an-array')
  await page.getByLabel('Language', { exact: true }).selectOption('JavaScript')
  await expect(page.locator('.view-lines').first()).toContainText('Write')
  await expect(page.locator('.view-lines').first()).not.toContainText('reverse()')
  await expect(page.getByText('Hint', { exact: true })).toHaveCount(0)
})
