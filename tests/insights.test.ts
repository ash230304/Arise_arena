import { test, expect } from 'vitest'
import { activity, longestStreak, matchesExercise } from '../lib/insights'
import { catalog } from '../lib/catalog'
import { initial, type RecordEntry } from '../lib/progress'
const at = (d: number) => new Date(2026, 11, d, 12).getTime()
const entry = (i: number, d: number, stage: number, ok = true): RecordEntry => ({
  i,
  at: at(d),
  stage,
  ok,
  lang: 'Java',
  verified: false,
  code: '',
  message: '',
  seconds: 10,
})
test('activity groups local dates, separates repeated solves and ignores future entries', () => {
  const s = {
    ...initial,
    history: [
      entry(1, 9, 6),
      entry(1, 8, 6),
      entry(1, 8, 4),
      entry(2, 7, 5),
      entry(3, 6, 6, false),
      entry(2, 1, 6),
    ],
  }
  const report = activity(s, 7, at(8))
  expect(report.active).toBe(3)
  expect(report.unique).toBe(2)
  expect(report.independent).toBe(1)
  expect(report.rate).toBe('75%')
  expect(report.days.at(-1)?.solo).toBe(1)
  expect(longestStreak(s)).toBe(4)
  expect(activity(initial, 30, at(8)).rate).toBe('—')
})
test('filters combine topic, id, notes, bookmarks and practice status', () => {
  const s = {
    ...initial,
    stars: [0],
    notes: { 0: 'Start from the first number' },
    reviews: { 0: { due: 5, index: 1, solo: false, first: 1, retained: false } },
  }
  expect(matchesExercise(catalog[0], s, ' arrays AA-001 ', 'bookmarked', 6)).toBe(true)
  expect(matchesExercise(catalog[0], s, 'largest', 'due', 4)).toBe(false)
  expect(matchesExercise(catalog[0], s, 'first number', 'guided', 6, true)).toBe(true)
  expect(matchesExercise(catalog[0], s, 'first number', 'guided', 6, false)).toBe(false)
})
