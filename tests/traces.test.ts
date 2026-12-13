import { expect, test } from 'vitest'
import { algorithms, Kind, parseInput, trace } from '../lib/traces'
import { catalog } from '../lib/catalog'
import { hidden } from '../lib/private'
test.each(algorithms)('$name frames have valid pointers, code and predictions', (a) => {
  const frames = trace(a.slug, a.values, a.parameter)
  expect(frames.some((f) => f.quiz)).toBe(true)
  for (const f of frames) {
    expect(a.code[f.line]).toBeTruthy()
    expect([...f.order].sort((a, b) => a - b)).toEqual(a.values.map((_, i) => i))
    for (const p of Object.values(f.pointers)) expect(p >= 0 && p < a.values.length).toBe(true)
    if (f.quiz) expect(f.quiz.choices).toContain(f.quiz.answer)
  }
})
test('traces agree with catalog examples and private expected results', () => {
  for (const a of algorithms) {
    if (a.problem === null) continue
    for (const [[nums, k], expected] of [...catalog[a.problem].cases, ...hidden[a.problem]]) {
      const last = trace(a.slug, nums as number[], k as number).at(-1)
      expect(last?.result).toEqual(expected)
    }
  }
})
test('all outcomes on short arrays including negatives and duplicates', () => {
  const run = (kind: Kind, arr: number[], k?: number) => trace(kind, arr, k).at(-1)!.result
  for (let n = 1; n <= 5; n++)
    for (let mask = 0; mask < 3 ** n; mask++) {
      const arr = Array.from({ length: n }, (_, i) => (Math.floor(mask / 3 ** i) % 3) - 1)
      const copy = [...arr]
      expect(run('reverse-array', arr)).toEqual([...arr].reverse())
      expect(run('bubble-sort', arr)).toEqual([...arr].sort((a, b) => a - b))
      const sorted = [...new Set(arr)].sort((a, b) => a - b)
      for (const target of [-2, -1, 0, 1, 2]) {
        expect(run('binary-search', sorted, target)).toBe(sorted.indexOf(target))
        const found = run('two-sum', arr, target) as number[]
        const possible = arr.some((v, i) => arr.slice(i + 1).includes(target - v))
        expect(found.length).toBe(possible ? 2 : 0)
        if (possible) {
          expect(found[0]).toBeLessThan(found[1])
          expect(arr[found[0]] + arr[found[1]]).toBe(target)
        }
      }
      for (let k = 1; k <= n; k++)
        expect(run('sliding-window', arr, k)).toEqual(
          arr.slice(k - 1).map((_, i) => Math.max(...arr.slice(i, i + k))),
        )
      expect(arr).toEqual(copy)
    }
})
test('reject malformed input and invalid assumptions', () => {
  for (const bad of ['', '1,', '1,,3', '2.5', '[3,4', '1,100', '1,2,3,4,5,6,7,8,9,10,11'])
    expect(() => parseInput('reverse-array', bad, '')).toThrow()
  expect(() => parseInput('binary-search', '1,3,2', '0')).toThrow()
  expect(() => parseInput('binary-search', '2,2', '2')).toThrow()
  expect(() => parseInput('two-sum', '1,2', '')).toThrow()
  expect(() => parseInput('sliding-window', '2,4', '3')).toThrow()
  expect(parseInput('sliding-window', '[-2, 0, -1]', '1')).toEqual({ values: [-2, 0, -1], parameter: 1 })
})
