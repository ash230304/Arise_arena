import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { runtimeRoot, hasLocalJava } from '../../../../lib/local-java'
export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  if (!hasLocalJava(request) || !path.every((segment) => /^[a-z0-9_][a-z0-9_$+.-]*$/i.test(segment)))
    return new Response(null, { status: 404 })
  const file = path.join('/')
  const type = file.endsWith('.wasm')
    ? 'application/wasm'
    : file.endsWith('.js')
      ? 'text/javascript'
      : file.endsWith('.json')
        ? 'application/json'
        : 'application/octet-stream'
  try {
    const data = await readFile(join(runtimeRoot, ...path))
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': type,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, max-age=86400',
        'Cross-Origin-Resource-Policy': 'same-origin',
      },
    })
  } catch {
    return new Response(null, { status: 404 })
  }
}
