import { expect, test } from 'vitest'
import { catalog } from '../lib/catalog'
import { checkExamples } from '../lib/browser-java'
import { customCase } from '../lib/custom-case'
import { harness, java } from '../lib/java'
test('all examples satisfy custom test contracts and preserve return types', () => {
  for (const p of catalog) {
    for (const example of p.cases) expect(customCase(p, example)).toEqual(example)
    const actual = p.cases.map((c) => JSON.stringify(c[1]))
    expect(checkExamples(p.cases, actual).ok).toBe(true)
    expect(checkExamples(p.cases, [...actual, '0']).ok).toBe(false)
    expect(checkExamples(p.cases, []).ok).toBe(false)
  }
})
test('custom tests catch malformed arguments before execution', () => {
  expect(() => customCase(catalog[2], [[['2']], []])).toThrow()
  expect(() => customCase(catalog[2], [[[1, 2]], false])).toThrow()
  expect(() => customCase(catalog[17], [[[1], 1], true])).toThrow()
  expect(() => customCase(catalog[24], [[[1, 2], 3], []])).toThrow()
  expect(() => customCase(catalog[12], [[['a|b']], 'a'])).toThrow()
})
test('browser harness uses virtual arguments and hosted harness still uses stdin', () => {
  const p = catalog[2],
    code = java(p)
  expect(harness(p, code, true)).toContain('new StringReader(args[0])')
  expect(harness(p, code)).toContain('new InputStreamReader(System.in)')
})
