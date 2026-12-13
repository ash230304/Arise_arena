import { expect, test } from 'vitest'
import { algorithms, trace } from '../lib/traces'
import { advancedTrace, advancedViz } from '../lib/advanced-traces'
import { catalog } from '../lib/catalog'
import { initial, stats } from '../lib/progress'
import { merge } from '../lib/merge'
import {
  advancedPrompt,
  basicPrompt,
  examplePrompt,
  kindId,
  practiceStatus,
  predictLink,
  recordPractice,
  rules,
  type Prompt,
} from '../lib/predictions'
function valid(p: Prompt, n: number) {
  expect(p.step).toBeGreaterThanOrEqual(0)
  expect(p.step).toBeLessThan(n)
  expect(p.choices).toContain(p.answer)
  expect(new Set(p.choices).size).toBe(p.choices.length)
  expect(p.choices.length).toBeGreaterThan(1)
  expect(p.reason).toBeTruthy()
}
test('each Gym exercise and bubble sort have working checks', () => {
  expect(rules.length).toBe(catalog.length + 1)
  rules.forEach(([wrong, safe], id) => {
    expect(wrong).not.toBe(safe)
    expect(predictLink(id)).toMatch(/^\/(coding-gym|visualizer)\/.+#predict$/)
    const basic = algorithms.find((a) => kindId(a.problem) === id)
    if (basic) {
      for (const values of [basic.values, [1]]) {
        const frames = trace(basic.slug, values, values.length === 1 ? 1 : basic.parameter)
        valid(basicPrompt(id, frames, 0), frames.length)
      }
    } else if (advancedViz.some((g) => g.modes.includes(id))) {
      for (const [args] of catalog[id].cases) {
        const run = advancedTrace(id, args)
        for (let t = 0; t < 4; t++) valid(advancedPrompt(id, run, t), run.frames.length)
      }
    } else valid(examplePrompt(id), 1)
  })
})
test('misses and retries preserve solve records, award once and merge newest verdicts', () => {
  const miss = recordPractice(initial, 4, false, 10)
  const pass = recordPractice(miss, 4, true, 20)
  const again = recordPractice(pass, 4, true, 40)
  expect(practiceStatus(miss, 4)).toBe('retry')
  expect(practiceStatus(pass, 4)).toBe('passed')
  expect(stats(again).xp).toBe(5)
  expect(again.reviews).toEqual({})
  expect(again.history).toEqual([])
  const other = recordPractice(recordPractice(initial, 4, true, 15), 4, false, 30)
  expect(practiceStatus(merge(initial, again, other).result, 4)).toBe('passed')
})

test('new prediction inputs agree with executable JavaScript references', async () => {
  const { examples } = await import('../lib/predictions')
  const { javascript } = await import('../lib/javascript')
  const { getQuickJS } = await import('quickjs-emscripten')
  const vm = await getQuickJS()
  for (const [id, [label, answer]] of Object.entries(examples)) {
    if (+id >= catalog.length) continue
    const input = label.includes(' → ')
      ? '[' + label.replaceAll(' → ', ',') + ']'
      : label.replaceAll('−', '-').replace(/(capacity|pos|[abkn]) = |groups |tables /g, '')
    const args = JSON.parse('[' + input + ']')
    const result = vm.evalCode(
      javascript(catalog[+id]) + '\nJSON.stringify(solve(...' + JSON.stringify(args) + '))',
    )
    expect(result, label).toBe(answer)
  }
})
