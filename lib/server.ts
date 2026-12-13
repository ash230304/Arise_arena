import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
export class Failure extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}
export function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key || !url) throw new Failure(503, 'Account service unavailable.')
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
}
export async function identity(request: Request) {
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  if (!token) throw new Failure(401, 'Sign in to continue.')
  const db = database()
  const {
    data: { user },
  } = await db.auth.getUser(token)
  if (!user?.email || !user.email_confirmed_at) throw new Failure(401, 'Sign in with a verified email.')
  const { data } = await db.from('admins').select('user_id').eq('user_id', user.id).maybeSingle()
  const admin = !!data
  if (!admin && process.env.NEXT_PUBLIC_PRIVATE_BETA === 'true') {
    const { data } = await db
      .from('beta_invites')
      .select('email')
      .eq('email', user.email.toLowerCase())
      .maybeSingle()
    if (!data) throw new Failure(403, 'This email is not on the private beta list.')
  }
  return { db, id: user.id, admin }
}
export function endpoint(fn: (r: Request) => Promise<unknown>) {
  return async (r: Request) => {
    try {
      return Response.json(await fn(r), { headers: { 'Cache-Control': 'no-store' } })
    } catch (e) {
      if (e instanceof Failure) return Response.json({ error: e.message }, { status: e.status })
      if (e instanceof z.ZodError || e instanceof SyntaxError)
        return Response.json({ error: 'Invalid request.' }, { status: 400 })
      return Response.json({ error: 'Service unavailable. Try again later.' }, { status: 503 })
    }
  }
}
export async function read(r: Request, max = 100000) {
  const text = await r.text()
  if (text.length > max) throw new Failure(413, 'Data limit reached. Export your practice history.')
  return JSON.parse(text)
}
