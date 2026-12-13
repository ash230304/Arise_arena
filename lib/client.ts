import { createClient } from '@supabase/supabase-js'
import type { Case } from './catalog'
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
export const auth = url && key ? createClient(url, key).auth : null
export const localAccounts = process.env.NEXT_PUBLIC_LOCAL_ACCOUNTS === 'true'
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}
export async function api(
  path: string,
  body?: unknown,
  method = body ? 'POST' : 'GET',
  expectedUser?: string,
) {
  const session = (await auth?.getSession())?.data.session
  if (expectedUser && expectedUser !== session?.user.id)
    throw Error('Account changed. Reload this page.')
  const token = session?.access_token
  const r = await fetch('/api/' + path, {
    method,
    headers: { Authorization: 'Bearer ' + (token || ''), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await r.json()
  if (!r.ok) throw new ApiError(r.status, data.error || 'Service unavailable')
  return data
}
export function practice(
  code: string,
  cases: Case[],
  record?: (raw: string) => void,
  signal?: AbortSignal,
): Promise<unknown[]> {
  return new Promise((resolve, reject) => {
    const worker = new Worker('/practice.js')
    const timeout = setTimeout(() => {
      worker.terminate()
      reject(Error('Time limit exceeded'))
    }, 3000)
    const cancel = () => {
      clearTimeout(timeout)
      worker.terminate()
      reject(Error('Run stopped.'))
    }
    if (signal?.aborted) return cancel()
    signal?.addEventListener('abort', cancel, { once: true })
    worker.onmessage = ({ data }) => {
      if (typeof data.trace === 'string') {
        record?.(data.trace)
        return
      }
      signal?.removeEventListener('abort', cancel)
      clearTimeout(timeout)
      worker.terminate()
      if (data.error) reject(Error(data.error))
      else resolve(data.results)
    }
    worker.onerror = () => {
      worker.terminate()
      reject(Error('Practice sandbox unavailable'))
    }
    worker.postMessage({ code, debug: !!record, args: cases.map((c) => c[0]) })
  })
}
