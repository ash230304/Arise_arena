import { test, expect, type Page } from '@playwright/test'
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
test('playback, animated swap, reverse, prediction and keyboard controls', async ({ page: p }) => {
  await p.goto('/visualizer')
  const region = p.getByRole('region', { name: /reference visualization/ })
  await expect(region).toBeVisible()
  await p.getByLabel('Playback speed').selectOption('2')
  await button(p, 'Play').click()
  await expect(p.getByText('Compare positions')).toBeVisible()
  await button(p, 'Pause').click()
  await button(p, 'Next step').click()
  await expect(p.locator('.vizCode [aria-current]')).toContainText('swap')
  expect(
    await p.locator('.vizTile').evaluateAll((els) => els.some((e) => e.getAnimations().length > 0)),
  ).toBe(true)
  await expect(p.locator('[data-tile]').first()).toHaveText('1')
  await button(p, 'Previous step').click()
  await expect(p.locator('[data-tile]').first()).toHaveText('4')
  await button(p, 'Reset').click()
  await button(p, 'Predict next').click()
  await button(p, 'Play').click()
  await expect(p.getByText('Which two indices will swap next?')).toBeVisible()
  await expect(button(p, 'Next step')).toBeDisabled()
  await button(p, '0 and 5').click()
  await expect(p.getByText(/Correct. Swap/)).toBeVisible()
  await region.press('ArrowRight')
  await expect(p.getByText('Swap the pair')).toBeVisible()
  await button(p, 'Fullscreen').click()
  await expect(p.locator('.vizFull')).toBeVisible()
  await p.keyboard.press('Escape')
  await expect(p.locator('.vizFull')).toHaveCount(0)
  await p.getByRole('slider', { name: 'Step' }).press('End')
  await expect(p.getByText('Return [1,5,9,2,8,4]')).toBeVisible()
  await button(p, 'Replay').click()
  await expect(p.getByText('Step 1 / 14')).toBeVisible()
})
test('custom input validation and duplicate pair', async ({ page: p }) => {
  await p.goto('/visualizer/binary-search')
  await button(p, 'Edit input').click()
  await p.getByLabel('Array values').fill('4,1')
  await button(p, 'Apply input').click()
  await expect(p.getByText(/strictly increasing/)).toBeVisible()
  await p.getByLabel('Array values').fill('1,4,6')
  await p.getByLabel('Target', { exact: true }).fill('3')
  await button(p, 'Apply input').click()
  await p.getByRole('slider', { name: 'Step' }).press('End')
  await expect(p.getByText('Return -1')).toBeVisible()
  await p.getByRole('link', { name: 'Two Sum', exact: true }).click()
  await button(p, 'Edit input').click()
  await p.getByLabel('Array values').fill('[3,3]')
  await p.getByLabel('Target', { exact: true }).fill('6')
  await button(p, 'Apply input').click()
  await p.getByRole('slider', { name: 'Step' }).press('End')
  await expect(p.getByText('Return [0,1]')).toBeVisible()
  await expect(p.locator('.vizMemory')).toContainText('3 → 0')
})
test('phone and reduced motion for all five algorithms', async ({ page: p }) => {
  await p.setViewportSize({ width: 360, height: 760 })
  await p.emulateMedia({ reducedMotion: 'reduce' })
  for (const [slug, result] of Object.entries({
    'reverse-array': '[1,5,9,2,8,4]',
    'binary-search': '4',
    'two-sum': '[0,3]',
    'bubble-sort': '[1,2,4,5,6]',
    'sliding-window': '[3,3,5,5,6,7]',
  })) {
    await p.goto('/visualizer/' + slug)
    await p.getByRole('slider', { name: 'Step' }).press('End')
    await expect(p.locator('.vizNote code')).toHaveText('Return ' + result)
    expect(
      await p.locator('.vizTile').evaluateAll((els) => els.every((e) => !e.getAnimations().length)),
    ).toBe(true)
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  }
})
test('Gym only shows reference traces in guided modes', async ({ page: p }) => {
  await p.goto('/coding-gym/sliding-window-maximum')
  await expect(p.locator('.vizScene')).toBeVisible()
  await p.getByText('5. Code along').click()
  await p.keyboard.press('Alt+v')
  await expect(p.locator('.vizScene')).toBeVisible()
  await p.getByText('7. Blank editor').click()
  await p.keyboard.press('Alt+v')
  await expect(p.locator('.vizScene')).toHaveCount(0)
  await expect(button(p, 'Trace')).toHaveCount(0)
})
