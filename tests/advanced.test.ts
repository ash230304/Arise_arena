import { test, expect } from 'vitest'
import { catalog, firstExtra, topics } from '../lib/catalog'
import { extra } from '../lib/advanced'
import { solutions } from '../lib/extra-code'
import { hidden } from '../lib/private'
import { lesson } from '../lib/lesson'
import { customCase } from '../lib/custom-case'
import { mastery, regions, checkpoint } from '../lib/mastery'
import { initial, type State } from '../lib/progress'

test('expanded catalog preserves the core boundary and keeps each exercise complete', () => {
  expect(firstExtra).toBe(30)
  expect(catalog[29].slug).toBe('quick-sort')
  expect(new Set(catalog.map((p) => p.slug)).size).toBe(50)
  expect(extra.length).toBe(solutions.length)
  expect(regions.length).toBe(topics.length)
  for (const p of catalog.slice(firstExtra)) {
    expect(lesson[p.i]).toHaveLength(3)
    expect(extra[p.i - firstExtra].trace.length).toBeGreaterThanOrEqual(3)
    if (hidden.some((cases) => cases.length)) expect(hidden[p.i]).toHaveLength(3)
    for (const c of hidden[p.i]) expect(customCase(p, c)).toEqual(c)
    for (const solution of solutions[p.i - firstExtra]) expect(solution.match(/§/g)).toHaveLength(2)
  }
})
test('core opens recursion, then the two advanced branches converge on DP', () => {
  const pass = (s: State, id: number) =>
    checkpoint(
      s,
      id,
      regions[id].quiz.map((q) => q[2]),
    )
  let s = initial
  for (let i = 0; i < 7; i++) {
    expect(mastery(s)[i].open).toBe(true)
    s = pass(s, i)
  }
  expect(
    mastery(s)
      .slice(7)
      .map((w) => w.open),
  ).toEqual([true, true, false, false])
  s = pass(pass(s, 7), 9)
  expect(mastery(s)[10].missing).toEqual([8])
  expect(pass(s, 10)).toBe(s)
  s = pass(s, 8)
  expect(mastery(s)[10].open).toBe(true)
  expect(mastery(pass(s, 10)).every((w) => w.passed)).toBe(true)
})
test('custom cases reject invalid boards, matrices and out of range work', () => {
  const cases: [number, unknown[]][] = [
    [30, [-1]],
    [31, [1, -1]],
    [32, [Array(17).fill(1), 4]],
    [33, [9]],
    [34, [[1, -1, 2, 3]]],
    [37, [[1], 2]],
    [38, [[0]]],
    [40, [[0, 0, 1, 0]]],
    [41, [[0, 1, 1]]],
    [42, [[2]]],
    [43, [[1], [0]]],
    [44, [[]]],
    [45, [[1, 2, 3]]],
    [46, [41]],
    [47, [[-1]]],
    [48, [[0], 8]],
    [49, ['x'.repeat(101), 'y']],
  ]
  for (const [i, args] of cases)
    expect(() => customCase(catalog[i], [args, catalog[i].cases[0][1]]), catalog[i].title).toThrow()
})
