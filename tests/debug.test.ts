import { test, expect } from 'vitest'
import { instrument } from '../lib/debug'
import { java } from '../lib/java'
import { javascript } from '../lib/javascript'
import { catalog } from '../lib/catalog'
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core'
import variant from '@jitl/quickjs-singlefile-cjs-release-sync'

test('all reference drafts can be instrumented', async () => {
  const vm = await newQuickJSWASMModuleFromVariant(variant)
  for (const p of catalog) {
    try {
      expect(instrument(java(p), false).sites.length).toBeGreaterThan(0)
      const draft = instrument(javascript(p), true)
      for (const [args, expected] of p.cases) {
        const deadline = Date.now() + 400
        const output = vm.evalCode(
          '"use strict";function __aaTraceEmit(){};' +
            draft.code +
            '\n;JSON.stringify(solve(...' +
            JSON.stringify(args) +
            '))',
          { memoryLimitBytes: 16000000, shouldInterrupt: () => Date.now() > deadline },
        )
        expect(output).toEqual(JSON.stringify(expected))
      }
    } catch (e) {
      throw Error(p.title + ' ' + String(e))
    }
  }
})
test('watches are scoped to the current loop and original lines', () => {
  for (const [js, code] of [
    [true, 'function solve(a){\nlet x=0;\nfor(let i=0;i<a.length;i++) x+=a[i];\nreturn x;}'],
    [false, 'static int solve(int[] a){\nint x=0;\nfor(int i=0;i<a.length;i++) x+=a[i];\nreturn x;}'],
  ] as const) {
    const { sites } = instrument(code, js)
    expect(sites.map((x) => x.line)).toEqual([2, 3, 3, 4])
    expect(sites[2].names).toEqual(['a', 'x', 'i'])
    expect(sites[3].names).toEqual(['a', 'x'])
  }
})
