import { existsSync } from 'node:fs'
import { join } from 'node:path'
export const runtimeRoot = join(process.cwd(), '.arena-jvm', '0.4.1')
export function hasLocalJava(request: Request) {
  return (
    process.env.NODE_ENV === 'development' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(new URL(request.url).hostname) &&
    existsSync(join(runtimeRoot, 'release.json'))
  )
}
