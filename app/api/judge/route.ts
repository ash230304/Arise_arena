import { customCase } from '../../../lib/custom-case'
import { hasLocalJava } from '../../../lib/local-java'
import { z } from 'zod'
import { identity, endpoint, Failure, read } from '../../../lib/server'
import { catalog, Case } from '../../../lib/catalog'
import { hidden } from '../../../lib/private'
import { execute } from '../../../lib/judge'
export const maxDuration = 30
const value = z.union([
  z
    .string()
    .max(500)
    .regex(/^[ -~]*$/)
    .refine((x) => !x.includes('|')),
  z.number().int().min(-10000).max(10000),
  z.boolean(),
])
const arg = z.union([value, z.array(value).max(500)])
export const POST = endpoint(async (r) => {
  if (!process.env.JUDGE0_URL)
    throw new Failure(
      503,
      'Java execution unavailable. Connect a sandboxed Judge0 service or use JavaScript practice in Code along.',
    )
  const { db, id } = await identity(r)
  const { code, i, send, custom } = z
    .object({
      code: z.string().min(1).max(30000),
      i: z
        .number()
        .int()
        .min(0)
        .max(catalog.length - 1),
      send: z.boolean(),
      custom: z
        .tuple([z.array(arg).max(2), z.union([arg, z.number().int().min(-2147483648).max(2147483647)])])
        .optional(),
    })
    .parse(await read(r))
  const p = catalog[i]
  if (custom && !send) {
    try {
      customCase(p, custom)
    } catch (e) {
      throw new Failure(400, (e as Error).message)
    }
  }
  if (send && !hidden[i]?.length)
    throw new Failure(503, 'Verified submissions require private judge cases on the server.')
  const cases: Case[] = send ? [...p.cases, ...hidden[i]] : custom ? [custom] : p.cases
  const quota = await db.rpc('reserve_run', {
    learner: id,
    cap: Number(process.env.JUDGE_DAILY_LIMIT || 10),
  })
  if (quota.error) throw quota.error
  if (!quota.data) throw new Failure(429, 'Daily Java quota reached. Local practice remains available.')
  const result = await execute(p, code, cases, send)
  if (send) {
    const { error } = await db.rpc('record_result', {
      learner: id,
      exercise: p.slug,
      source_text: code,
      accepted: result.ok,
      points: 15,
    })
    if (error) throw error
  }
  return result
})

export const GET = endpoint(async (request) => ({
  local: hasLocalJava(request),
  remote: !!process.env.JUDGE0_URL,
}))
