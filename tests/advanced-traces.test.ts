import { test, expect } from 'vitest'
import { catalog } from '../lib/catalog'
import { advancedTrace, advancedViz, parseAdvanced, instructions } from '../lib/advanced-traces'
for (const id of advancedViz.flatMap((g) => g.modes)) {
  test(catalog[id].title + ' reproduces both examples', () => {
    for (const [args, answer] of catalog[id].cases) {
      const input = parseAdvanced(id, args.map(String))
      expect(input).toEqual(args)
      const trace = advancedTrace(id, input)
      expect(trace.result).toEqual(answer)
      for (const f of trace.frames) expect(instructions[id][f.line]).toBeTruthy()
    }
  })
}
test('loops, repeated choices, missing children and empty prefixes', () => {
  expect(advancedTrace(42, [[1]]).result).toBe(true)
  expect(advancedTrace(41, [[0]]).result).toBe(0)
  expect(advancedTrace(32, [[1, -1, 0], 0]).result).toBe(4)
  expect(advancedTrace(36, [[1, -1, 3], 4]).result).toBe(true)
  expect(advancedTrace(49, ['kitten', 'sitting']).result).toBe(3)
  expect(advancedTrace(49, ['abc', '']).result).toBe(3)
  expect(advancedTrace(48, [[], 3]).result).toBe(-1)
  expect(() => parseAdvanced(34, ['1,-1,4,3'])).toThrow()
  expect(() => parseAdvanced(40, ['0,1,0,0'])).toThrow()
  expect(() => parseAdvanced(32, ['1,2,3,4,5', '0'])).toThrow()
})
