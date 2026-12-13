import { test, expect, vi, afterEach } from 'vitest'
import { day, initial, submit, stats } from '../lib/progress'
import { catalog } from '../lib/catalog'
import { execute } from '../lib/judge'
import { POST } from '../app/api/judge/route'
import { GET } from '../app/api/account/route'
const event = {
  at: 10,
  i: 0,
  stage: 6,
  ok: true,
  lang: 'JavaScript',
  code: '',
  seconds: 12,
  message: '',
  verified: false,
}
const pass = (days: number) => ({ ...event, at: days * day + 10 })
test('revision intervals, credit and retention', () => {
  let s = submit(initial, catalog[0], event)
  expect(s.reviews[0].due).toBe(day + 10)
  s = submit(s, catalog[0], event)
  expect(stats(s).xp).toBe(30)
  for (const d of [1, 3, 7]) s = submit(s, catalog[0], pass(d))
  expect(s.reviews[0].due).toBe(14 * day + 10)
  expect(stats(s, day * 9).rate).toBe('100%')
  expect(stats(s, day * 9).xp).toBe(90)
})
test('failure earns no XP, assisted replay shortens interval', () => {
  let s = submit(initial, catalog[0], { ...event, ok: false })
  expect(stats(s).xp).toBe(0)
  s = submit(s, catalog[0], event)
  s = submit(s, catalog[0], { ...pass(1), stage: 3 })
  expect(s.reviews[0].due).toBe(day * 2 + 10)
})
test('no provider and missing bearer rejected', async () => {
  vi.stubEnv('JUDGE0_URL', '')
  const r = new Request('http://localhost/')
  expect((await POST(r)).status).toBe(503)
  expect((await GET(r)).status).toBe(401)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.useRealTimers()
})
test.each([
  [3, '=8\n=-3\n', true],
  [3, '=secret', false],
  [5, '', false],
  [6, '', false],
])('judge response %i %s', async (id, stdout, ok) => {
  vi.useFakeTimers()
  vi.stubEnv('JUDGE0_URL', 'https://judge.invalid')
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ token: 'token' }))
    .mockResolvedValueOnce(Response.json({ status: { id }, stdout }))
  vi.stubGlobal('fetch', fetch)
  const job = execute(catalog[0], 'source', catalog[0].cases, true)
  await vi.advanceTimersByTimeAsync(1000)
  const outcome = await job
  expect(outcome.ok).toBe(ok)
  expect(outcome.message).not.toContain('secret')
  expect(JSON.parse(fetch.mock.calls[0][1].body).enable_network).toBe(false)
})
