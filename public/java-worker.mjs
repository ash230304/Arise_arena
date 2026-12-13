// Each attempt gets a disposable JVM. No host ports or persistent storage.
import { TraceJVMEngine } from '/api/java-assets/runner-client.js'
const base = '/api/java-assets'
self.onmessage = async ({ data }) => {
  try {
    const runner = new TraceJVMEngine({
      assets: {
        runtimeProfileBaseUrls: { core: base + '/profiles/core' },
        wasmUrl: base + '/bjvm_main.wasm',
      },
      heapBytes: 64 * 1024 * 1024,
    })
    await runner.initialize()
    self.postMessage({ phase: 'running' })
    let size = 0
    const limit = (text) => {
      size += text.length
      if (size > 32768) {
        self.postMessage({ error: 'Output exceeded 32 KB. Check for repeated printing.' })
        self.close()
        throw Error('output limit')
      }
    }
    let pending = ''
    let traced = 0
    let traceSize = 0
    function debugOutput(text) {
      traceSize += text.length
      if (traceSize > 300000) {
        self.postMessage({ error: 'Dry run output limit reached.' })
        self.close()
        throw Error('Trace output limit')
      }
      pending += text
      if (pending.length > 32768) throw Error('Trace line too long')
      const lines = pending.split('\n')
      pending = lines.pop()
      for (const line of lines) {
        if (!line.startsWith('@@aa')) {
          limit(line)
          continue
        }
        if (traced++ > 150) continue
        const [id, ...values] = line.replace(/\r$/, '').slice(4).split('\t')
        self.postMessage({ trace: JSON.stringify([Number(id), values]) })
      }
    }
    const result = await runner.run({
      program: data.program,
      mainClass: 'Main',
      args: data.args,
      onStdout: limit,
      onStderr: data.debug ? debugOutput : limit,
    })
    self.postMessage({
      stdout: result.stdout.slice(0, 32768),
      stderr: (data.debug ? result.stderr.replace(/^@@aa.*\n?/gm, '') : result.stderr).slice(0, 2000),
      status: result.status,
    })
  } catch (e) {
    self.postMessage({ error: 'Java browser runtime unavailable. ' + String(e).slice(0, 300) })
  }
}
