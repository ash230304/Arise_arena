import { test, expect } from 'vitest'
import { catalog } from '../lib/catalog'
import { hidden } from '../lib/private'
import { javascript } from '../lib/javascript'
import { getQuickJS } from 'quickjs-emscripten'
test.each(catalog)('$title JavaScript reference', async (p) => {
  const wasm = await getQuickJS()
  expect(javascript(p, 'fill')).toContain('___')
  for (const [args, v] of [...p.cases, ...hidden[p.i]]) {
    const output = wasm.evalCode(
      javascript(p) + '\nJSON.stringify(solve(...' + JSON.stringify(args) + '))',
    )
    expect(output).toBe(JSON.stringify(v))
  }
})
