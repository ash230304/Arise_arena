import { chromium, expect } from '@playwright/test'
import { course } from '../lib/dp/course.ts'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  const root = (process.env.ARENA_URL || 'http://127.0.0.1:3177') + '/learn/dynamic-programming'
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(root + '/playground')
  for (const p of course) {
    await page.getByLabel('Problem', { exact: true }).selectOption(p.id)
    await page.getByLabel('Timeline').press('End')
    await expect(page.locator('.dpSuccess')).toBeVisible()
  }
  expect(errors).toEqual([])
  console.log(course.length + ' playgrounds rendered without console errors.')
  for (const id of ['count-subsets', 'target-sum', 'cooldown', 'stock-k']) {
    const t = course.find((t) => t.id === id)
    await page.goto(root + '?view=Code&problem=' + id)
    await page.getByLabel('Language', { exact: true }).selectOption('Java')
    await page.locator('.monaco-editor .view-lines').first().click()
    await page.keyboard.press('ControlOrMeta+a')
    // Simulated typing triggers Monaco's auto-close on newline. Enter the reference as one line.
    await page.keyboard.insertText(t.java.replaceAll('\n', ' '))
    await page.getByRole('button', { name: 'Submit practice', exact: true }).click({ timeout: 15000 })
    const output = page.locator('.dpEditor pre')
    await expect(output).toContainText(
      /All tests passed|Compilation failed|Wrong answer|Runtime error|timed out/,
      { timeout: 45000 },
    )
    expect(await output.innerText()).toContain('All tests passed')
    console.log(id, (await output.innerText()).split('\n')[0])
  }
} finally {
  await browser.close()
}
