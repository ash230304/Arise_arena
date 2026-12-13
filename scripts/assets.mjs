import { cpSync, existsSync, copyFileSync, constants } from 'node:fs'
import { build } from 'esbuild'
import sharp from 'sharp'
if (!existsSync('lib/private.ts')) {
  copyFileSync('lib/public-cases.ts', 'lib/private.ts', constants.COPYFILE_EXCL)
}
cpSync('node_modules/monaco-editor/min/vs', 'public/vs', { recursive: true })
await sharp('public/summit.png').webp({ quality: 94 }).toFile('public/summit.webp')
await build({
  entryPoints: ['scripts/worker.ts'],
  outfile: 'public/practice.js',
  bundle: true,
  minify: true,
  external: ['fs', 'path'],
  platform: 'browser',
})
await sharp('public/valley.png').webp({ quality: 93 }).toFile('public/valley.webp')
