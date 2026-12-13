import { chromium, expect } from '@playwright/test'
const b = await chromium.launch({ channel: 'chrome' })
try {
  const page = await b.newPage()
  await page.goto((process.env.ARENA_URL || 'http://127.0.0.1:3177') + '/problems/reverse-an-array')
  page.on('pageerror', (e) => console.error(e.message))
  const status = page.locator('.ide pre[role=status]')
  await expect(page.getByText(/Java 23 · Local practice/)).toBeVisible({ timeout: 15000 })
  const action = async (body, expected, submit = false) => {
    await page.locator('.monaco-editor .view-lines').first().click()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText('static int[] solve(int[] a) { ' + body + ' }')

    await page.getByRole('button', { name: submit ? 'Submit' : 'Run', exact: true }).click()
    await expect(status).toContainText(expected, { timeout: 35000 })
    console.log((await status.innerText()).slice(0, 300))
  }
  await action('return a', 'Compilation failed')
  await action('return a;', 'Wrong answer')
  await action('while(true) {}', 'Time limit exceeded')
  await action('return new int[]{a[999]};', 'Runtime error')
  await page.getByRole('button', { name: 'Tests', exact: true }).click()
  await page.getByLabel('Custom test for Run', { exact: false }).fill('[[[2,0,3]],[3,0,2]]')
  const correct = 'for(int l=0,r=a.length-1;l<r;l++,r--){int t=a[l];a[l]=a[r];a[r]=t;} return a;'
  await action(correct, '1/1')
  await action(correct, '2/2', true)
  await page.goto((process.env.ARENA_URL || 'http://127.0.0.1:3177') + '/revision')
  await expect(page.getByText('Reverse an Array')).toBeVisible()
} finally {
  await b.close()
}
