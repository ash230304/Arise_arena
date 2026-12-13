import { installBindings } from './jvm-bindings.mjs'
// Install only the pinned browser release. Never run package lifecycle scripts.
import { createHash } from 'node:crypto'
import { mkdir, writeFile, access, rename, rm, mkdtemp } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { gunzipSync, zstdDecompressSync } from 'node:zlib'
import { buffer } from 'node:stream/consumers'
import { extract } from 'tar-stream'
const root = '.arena-jvm/0.4.1'
try {
  await installBindings(root)
  await access(root + '/release.json')
  console.log('Java practice is installed.')
  process.exit(0)
} catch {}
const response = await fetch('https://registry.npmjs.org/@tracecode/tracejvm/-/tracejvm-0.4.1.tgz')
if (!response.ok) throw Error('TraceJVM download failed')
const tgz = Buffer.from(await response.arrayBuffer())
if (
  createHash('sha512').update(tgz).digest('base64') !==
  'HkzJufliB4gqY3Z04il9c22iuL1XvncOpcdWeh0/9yAFQMGXL6BJGFMGwQgwYSpsthS3L5v7mqXV5OKafLXgog=='
)
  throw Error('Unexpected TraceJVM package digest')
async function unpack(bytes, save) {
  const tar = extract()
  tar.end(bytes)
  for await (const entry of tar) {
    const name = entry.header.name
    if (
      entry.header.type !== 'file' ||
      name.includes('\\') ||
      name.split('/').some((part) => ['', '..', '.'].includes(part))
    )
      throw Error('Invalid archive')
    await save(name, await buffer(entry))
  }
}
await mkdir('.arena-jvm', { recursive: true })
const tmp = await mkdtemp('.arena-jvm/install-')
try {
  let archive
  await unpack(gunzipSync(tgz), (name, bytes) => {
    if (name.startsWith('package/runtime-release/') && name.endsWith('.tar.zst')) archive = bytes
    if (['package/LICENSE', 'package/README.md', 'package/THIRD_PARTY_NOTICES.md'].includes(name))
      return writeFile(join(tmp, name.slice(8)), bytes)
  })
  await unpack(zstdDecompressSync(archive), async (name, bytes) => {
    const dest = join(tmp, name)
    await mkdir(dirname(dest), { recursive: true })
    await writeFile(dest, bytes, { flag: 'wx' })
  })
  await access(tmp + '/release.json')
  await installBindings(tmp)
  await rename(tmp, root)
  console.log(
    'Installed TraceJVM 0.4.1 for local Java practice. See .arena-jvm/0.4.1/LICENSE and THIRD_PARTY_NOTICES.md.',
  )
} finally {
  await rm(tmp, { recursive: true, force: true })
}
