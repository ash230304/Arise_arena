import { randomInt } from 'node:crypto'
import { z } from 'zod'
import { identity, endpoint, Failure, read } from '../../../lib/server'
import { execute } from '../../../lib/judge'
import { course } from '../../../lib/dp/course'
import { run } from '../../../lib/dp/engine'
import { generate } from '../../../lib/dp/generate'
import type { Case } from '../../../lib/catalog'

export const maxDuration = 30
export const POST = endpoint(async (request) => {
  if (!process.env.JUDGE0_URL) throw new Failure(503, 'Private checks are not configured.')
  const { db, id } = await identity(request)
  const { problem, code } = z
    .object({ problem: z.string().max(40), code: z.string().min(1).max(30000) })
    .parse(await read(request))
  const p = course.find((t) => t.id === problem)
  if (!p) throw new Failure(400, 'Unknown DP problem.')
  const quota = await db.rpc('reserve_run', {
    learner: id,
    cap: Number(process.env.JUDGE_DAILY_LIMIT || 10),
  })
  if (quota.error) throw quota.error
  if (!quota.data)
    throw new Failure(429, 'Daily quota reached. Public browser practice remains available.')
  // Keep generated cases and learner stdout inside the trusted judge boundary.
  const samples = Array.from({ length: 10 }, () => generate(p, () => randomInt(2 ** 30) / 2 ** 30))
  const cases: Case[] = [...p.examples, ...samples].map((a) => [a, run(p, a).answer])
  return execute({ i: -1, sig: p.sig }, code, cases, true)
})
