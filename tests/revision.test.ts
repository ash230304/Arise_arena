import { test, expect } from 'vitest'
import { catalog } from '../lib/catalog'
import { day, initial, submit, stats, type State } from '../lib/progress'
import { dateKey, revisionPlan, sessionProgress } from '../lib/revision'
import { merge } from '../lib/merge'
const now = new Date(2026, 11, 12, 9).getTime()
const attempt = (s: State, i: number, ok: boolean, at = now, stage = 6) =>
  submit(s, catalog[i], {
    i,
    at,
    stage,
    ok,
    seconds: 30,
    code: '',
    message: '',
    lang: 'JavaScript',
    verified: false,
  })
const plan = (s: State) => revisionPlan(s, catalog, now)
test('sessions use chronological due dates, then mistakes and guided passes within budget', () => {
  let s = attempt(initial, 1, true, now - day)
  s = attempt(s, 0, true, now - 3 * day)
  s = attempt(s, 10, false)
  s = attempt(s, 20, true, now, 4)
  expect(plan(s).queue.map((x) => x.p.i)).toEqual([0, 1, 10, 20])
  expect(plan(s).session.map((x) => x.i)).toEqual([0, 1])
  expect(plan(s).estimate).toBe(30)
  expect(plan(s).weakness?.topic).toBe('Strings')
  expect(plan(s).daily.i).toBe(0)
  expect(plan(s).forecast[1].count).toBe(1)
  expect(plan({ ...s, prefs: { minutes: '15' } }).session).toHaveLength(1)
})
test('guided passes leave mistakes open, early solo resolves without changing due date', () => {
  const s = attempt(attempt(initial, 2, false, now - 100), 2, true, now - 50, 4)
  expect(plan(s).mistakes[0].retry).toBe(true)
  const fixed = attempt(s, 2, true)
  expect(fixed.reviews[2].due).toBe(s.reviews[2].due)
  expect(plan({ ...fixed, history: [] }).mistakes[0].retry).toBe(false)
  expect(plan(fixed).ready).toHaveLength(0)
  expect(stats(fixed).xp).toBe(45)
  expect(plan(attempt(fixed, 2, false, now + 1)).mistakes[0].retry).toBe(true)
})
test('latest mistake wins after concurrent edits', () => {
  const s = attempt(initial, 2, false, now - 100)
  const local = attempt(s, 2, false, now)
  const remote = attempt(s, 2, false, now - 30)
  expect(merge(s, local, remote).result.events['miss-2'].at).toBe(now)
})
test('daily selection rotates, honors preferences and holds once opened', () => {
  const s = { ...initial, prefs: { weakness: 'Strings' } }
  expect(plan(s).daily.topic).toBe('Strings')
  expect(plan(initial).daily.i).not.toBe(revisionPlan(initial, catalog, now + day).daily.i)
  const pinned = { ...attempt(s, 2, false), prefs: { daily: dateKey(now) + '/10' } }
  expect(plan(pinned).daily.i).toBe(10)
  expect(revisionPlan(pinned, catalog, now + day).daily.i).toBe(2)
})
test('session progress ignores old or guided solves and rejects invalid links', () => {
  const url = '?session=0,1&start=' + now
  const s = attempt(attempt(initial, 0, true, now - 1), 0, true, now, 3)
  expect(sessionProgress(s, catalog[0], url)?.finished).toBe(0)
  const passed = attempt(s, 0, true)
  expect(sessionProgress(passed, catalog[0], url)?.next).toContain('second-largest-element')
  expect(sessionProgress(attempt(passed, 1, true), catalog[1], url)?.next).toBeNull()
  expect(sessionProgress(passed, catalog[0], url.replace('0,1', '0,99'))).toBeNull()
})
