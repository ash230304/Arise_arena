import { catalog } from '../../../lib/catalog'
import { identity, endpoint, read, Failure } from '../../../lib/server'
import { z } from 'zod'
const num = z.number().int().nonnegative()
const flag = z.boolean()
const state = z.object({
  prefs: z.record(z.string(), z.string().max(160)),
  drafts: z.record(z.string(), z.string().max(30000)),
  notes: z.record(z.string(), z.string().max(10000)),
  stars: z.array(num.max(catalog.length - 1)),
  events: z.record(z.string(), z.object({ xp: num, at: num })),
  history: z
    .array(
      z.object({
        at: num,
        i: num.max(catalog.length - 1),
        code: z.string().max(30000),
        lang: z.string(),
        stage: num.max(6),
        ok: flag,
        verified: flag,
        seconds: num,
        message: z.string().max(500),
      }),
    )
    .max(70),
  reviews: z.record(
    z.string(),
    z.object({ first: num, due: num, index: num.max(5), solo: flag, retained: flag }),
  ),
})
export const GET = endpoint(async (r) => {
  const { id, db, admin } = await identity(r)
  const { data, error } = await db
    .from('profiles')
    .select('practice,revision')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  const { data: ledger, error: ledgerError } = await db
    .from('xp_transactions')
    .select('amount')
    .eq('user_id', id)
  if (ledgerError) throw ledgerError
  return {
    state: data?.practice ?? null,
    revision: data?.revision ?? 0,
    admin,
    xp: ledger?.reduce((a, b) => a + b.amount, 0),
  }
})
export const POST = endpoint(async (r) => {
  const { id, db } = await identity(r)
  const { practice, revision } = z
    .object({ practice: state, revision: num.max(2147483646) })
    .parse(await read(r, 2000000))
  const patch = { practice, revision: revision + 1, updated_at: new Date().toISOString() }
  const profiles = db.from('profiles')
  const query =
    revision === 0
      ? profiles.insert({ id, ...patch })
      : profiles.update(patch).eq('id', id).eq('revision', revision)
  const { data, error } = await query.select('revision').maybeSingle()
  if (error?.code === '23505' || (!error && !data))
    throw new Failure(409, 'Another session has changed your progress.')
  if (error) throw error
  return { revision: data!.revision }
})
export const DELETE = endpoint(async (r) => {
  const { id, db } = await identity(r)
  const { error } = await db.auth.admin.deleteUser(id)
  if (error) throw error
  return { ok: true }
})
