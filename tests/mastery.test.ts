import { test, expect } from 'vitest'
import { catalog } from '../lib/catalog'
import { initial, stats, submit, day, type State } from '../lib/progress'
import { mastery, regions, checkpoint, recommended, taskHref } from '../lib/mastery'
const pass = (s: State, id: number) =>
  checkpoint(
    s,
    id,
    regions[id].quiz.map((q) => q[2]),
    10,
  )
const solve = (s: State, i: number, stage = 6, at = 10) =>
  submit(s, catalog[i], {
    i,
    stage,
    at,
    ok: true,
    seconds: 15,
    message: '',
    code: '',
    verified: false,
    lang: 'JavaScript',
  })
test('only perfect scores on open topics earn a single award', () => {
  expect(mastery(initial).map((w) => w.open)).toEqual([true, ...Array(10).fill(false)])
  expect(pass(initial, 1)).toBe(initial)
  expect(checkpoint(initial, 0, [1, 0])).toBe(initial)
  expect(checkpoint(initial, 0, [1, 0, 0])).toBe(initial)
  const s = pass(initial, 0)
  expect(stats(pass(s, 0)).xp).toBe(30)
  expect(mastery(s)[0].earned).toBe(false)
  expect(mastery(s).map((w) => w.open)).toEqual([true, true, true, ...Array(8).fill(false)])
})
test('both branches are required at the castle and feedback links stay in topic', () => {
  let s = pass(pass(pass(initial, 0), 2), 3)
  expect(mastery(s)[4].missing).toEqual([1])
  s = pass(s, 1)
  expect(mastery(s)[4].open).toBe(true)
  for (const w of mastery(s))
    for (const q of w.quiz) expect(w.tasks.some((p) => p.i === q[4])).toBe(true)
})
test('two distinct solves need one independent pass to clear', () => {
  let s = solve(solve(initial, 0, 3), 1, 3)
  expect(mastery(s)[1].open).toBe(false)
  s = solve(s, 1)
  expect(mastery(s)[1].open).toBe(true)
  expect(mastery(s)[0].earned).toBe(false)
  expect(mastery(pass(s, 0))[0].earned).toBe(true)
})
test('mastery requires solo coverage and delayed recall even after history rolls off', () => {
  let s = pass(initial, 0)
  for (const p of mastery(s)[0].tasks) s = solve(s, p.i)
  expect(mastery(solve(s, 0, 6, day * 7))[0].mastered).toBe(false)
  expect(mastery(solve(s, 0, 3, day * 9))[0].mastered).toBe(false)
  expect(mastery({ ...solve(s, 0, 6, day * 9), history: [] })[0].mastered).toBe(true)
})
test('due reviews take priority over a preferred branch', () => {
  const s = { ...initial, prefs: { ...initial.prefs, weakness: mastery(initial)[4].title } }
  expect(recommended(mastery(s), s).id).toBe(4)
  const next = solve(s, 10)
  const w = recommended(mastery(next), next)
  expect(w.id).toBe(1)
  expect(taskHref(w.next, next)).toBe('/revision/' + catalog[10].slug)
})
