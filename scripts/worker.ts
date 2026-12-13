import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core'
import variant from '@jitl/quickjs-singlefile-cjs-release-sync'
self.onmessage = async ({ data }) => {
  try {
    const wasm = await newQuickJSWASMModuleFromVariant(variant)
    const results = []
    for (const args of data.args) {
      const ctx = wasm.newContext()
      ctx.runtime.setMemoryLimit(16 * 1024 * 1024)
      ctx.runtime.setMaxStackSize(512 * 1024)
      if (data.debug) {
        let count = 0
        const emit = ctx.newFunction('__aaTraceEmit', (value) => {
          if (count++ > 150 || ctx.typeof(value) !== 'string') return
          const trace = ctx.getString(value)
          if (trace.length <= 12000) self.postMessage({ trace })
        })
        ctx.setProp(ctx.global, '__aaTraceEmit', emit)
        emit.dispose()
      }
      const end = Date.now() + 400
      ctx.runtime.setInterruptHandler(() => Date.now() > end)
      const result = ctx.evalCode(
        '"use strict";\n' + data.code + '\n;JSON.stringify(solve(...' + JSON.stringify(args) + '))',
      )
      if (result.error) throw Error(ctx.dump(result.error).message)
      const raw = ctx.dump(result.value)
      if (typeof raw !== 'string' || raw.length > 16000) throw Error('Return a JSON value under 16 KB.')
      results.push(JSON.parse(raw))
      result.value.dispose()
      ctx.dispose()
    }
    self.postMessage({ results })
  } catch (e) {
    self.postMessage({ error: String(e) })
  }
}
