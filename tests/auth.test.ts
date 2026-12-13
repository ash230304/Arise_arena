import { afterEach, vi, expect, test } from 'vitest'
import { GET, POST } from '../app/api/account/route'
import { POST as admin } from '../app/api/admin/route'
import { initial } from '../lib/progress'
const id = '00000000-0000-0000-0000-000000000001'
function setup(invited = false, role = false, confirmed = true) {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://supabase.invalid')
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-only')
  vi.stubEnv('NEXT_PUBLIC_PRIVATE_BETA', 'true')
  const fetch = vi.fn(async (url: string, opts: RequestInit) => {
    const path = new URL(url).pathname
    if (path.endsWith('/auth/v1/user'))
      return Response.json({
        id,
        email: 'learner@example.org',
        email_confirmed_at: confirmed ? '2026-01-01' : null,
      })
    if (path.endsWith('/admins')) return Response.json(role ? [{ user_id: id }] : [])
    if (path.endsWith('/beta_invites'))
      return Response.json(invited ? [{ email: 'learner@example.org' }] : [])
    if (path.endsWith('/profiles') && opts.method === 'POST')
      return Response.json([{ revision: 1 }], { status: 201 })
    if (path.endsWith('/profiles')) return Response.json([{ practice: initial, revision: 1 }])
    if (path.endsWith('/xp_transactions')) return Response.json([{ amount: 15 }])
    return Response.json({}, { status: 400 })
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}
const request = (body?: unknown) =>
  new Request('http://localhost/', {
    method: body ? 'POST' : 'GET',
    headers: { authorization: 'Bearer example' },
    body: JSON.stringify(body),
  })
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})
test('unconfirmed identity rejected', async () => {
  setup(true, false, false)
  expect((await GET(request())).status).toBe(401)
})
test('unapproved identity rejected', async () => {
  setup()
  expect((await GET(request())).status).toBe(403)
})
test('invited learner has no admin authority', async () => {
  setup(true)
  expect((await admin(request({ email: 'a@example.org' }))).status).toBe(403)
})
test('verified ledger read separately', async () => {
  setup(true)
  expect(await (await GET(request())).json()).toEqual({
    state: initial,
    revision: 1,
    xp: 15,
    admin: false,
  })
})
test('profile writes bind to authenticated id and strip authority fields', async () => {
  const fetch = setup(true)
  expect(
    (
      await POST(
        request({ revision: 0, practice: { ...initial, id: 'somebody-else', admin: true, xp: 10000 } }),
      )
    ).status,
  ).toBe(200)
  expect(JSON.parse(String(fetch.mock.calls.at(-1)?.[1].body))).toMatchObject({
    id,
    practice: initial,
    revision: 1,
  })
  expect(String(fetch.mock.calls.at(-1)?.[1].body)).not.toContain('10000')
})
test('profile sync accepts the final advanced exercise and rejects IDs outside the catalog', async () => {
  setup(true)
  const practice = {
    ...initial,
    stars: [49],
    history: [
      {
        at: 1,
        i: 49,
        code: '',
        lang: 'Java',
        stage: 6,
        ok: true,
        verified: false,
        seconds: 10,
        message: '',
      },
    ],
  }
  expect((await POST(request({ revision: 0, practice }))).status).toBe(200)
  expect((await POST(request({ revision: 0, practice: { ...practice, stars: [50] } }))).status).toBe(400)
})
