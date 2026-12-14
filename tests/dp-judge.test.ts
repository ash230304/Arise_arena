import { vi, expect, test, afterEach } from 'vitest'
import { POST } from '../app/api/dp-judge/route'
const request = () =>
  new Request('http://localhost/api/dp-judge', {
    method: 'POST',
    headers: { Authorization: 'Bearer qa' },
    body: JSON.stringify({ problem: 'fib', code: 'static int solve(int n){return 0;}' }),
  })
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})
test('no provider means no submissions', async () => {
  vi.stubEnv('JUDGE0_URL', '')
  expect((await POST(request())).status).toBe(503)
})
test('private DP judge reserves quota and withholds generated inputs and stdout', async () => {
  vi.stubEnv('JUDGE0_URL', 'https://judge.invalid')
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://db.invalid')
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test')
  vi.stubEnv('NEXT_PUBLIC_PRIVATE_BETA', 'false')
  let quota = false
  let submitted = 0
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, opts: RequestInit) => {
      const path = new URL(url).pathname
      if (path.endsWith('/auth/v1/user'))
        return Response.json({ id: 'qa', email: 'qa@example.org', email_confirmed_at: '2026-01-01' })
      if (path.endsWith('/admins')) return Response.json([])
      if (path.endsWith('/reserve_run')) return Response.json(quota)
      if (path.endsWith('/submissions')) {
        const data = JSON.parse(String(opts.body))
        submitted = data.stdin.trim().split('\n').length
        expect(data.enable_network).toBe(false)
        return Response.json({ token: 'qa' })
      }
      return Response.json({ status: { id: 3 }, stdout: 'private-marker', time: 0.1, memory: 20 })
    }),
  )
  expect((await POST(request())).status).toBe(429)
  quota = true
  const res = await POST(request())
  expect(res.status).toBe(200)
  expect(submitted).toBe(14)
  const body = await res.json()
  expect(body.ok).toBe(false)
  expect(body.message).not.toContain('private-marker')
})
