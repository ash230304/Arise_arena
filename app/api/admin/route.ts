import { identity, endpoint, Failure, read } from '../../../lib/server'
import { catalog } from '../../../lib/catalog'
import { z } from 'zod'
export const POST = endpoint(async (r) => {
  const { db, admin } = await identity(r)
  if (!admin) throw new Failure(403, 'Administrator access required.')
  const input = await read(r)
  const text = z.string().trim().min(3).max(1500)
  const result = input.email
    ? await db.from('beta_invites').upsert({ email: z.email().parse(input.email).toLowerCase() })
    : await db
        .from('problems')
        .update({
          ...z.object({ task: text, why: text, trap: text }).parse(input),
          updated_at: new Date().toISOString(),
        })
        .eq('slug', z.enum(catalog.map((p) => p.slug)).parse(input.slug))
        .select()
        .single()
  if (result.error) throw result.error
  return { ok: true }
})
