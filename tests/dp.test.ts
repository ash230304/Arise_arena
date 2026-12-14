import { test, expect } from 'vitest'
import { course, modules, type Args } from '../lib/dp/course'
import { run, parse } from '../lib/dp/engine'
import { practiceInputs } from '../lib/dp/generate'
import { readRound, readInterview } from '../lib/dp/checkpoints'
import { calls, gridCalls } from '../lib/dp/recursion'
import { record, grade, info, recommend } from '../lib/dp/progress'
import { initial, day } from '../lib/progress'
const first = [
  120, 8, 8, 30, 12, 6, 7, 24, 1, 4, 1, 5, 11, 12, 2, 4, 7, 3, 4, 1, 4, 7, 3, 8, 4500, 167, 14, 8, 3, 9,
  291, 11, 375000, 7,
]
for (const [i, p] of course.entries())
  test(p.title + ' examples produce rewindable, bounded traces', () => {
    expect(run(p, p.examples[0]).answer).toBe(first[i])
    for (const a of p.examples) {
      const t = run(p, a)
      expect(t).toEqual(run(p, a))
      expect(Number.isSafeInteger(t.answer)).toBe(true)
      expect(t.cells.length).toBeLessThanOrEqual(150)
      t.cells.forEach((cell, j) => expect(cell.deps.every((k) => k >= 0 && k < j)).toBe(true))
    }
    expect(() => parse(p, '[null]')).toThrow()
    expect(() => parse(p, 'not valid')).toThrow()
  })
const topic = (id: string) => course.find((t) => t.id === id)!
const value = (id: string, a: Args) => run(topic(id), a).answer
test('recursion and memoization agree with tables at every supported size', () => {
  for (const id of ['factorial', 'fib', 'stairs'])
    for (let i = 0; i <= 12; i++) {
      const plain = calls(id, i, false),
        memo = calls(id, i, true)
      expect(plain.result).toBe(value(id, [i]))
      expect(memo.result).toBe(plain.result)
      expect(memo.operations).toBeLessThanOrEqual(plain.operations)
    }
  expect(() => value('factorial', [13])).toThrow()
  expect(() => value('dag', [[1, 0], 2])).toThrow()
  expect(() => value('coins', [[0, 1], 3])).toThrow()
  expect(value('heads', [[100, 100, 100, 100, 100, 100], 6])).toBe(1000000)
  expect(value('paths', [Array(36).fill(1), 6])).toBe(252)
  expect(value('matrix', [Array(10).fill(99)])).toBe(8 * 99 ** 3)
  expect(value('digit', [999999])).toBe(9 ** 6)
  expect(value('cherry', [Array(20).fill(99), 4])).toBe(990)
  expect(modules.every((_, i) => course.some((t) => t.module === i))).toBe(true)
})
test('seeded subset enumeration and grid path checks', () => {
  let seed = 123
  function random(n: number) {
    seed = (seed * 16807) % 2147483647
    return seed % n
  }
  for (let r = 0; r < 100; r++) {
    const a = Array.from({ length: random(8) }, () => random(8))
    const w = a.map(() => random(5) + 1),
      cap = random(9)
    let houses = 0,
      bag = 0,
      lis = 0
    for (let m = 0; m < 1 << a.length; m++) {
      const b = a.filter((_, i) => (m >> i) & 1)
      const sum = b.reduce((s, n) => s + n, 0)
      if (!(m & (m << 1))) houses = Math.max(houses, sum)
      if (w.reduce((s, n, i) => s + ((m >> i) & 1 ? n : 0), 0) <= cap) bag = Math.max(bag, sum)
      if (b.every((x, i) => !i || x > b[i - 1])) lis = Math.max(lis, b.length)
    }
    expect(value('houses', [a])).toBe(houses)
    expect(value('bag', [w, a, cap])).toBe(bag)
    expect(value('lis', [a])).toBe(lis)
    const grid = Array.from({ length: 12 }, () => random(6) - 1)
    function paths(i: number): number[] {
      if (grid[i] < 0) return []
      if (i === 11) return [grid[i]]
      return [...(i % 4 < 3 ? paths(i + 1) : []), ...(i < 8 ? paths(i + 4) : [])].map((v) => grid[i] + v)
    }
    const all = paths(0)
    expect(value('paths', [grid, 4])).toBe(all.length)
    expect(value('path-cost', [grid, 4])).toBe(all.length ? Math.min(...all) : -1)
  }
})
test('mastery needs delayed recall and concept evidence, assisted attempts reset spacing', () => {
  const p = course[0]
  let s = grade(initial, p, true, false, day)
  expect(recommend(s, day)).toBe(course[1])
  expect(info(s, p).level).toBe(4)
  expect(grade(s, p, true, false, day + 1).events).toEqual(s.events)
  for (const [when, due] of [
    [2, 5],
    [5, 12],
    [12, 26],
    [26, 56],
  ]) {
    s = grade(s, p, true, false, day * when)
    expect(info(s, p).due).toBe(due * day)
  }
  expect(info(s, p).level).toBe(4)
  for (const skill of ['state', 'recurrence', 'prediction', 'base', 'pattern'] as const)
    s = record(s, p, skill)
  expect(info(s, p).level).toBe(5)
  expect(info(grade(s, p, true, true, 30 * day), p).due).toBe(31 * day)
  expect(info(initial, p).level).toBe(0)
})
test('diagonal lab adds one option without changing the coding contract', () => {
  const p = topic('paths')
  expect(run(p, [[1, 1, 1, 1], 2], true).answer).toBe(3)
  expect(run(p, [[1, 1, 1, 1], 2]).answer).toBe(2)
  expect(run(topic('path-cost'), [[5, -1, -1, 2], 2], true).answer).toBe(7)
  expect(run(topic('path-cost'), [[5, -1, -1, 2], 2]).path.size).toBe(0)
})

