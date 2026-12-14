import type { Case, Problem } from './catalog'
import { harness, stdin } from './java'
import { Failure } from './server'
export async function execute(
  p: Pick<Problem, 'i' | 'sig'>,
  code: string,
  cases: Case[],
  privateRun: boolean,
) {
  const base = process.env.JUDGE0_URL!
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (process.env.JUDGE0_TOKEN) headers['X-Auth-Token'] = process.env.JUDGE0_TOKEN
  const signal = AbortSignal.timeout(22000)
  async function request(path: string, body?: object) {
    const r = await fetch(base.replace(/\/$/, '') + '/submissions' + path, {
      method: body ? 'POST' : 'GET',
      headers,
      body: JSON.stringify(body),
      signal,
      cache: 'no-store',
      redirect: 'error',
    })
    if (!r.ok)
      throw new Failure(503, 'Java execution unavailable. Check provider capacity and configuration.')
    return r.json()
  }
  const { token } = await request('?base64_encoded=false&wait=false', {
    language_id: Number(process.env.JUDGE0_JAVA_ID || 62),
    source_code: harness(p, code),
    stdin: stdin(cases),
    cpu_time_limit: 3,
    wall_time_limit: 7,
    memory_limit: 512000,
    max_file_size: 1024,
    enable_network: false,
  })
  if (!token) throw new Failure(503, 'Judge unavailable.')
  for (let i = 0; i < 25; i++) {
    await new Promise((r) => setTimeout(r, 600))
    const data = await request(
      '/' + encodeURIComponent(token) + '?fields=status,stdout,compile_output,time,memory',
    )
    const status = data.status.id
    if (status <= 2) continue
    if (status === 13) throw new Failure(503, 'Judge unavailable.')
    if (status === 6)
      return {
        ok: false,
        message:
          'Compilation failed. Check your signature and punctuation.\n' +
          String(data.compile_output).slice(0, 1600),
      }
    if (status !== 3)
      return {
        ok: false,
        message:
          status === 5
            ? 'Time limit exceeded. Does each loop advance?'
            : 'Execution failed. Check boundaries and null values.',
      }
    const expected = cases.map(([, v]) => '=' + (typeof v === 'string' ? v : JSON.stringify(v)))
    const actual = String(data.stdout ?? '')
      .replaceAll('\r', '')
      .replace(/\n$/, '')
      .split('\n')
    const ok = JSON.stringify(expected) === JSON.stringify(actual)
    const result = ok ? (privateRun ? 'Verified · All tests passed' : 'Examples passed') : 'Wrong answer'
    return {
      ok,
      message:
        result +
        ' · ' +
        (data.time ?? '—') +
        ' s · ' +
        (data.memory ?? '—') +
        ' KB' +
        (privateRun
          ? ''
          : '\n' +
            expected
              .map((x, i) => 'Expected ' + x.slice(1) + ' · Received ' + (actual[i] ?? '').slice(1, 500))
              .join('\n')),
    }
  }
  throw new Failure(504, 'Judge response timed out.')
}
