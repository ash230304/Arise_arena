import { test, expect } from 'vitest'
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core'
import variant from '@jitl/quickjs-singlefile-cjs-release-sync'
import {
  checks,
  patterns,
  questionOrder,
  optionsFor,
  patternId,
  transfer,
  recordAnswer,
  needsReview,
  done,
} from '../lib/patterns'
import { initial, stats } from '../lib/progress'

test('all 40 drills have distinct choices, explanations and reasoning checks', () => {
  expect(new Set(questionOrder).size).toBe(40)
  for (const n of questionOrder) {
    const id = patternId(n)
    expect(optionsFor(n)).toContain(id)
    expect(new Set(optionsFor(n)).size).toBe(3)
    for (const k of optionsFor(n)) expect(patterns[k].idea).toBeTruthy()
    expect(checks[id][0]).not.toEqual(transfer[id][1])
    expect(patterns[id].frames.length).toBeGreaterThanOrEqual(3)
  }
})
test('only the completed drill awards XP, independently from its variation', () => {
  let s = recordAnswer(initial, 0, false, false)
  expect(needsReview(s, 0)).toBe(true)
  s = recordAnswer(s, 0, true, false)
  expect(stats(s).xp).toBe(0)
  s = recordAnswer(s, 0, true, true)
  expect(done(s, 0)).toBe(true)
  expect(stats(recordAnswer(s, 0, true, true)).xp).toBe(10)
  expect(stats(recordAnswer(s, 20, true, true)).xp).toBe(20)
  expect(s.reviews).toEqual({})
})

const examples: [string, unknown][] = [
  ['[1,3,5,7,12],10', [1, 3]],
  ['[4,1,4],8', [0, 2]],
  ['[-4,-1,-2],2', -3],
  ['[2,3,1,1],5', 3],
  ['[4,-1,3],[[1,2],[0,0]]', [2, 4]],
  ['(()=>{const a={};a.next=a;return a})()', true],
  ['"([)]"', false],
  ['[5,2,4,6]', [3, 2, 3, -1]],
  ['[5,2,4,1],3', [5, 4]],
  ['[0,0],0', 3],
  ['[3,2,4],2', 5],
  ['[4,5,4]', 8],
  [
    '["A","B","C"],2',
    [
      ['A', 'B'],
      ['A', 'C'],
      ['B', 'C'],
    ],
  ],
  ['[[1,2],[3],[3],[]],0', [0, 1, 1, 2]],
  ['[[[1,9],[2,2]],[],[[1,2]]],0', [0, 4, 2]],
  ['[[2],[2],[]]', [0, 1, 2]],
  ['4,[["join",0,1],["join",2,3],["same",0,3],["join",1,2],["same",0,3]]', [false, true]],
  ['["car","cat"],"ca"', true],
  ['4,[[1,2,3],[2,3,2]]', [0, 3, 5, 2]],
  ['[5,1,8,3],2', [1, 5, 5]],
]
test('all JavaScript templates run in QuickJS and match their example outputs', async () => {
  const vm = await newQuickJSWASMModuleFromVariant(variant)
  expect(examples).toHaveLength(patterns.length)
  for (const [i, [args, want]] of examples.entries()) {
    const deadline = Date.now() + 400
    const output = vm.evalCode(patterns[i].template + '\n;JSON.stringify(solve(' + args + '))', {
      memoryLimitBytes: 16000000,
      shouldInterrupt: () => Date.now() > deadline,
    })
    expect(JSON.parse(String(output)), patterns[i].name).toEqual(want)
  }
})

import { catalog } from '../lib/catalog'
import { recognition } from '../lib/recognition'
test('each Gym exercise compares its target with two distinct alternatives', () => {
  for (const p of catalog) {
    const choices = recognition(p)
    expect(new Set(choices.map((x) => x.name)).size, p.title).toBe(3)
    expect(choices.find((x) => x.name === p.pattern)?.reason).toBe(p.why)
  }
})