test('each mask selects distinct indices, including repeated zeroes', () => {
  for (let code = 0; code < 121; code++) {
    const a: number[] = []
    for (let x = code; x; x = Math.floor((x - 1) / 3)) a.push((x - 1) % 3)
    const sums: number[] = []
    for (let m = 0; m < 1 << a.length; m++)
      sums.push(a.reduce((s, v, i) => s + ((m >> i) & 1 ? v : 0), 0))
    const total = a.reduce((s, x) => s + x, 0)
    expect(value('partition', [a])).toBe(Number(sums.includes(total / 2)))
    for (let t = 0; t <= total + 1; t++) {
      const count = sums.filter((x) => x === t).length
      expect(value('subset', [a, t])).toBe(Number(count > 0))
      expect(value('count-subsets', [a, t])).toBe(count)
      for (const target of [t, -t])
        expect(value('target-sum', [a, target])).toBe(
          sums.filter((x) => 2 * x - total === target).length,
        )
    }
  }
  expect(value('count-subsets', [Array(8).fill(0), 0])).toBe(256)
  expect(value('target-sum', [[15, 15], -30])).toBe(1)
  expect(() => value('target-sum', [[0], -31])).toThrow()
  expect(() => value('partition', [[15, 16]])).toThrow()
  expect(() => value('subset', [[0], 16])).toThrow()
  expect(() => value('count-subsets', [Array(9).fill(0), 0])).toThrow()
})

test('trading DP agrees with exhaustive legal moves on short price histories', () => {
  function best(a: number[], k: number, cooldown: number, fee: number) {
    let profit = 0
    function play(day: number, cash: number, held: boolean, sold: number) {
      if (day >= a.length || sold === k) {
        if (!held) profit = Math.max(profit, cash)
        return
      }
      play(day + 1, cash, held, sold)
      if (held) play(day + 1 + cooldown, cash + a[day] - fee, false, sold + 1)
      else play(day + 1, cash - a[day], true, sold)
    }
    play(0, 0, false, 0)
    return profit
  }
  for (let code = 0; code < 511; code++) {
    const a: number[] = []
    for (let x = code; x; x = Math.floor((x - 1) / 2)) a.push((x - 1) % 2 ? 5 : 0)
    expect(value('stock', [a, 2])).toBe(best(a, 4, 0, 2))
    expect(value('cooldown', [a])).toBe(best(a, 4, 1, 0))
    for (let k = 0; k <= 4; k++) expect(value('stock-k', [a, k])).toBe(best(a, k, 0, 0))
  }
  expect(() => value('stock-k', [[2, 5], 5])).toThrow()
})
test('top-down grid calls match tables for every 3x3 wall pattern and the largest open board', () => {
  for (const id of ['paths', 'path-cost']) {
    for (let m = 0; m <= 512; m++) {
      const grid =
        m === 512 ? Array(36).fill(2) : Array.from({ length: 9 }, (_, i) => (m & (1 << i) ? -1 : i))
      const cols = m === 512 ? 6 : 3
      const table = value(id, [grid, cols])
      const plain = gridCalls(id, grid, cols, false)
      const memo = gridCalls(id, grid, cols, true)
      expect(plain.result).toBe(table)
      expect(memo.result).toBe(table)
      expect(memo.operations).toBeLessThanOrEqual(plain.operations)
      expect(memo.unique + memo.hits).toBe(memo.nodes.length)
      for (const node of memo.nodes.filter((v) => v.hit))
        expect(memo.events[node.enter].cache[node.arg]).toBe(node.result)
    }
  }
  expect(() => gridCalls('paths', [], 3, true)).toThrow()
  expect(() => gridCalls('paths', [1, 2, 3], 2, true)).toThrow()
})
test('fresh public practice cases extend every contract without duplicate samples', () => {
  let seed = 19
  for (const p of course) {
    const cases = practiceInputs(p, () => (seed = (seed * 16807) % 2147483647) / 2147483647)
    expect(cases.length).toBe(p.examples.length + 6)
    expect(new Set(cases.map((v) => JSON.stringify(v))).size).toBe(cases.length)
    for (const a of cases) expect(Number.isSafeInteger(run(p, a).answer)).toBe(true)
  }
  expect(practiceInputs(course[0], () => 0).length).toBeLessThanOrEqual(course[0].examples.length + 1)
})
test('reject broken checkpoints and preserve a corrected first attempt', () => {
  expect(readRound('bad')).toEqual(readRound())
  expect(
    readRound(JSON.stringify({ v: 1, round: 0, index: 0, score: 0, choice: 0, used: true })).used,
  ).toBe(true)
  expect(readInterview('null')).toBeUndefined()
  expect(
    readInterview(JSON.stringify({ v: 1, id: 'unknown', start: 100, duration: 30 })),
  ).toBeUndefined()
  expect(readInterview(JSON.stringify({ v: 1, id: 'paths', start: 100, duration: 30 }))?.topic.id).toBe(
    'paths',
  )
})
