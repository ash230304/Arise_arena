import { merge, combineGuest } from '../lib/merge'
import { initial } from '../lib/progress'
import { test, expect } from 'vitest'
test('different sessions can edit different fields', () => {
  const a = { ...initial, stars: [3], notes: { 3: 'a' } }
  const b = { ...initial, stars: [8], prefs: { name: 'A' } }
  const merged = merge(initial, a, b)
  expect(merged.conflicts).toEqual([])
  expect(merged.result).toMatchObject({ stars: [8, 3], notes: { 3: 'a' }, prefs: { name: 'A' } })
})
test('explicit removal and additions to bookmarks are both preserved', () => {
  expect(merge({ ...initial, stars: [1] }, initial, { ...initial, stars: [1, 3] }).result.stars).toEqual(
    [3],
  )
})
test('same draft conflict waits for a choice and retains unrelated notes', () => {
  const base = { ...initial, drafts: { x: 'start' } }
  const a = { ...initial, drafts: { x: 'a' } }
  const b = { ...initial, drafts: { x: 'b' }, notes: { 3: 'hi' } }
  expect(merge(base, a, b).conflicts.length).toBe(1)
  expect(merge(base, a, b).result.drafts.x).toBe('b')
  expect(merge(base, a, b, true).result).toMatchObject({ drafts: { x: 'a' }, notes: { 3: 'hi' } })
  expect(combineGuest(a, b).drafts.x).toBe('b')
})
test('the same reward never counts twice on guest import', () => {
  const a = { ...initial, events: { attempt: { at: 1, xp: 15 } } }
  expect(combineGuest(a, { ...a, events: { attempt: { at: 2, xp: 15 } } }).events).toEqual({
    attempt: { at: 2, xp: 15 },
  })
})
