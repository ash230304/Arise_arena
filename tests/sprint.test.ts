import { test, expect } from 'vitest'
import { initial, stats, type State } from '../lib/progress'
import {
  advanceRun,
  duePuzzles,
  gradeRun,
  mismatch,
  newRun,
  puzzle,
  readRun,
  storeRun,
  sprintWeek,
} from '../lib/sprint'
import { topics } from '../lib/catalog'

const now = new Date(2026, 11, 13, 18).getTime()
test('every generated puzzle is selectable, deterministic and fits a synced snapshot', () => {
  for (let id = 0; id < topics.length * 2; id++)
    for (let seed = 0; seed < 40; seed++) {
      const q = puzzle(id, now + seed * 3000)
      expect(puzzle(id, now + seed * 3000)).toEqual(q)
      for (const answer of [q.answer, ...(q.alternatives ?? [])]) {
        expect(new Set(answer).size).toBe(answer.length)
        expect(answer.every((i) => !!q.labels[i])).toBe(true)
        expect(mismatch(q, answer)).toBe(q.answer.length)
      }
      const deck = [id, ...Array.from({ length: 4 }, (_, i) => (id + 1 + i) % 22)]
      const state = storeRun(initial, {
        i: 0,
        deck,
        seed: now + seed * 3000,
        grades: '',
        help: 2,
        picks: q.answer,
        wrongAt: 1,
      })
      expect(state.prefs.summitRun.length).toBeLessThanOrEqual(160)
      expect(readRun(state)?.picks).toEqual(q.answer)
    }
  expect(readRun({ ...initial, prefs: { summitRun: 'invalid' } })).toBeNull()
})
test('pairs, windows, search, traversal, scheduling and minimum coin solutions hold over fresh inputs', () => {
  for (let seed = 0; seed < 100; seed++) {
    const get = (id: number) => puzzle(id, now + seed * 8701)
    const pair = get(0),
      nums = pair.labels.map(Number),
      target = Number(pair.task.match(/\d+/)?.[0])
    expect(nums[pair.answer[0]] + nums[pair.answer[1]]).toBe(target)
    expect(nums.flatMap((x, i) => nums.slice(i + 1).filter((y) => x + y === target))).toHaveLength(1)
    const w = get(1)
    const spans = w.labels
      .flatMap((_, i) => w.labels.slice(i).map((_, j) => w.labels.slice(i, i + j + 1)))
      .filter((v) => new Set(v).size === v.length)
    expect(Math.max(...spans.map((x) => x.length))).toBe(w.answer.length)
    const binary = get(4)
    expect(binary.labels[binary.answer.at(-1)!]).toBe(binary.task.match(/\d+/)?.[0])
    const sub = get(5)
    expect(sub.answer.reduce((n, i) => n + Number(sub.labels[i]), 0)).toBe(
      Number(sub.task.match(/\d+/)?.[0]),
    )
    const bfs = get(8),
      queue = [0],
      visited = new Set([0])
    for (const u of queue) {
      const neighbors = bfs
        .edges!.filter((e) => e.includes(u))
        .flat()
        .filter((v) => !visited.has(v))
        .sort((a, b) => bfs.labels[a].localeCompare(bfs.labels[b]))
      for (const v of neighbors) {
        visited.add(v)
        queue.push(v)
      }
    }
    expect(bfs.answer).toEqual(queue)
    const meeting = get(9)
    const chosen = meeting.answer.map((i) => meeting.labels[i].split(' – ').map(Number))
    expect(chosen.every(([x], i) => !i || chosen[i - 1][1] <= x)).toBe(true)
    const dp = get(10)
    expect(dp.labels[dp.answer[0]]).toBe('2')
  }
})
test('wrong moves preserve the longest valid prefix, then schedule a fresh review', () => {
  const r = newRun(initial, 3, 6, now)
  const wrong = gradeRun(initial, { ...r, picks: [3, 4, 1, 0, 2] }, false, now)
  const retry = readRun(wrong)!
  expect(retry.picks).toEqual([3])
  expect(retry.wrongAt).toBe(1)
  const recovered = gradeRun(wrong, { ...retry, picks: [3, 1, 4, 0, 2] }, false, now)
  expect(readRun(recovered)?.grades).toBe('R')
  expect(duePuzzles(recovered, now)).toEqual([])
  const tomorrow = new Date(2026, 11, 14, 0).getTime()
  expect(duePuzzles(recovered, tomorrow)).toEqual([6])
  expect(newRun(recovered, 3, -1, tomorrow).deck[0]).toBe(6)
  expect(recovered.reviews).toEqual({})
})
test('mixed topics, no early spacing promotion, daily rewards and assisted practice', () => {
  function finish(s: State, time: number, reveal = false) {
    const start = newRun(s, 5, 0, time)
    expect(new Set(start.deck.map((x) => x % 11)).size).toBe(5)
    let next = storeRun(s, start)
    for (let i = 0; i < 5; i++) {
      const run = readRun(next)!
      next = gradeRun(next, { ...run, picks: puzzle(run.deck[i], run.seed).answer }, reveal, time)
      next = advanceRun(next, readRun(next)!, time)
    }
    return next
  }
  const example = finish(initial, now, true)
  expect(stats(example).xp).toBe(0)
  const pass = finish(example, now + 1)
  expect(stats(pass).xp).toBe(10)
  const again = finish(pass, now + 2)
  expect(stats(again).xp).toBe(10)
  expect(sprintWeek(again, now + 2).filter((x) => x.done)).toHaveLength(1)
  const solo = finish(initial, now)
  expect(finish(solo, now + 1).prefs['summit-0']).toBe(solo.prefs['summit-0'])
  expect(duePuzzles(solo, new Date(2026, 11, 14, 12).getTime())).not.toContain(0)
  expect(duePuzzles(solo, new Date(2026, 11, 15, 0).getTime())).toContain(0)
})

test('recall distinguishes scheduled returns from early repeats and first attempts', async () => {
  const { sprintReport } = await import('../lib/sprint')
  function practice(s: State, time: number, hint = false) {
    const r = newRun(s, 3, 17, time)
    expect(r.deck[0]).toBe(17)
    return gradeRun(s, { ...r, picks: puzzle(17, r.seed).answer, help: hint ? 1 : 0 }, false, time)
  }
  const first = practice(initial, now)
  const repeated = practice(first, now + 20)
  expect(sprintReport(repeated, now + 20).attempts).toBe(0)
  const later = now + 3 * 86400000
  const recalled = practice(repeated, later)
  expect(sprintReport(recalled, later).successes).toBe(1)
  expect(sprintReport(recalled, later).due).toBe(0)
  const assisted = practice(recalled, later + 5 * 86400000, true)
  expect(sprintReport(assisted, later + 5 * 86400000).rows[0].recall).toBe('IH')
})
