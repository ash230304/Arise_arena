import { test, expect } from '@playwright/test'
test('tree edits, graph edges and hidden help in blank practice', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 810 })
  await page.goto('/visualizer/binary-tree')
  await page.getByLabel('Add node at slot 3').click()
  await page.getByRole('slider').press('End')
  await expect(page.locator('.deepNotes strong')).toHaveText('Return [4,4,6,8,9]')
  await page.getByLabel('Remove subtree at slot 1').click()
  await expect(page.locator('.deepInputs code')).toHaveText('[8,-1,9]')
  await page.getByLabel('Algorithm', { exact: true }).selectOption('34')
  await page.getByText('Practice in Coding Gym').click()
  await expect(page.locator('.deep')).toBeVisible()
  await expect(page.locator('.deepBoard').evaluate((e) => e.scrollWidth <= e.clientWidth)).resolves.toBe(
    true,
  )
  await page.getByText('7. Blank editor').click()
  await expect(page.locator('.deep')).toHaveCount(0)
  await page.goto('/visualizer/graph-traversal')
  await page.getByLabel('Vertex 0').click()
  await page.getByLabel('Vertex 2').click()
  await page.getByRole('slider').press('End')
  await expect(page.locator('.deepNotes strong')).toHaveText('Return 1')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
})
test('branch selection, live DP dependencies, validation and playback', async ({ page }) => {
  await page.goto('/visualizer/backtracking')
  await page.getByLabel('Branch 8 sum 3').click()
  await expect(page.locator('.deepNotes strong')).toHaveText('One matching subset')
  await page.getByRole('link', { name: 'Dynamic Programming', exact: true }).click()
  await page.getByLabel('Cell 2, 2 value unknown').click()
  await expect(page.locator('.deepBoard .related')).toHaveCount(3)
  await page.getByText('Edit input').click()
  await page.getByLabel('From', { exact: true }).fill('excessive')
  await page.getByRole('button', { name: 'Apply' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'eight' })).toBeVisible()
  await page.getByLabel('From', { exact: true }).fill('kitten')
  await page.getByLabel('To', { exact: true }).fill('sitting')
  await page.getByRole('button', { name: 'Apply' }).click()
  await page.getByRole('slider').press('End')
  await expect(page.locator('.deepNotes strong')).toHaveText('Return 3')
  await page.getByLabel('Playback speed').selectOption('2')
  await page.getByRole('button', { name: 'Replay' }).click()
  await expect(page.locator('.deepNotes strong')).toHaveText('Fill D[0, 1]')
  await page.getByRole('button', { name: 'Pause' }).click()
})
test('all advanced modes fit mobile and return the first example', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 810 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [slug, modes] of Object.entries({
    'binary-tree': [
      [35, [4, 6, 8, 9]],
      [34, 3],
      [36, true],
    ],
    'graph-traversal': [
      [41, 2],
      [40, 2],
      [42, true],
    ],
    backtracking: [[32, 2]],
    'dynamic-programming': [
      [49, 1],
      [48, 2],
      [47, 8],
      [46, 5],
    ],
  })) {
    await page.goto('/visualizer/' + slug)
    for (const [id, expected] of modes) {
      if (modes.length > 1) await page.getByLabel('Algorithm', { exact: true }).selectOption(String(id))
      await page.getByRole('slider').press('End')
      await expect(page.locator('.deepNotes strong')).toHaveText('Return ' + JSON.stringify(expected))
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
    }
  }
})
