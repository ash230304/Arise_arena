import { test, expect } from 'vitest'
import { callTrace, countRows, growth, memoryFrame, labPass, rush, bounds } from '../lib/foundations'
import { initial, stats } from '../lib/progress'

test('growth examples match the step counts at powers of two and odd sizes', () => {
  expect(growth.map((c) => c.value(8))).toEqual([1, 3, 8, 24, 64, 256])
  expect(growth.map((c) => c.value(17))).toEqual([1, 5, 17, 85, 289, 131072])
})
test('the loop diagrams match the pseudocode for every slider value', () => {
  for (let n = 2; n <= 12; n++) {
    const counts = []
    let j = 0
    for (let i = 0; i < n; i++) {
      const before = j
      while (j < Math.min(n, i + 2)) j++
      counts.push(j - before)
    }
    expect(countRows(1, n)).toEqual(counts)
    expect(countRows(0, n).reduce((a, b) => a + b, 0)).toBe((n * (n - 1)) / 2)
    expect(countRows(2, n)).toHaveLength(Math.ceil(Math.log2(n)))
  }
})
test('reference and copy modes use the displayed storage', () => {
  const shared = memoryFrame(false, 5, 1, 42),
    copy = memoryFrame(true, 5, 1, 42)
  expect(shared.a).toBe(shared.b)
  expect(shared.extra).toBe(0)
  expect(copy.a).not.toBe(copy.b)
  expect(copy.extra).toBe(5)
  expect(copy.a[1]).toBe(3)
  expect(copy.b[1]).toBe(42)
})
test('all traces have correct results, depth, call counts and isolated snapshots', () => {
  const fib = [0, 1, 1, 2, 3, 5, 8, 13, 21]
  for (let n = 0; n <= 8; n++) {
    for (const kind of [0, 1, 2]) {
      const frames = callTrace(kind, n)
      const last = frames.at(-1)!
      expect(frames[0].stack).toHaveLength(1)
      expect(frames[0].memo).toEqual({})
      expect(last.stack).toHaveLength(0)
      expect(last.result).toBe(kind ? fib[n] : (n * (n + 1)) / 2)
      expect(last.peak).toBe(kind ? Math.max(1, n) : n + 1)
      expect(last.calls).toBe(
        kind === 0 ? n + 1 : kind === 1 ? [1, 1, 3, 5, 9, 15, 25, 41, 67][n] : Math.max(1, 2 * n - 1),
      )
      expect(last.hits).toBe(kind === 2 ? Math.max(0, n - 3) : 0)
      for (const frame of frames) expect(frame.stack.length).toBeLessThanOrEqual(frame.peak)
    }
  }
  expect(() => callTrace(1, 90)).toThrow()
})
test('practice awards stay separate from coding progress and cannot repeat', () => {
  let s = labPass(initial, 0)
  for (const [i, q] of rush.entries()) {
    expect(bounds[q[2]]).toBeTruthy()
    expect(bounds[q[3]]).toBeTruthy()
    s = labPass(s, 4, i)
  }
  expect(stats(labPass(s, 4, 0)).xp).toBe(110)
  expect(s.reviews).toEqual({})
})
