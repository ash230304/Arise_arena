import type { Case, Problem } from './catalog'
import { harness, stdin } from './java'

export type Verdict = { ok: boolean; message: string; verified?: boolean }
export function checkExamples(cases: Case[], actual: string[], elapsed?: number) {
  const matches = cases.map(([, v], i) => JSON.stringify(v) === actual[i])
  const count = matches.filter(Boolean).length
  const ok = count === cases.length && actual.length === count
  const summary =
    (ok ? 'All tests passed' : 'Wrong answer') +
    ' · ' +
    count +
    '/' +
    cases.length +
    (elapsed !== undefined ? ' · ' + Math.round(elapsed) + ' ms' : '')
  const details = cases.map(([args, expected], i) =>
    [
      (matches[i] ? '✓' : '✗') + ' Case ' + (i + 1) + '   ' + JSON.stringify(args),
      'Expected  ' + JSON.stringify(expected),
      'Received  ' + (actual[i] ?? 'Missing return value'),
    ].join('\n'),
  )
  return { ok, message: ['Local practice · ' + summary, ...details].join('\n\n') }
}

export function javaPractice(
  p: Pick<Problem, 'i' | 'sig'>,
  code: string,
  cases: Case[],
  status: (text: string) => void,
  signal: AbortSignal,
  record?: (raw: string) => void,
): Promise<Verdict> {
  const source = harness(p, code, true)
  const prefix = harness(p, '__ARENA_EDITOR__', true).split('__ARENA_EDITOR__')[0].split('\n').length - 1
  const diagnostic = (s: string) =>
    s.replace(/Main\.java:(\d+)/g, (_, line) => 'Editor line ' + Math.max(1, Number(line) - prefix))
  return new Promise((resolve, reject) => {
    const compiler = new Worker('/java-compiler.mjs', { type: 'module' })
    let runner: Worker | undefined
    let timer: ReturnType<typeof setTimeout>
    const stop = () => {
      clearTimeout(timer)
      compiler.terminate()
      runner?.terminate()
      signal.removeEventListener('abort', cancel)
    }
    function fail(reason: string) {
      stop()
      reject(Error(reason))
    }
    function finish(v: Verdict) {
      stop()
      resolve(v)
    }
    function cancel() {
      fail('Run stopped.')
    }
    function deadline(ms: number, reason: string) {
      clearTimeout(timer)
      timer = setTimeout(() => fail(reason), ms)
    }
    signal.addEventListener('abort', cancel, { once: true })
    if (signal.aborted) return cancel()
    status('Loading Java 23 in this browser…')
    deadline(25000, 'Java compiler timed out. Retry or use a browser with WebAssembly GC support.')
    compiler.onerror = () =>
      fail('Could not load the local Java compiler. Run npm run java:setup and reload.')
    compiler.onmessage = ({ data }) => {
      if (data.error) return fail(data.error)
      if (data.phase) return status('Compiling Main.java…')
      if (data.compilation)
        return finish({ ok: false, message: 'Compilation failed\n' + diagnostic(data.compilation) })
      compiler.terminate()
      status('Starting the Java sandbox…')
      deadline(15000, 'Java runtime took too long to start.')
      try {
        const vm = new Worker('/java-worker.mjs', { type: 'module' })
        runner = vm
        let started = performance.now()
        vm.onerror = () => fail('Java runtime failed. Please retry.')
        vm.onmessage = ({ data: result }) => {
          if (typeof result.trace === 'string') {
            record?.(result.trace)
            return
          }
          if (result.error) return fail(result.error)
          if (result.phase) {
            status('Running ' + cases.length + ' test case' + (cases.length === 1 ? '' : 's') + '…')
            started = performance.now()
            deadline(4000, 'Time limit exceeded. Check loop conditions and recursive base cases.')
            return
          }
          if (result.status !== 'completed')
            return finish({
              ok: false,
              message:
                'Runtime error\n' +
                diagnostic(
                  result.stderr?.split('at Main.main(')[0].trim() ||
                    'Check array bounds and null references.',
                ),
            })
          const lines = String(result.stdout).replaceAll('\r', '').replace(/\n$/, '').split('\n')
          const actual = lines
            .filter((line) => line.startsWith('='))
            .map((line, i) =>
              typeof cases[i]?.[1] === 'string' ? JSON.stringify(line.slice(1)) : line.slice(1),
            )
          const logs = lines.filter((line) => !line.startsWith('=')).join('\n')
          const verdict = checkExamples(cases, actual, performance.now() - started)
          if (logs || result.stderr)
            verdict.message += '\n\nConsole output\n' + logs + '\n' + result.stderr
          finish(verdict)
        }
        vm.postMessage({ debug: !!record, program: data.program, args: [stdin(cases)] })
      } catch {
        fail('Java worker could not start.')
      }
    }
    compiler.postMessage({ code: source })
  })
}
