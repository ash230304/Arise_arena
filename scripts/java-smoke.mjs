// Use only public inputs in the browser.
import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
import { catalog } from '../lib/catalog.ts'
import { harness, java, stdin } from '../lib/java.ts'
import { instrument } from '../lib/debug.ts'
const debug = process.argv.includes('--debug')
const b = await chromium.launch({ channel: 'chrome' })
try {
  const p = await b.newPage()
  await p.goto(process.env.ARENA_URL || 'http://127.0.0.1:3177/')
  for (const ex of catalog) {
    const result = await p.evaluate(
      (data) =>
        new Promise((res, reject) => {
          let steps = 0
          const compiler = new Worker('/java-compiler.mjs', { type: 'module' })
          const worker = new Worker('/java-worker.mjs', { type: 'module' })
          const timer = setTimeout(() => finish({ error: 'timeout' }), 30000)
          function finish(value) {
            clearTimeout(timer)
            compiler.terminate()
            worker.terminate()
            if (value.error || value.compilation) reject(Error(value.error || value.compilation))
            else res({ ...value, steps })
          }
          compiler.onmessage = (e) => {
            if (e.data.program)
              worker.postMessage({ debug: data.debug, args: data.args, program: e.data.program })
            else if (!e.data.phase) finish(e.data)
          }
          worker.onmessage = (e) => {
            if (e.data.trace) steps++
            else if (!e.data.phase) finish(e.data)
          }
          worker.onerror = compiler.onerror = (e) => finish({ error: e.message || 'Worker failed' })
          compiler.postMessage(data)
        }),
      {
        debug,
        code: harness(ex, debug ? instrument(java(ex), false).code : java(ex), true),
        args: [stdin(ex.cases)],
      },
    )
    if (debug) assert.ok(result.steps > 0, ex.title + ' missing steps')
    assert.equal(result.status, 'completed', result.stderr)
    assert.equal(
      result.stdout,
      ex.cases.map(([, v]) => '=' + (typeof v === 'string' ? v : JSON.stringify(v)) + '\n').join(''),
      ex.title,
    )
    console.log(ex.title, 'PASS')
  }
} finally {
  await b.close()
}
