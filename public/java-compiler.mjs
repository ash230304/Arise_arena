import { TraceJVMCompiler } from '/api/java-assets/browser-client.js'
const base = '/api/java-assets'
const compiler = new TraceJVMCompiler({
  assets: { baseUrl: base + '/compiler' },
  platformArchiveUrl: base + '/profiles/core/jdk23.jar',
})
self.onmessage = async ({ data }) => {
  try {
    await compiler.initialize()
    self.postMessage({ phase: 'compiling' })
    const compiled = await compiler.compile({ sources: [{ path: 'Main.java', content: data.code }] })
    if (!compiled.program)
      return self.postMessage({
        compilation: (compiled.stderr || JSON.stringify(compiled.diagnostics)).slice(0, 3000),
      })
    self.postMessage({ program: compiled.program })
  } catch (e) {
    self.postMessage({ error: 'Java compiler unavailable. ' + String(e).slice(0, 300) })
  }
}
