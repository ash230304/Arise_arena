import { approaches } from '../lib/dp/approaches.ts'
import { generate } from '../lib/dp/generate.ts'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { course } from '../lib/dp/course.ts'
import { run } from '../lib/dp/engine.ts'
const folder = mkdtempSync(join(tmpdir(), 'arise-dp-'))
try {
  let cases = 0
  let seed = 321
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const versions = course.flatMap((p) => Object.values(approaches(p)).map((java) => ({ ...p, java })))
  const body = versions.map((p, index) => {
    const checks = [...p.examples, ...Array.from({ length: 32 }, () => generate(p, random))].map((a) => {
      cases++
      const input = a
        .map((v) => (Array.isArray(v) ? 'new int[]{' + v.join(',') + '}' : JSON.stringify(v)))
        .join(',')
      return (
        'if(solve(' +
        input +
        ')!=' +
        run(p, a).answer +
        ')throw new Error("' +
        p.id.replaceAll('-', '_') +
        '");'
      )
    })
    return 'static class T' + index + '{' + p.java + ' static void test(){' + checks.join('\n') + '}}'
  })
  writeFileSync(
    join(folder, 'Checks.java'),
    'import java.util.*; class Checks{' +
      body.join('\n') +
      'public static void main(String[] args){' +
      versions.map((_, i) => 'T' + i + '.test();').join('') +
      '}}',
  )
  execFileSync('javac', ['Checks.java'], { cwd: folder })
  execFileSync('java', ['Checks'], { cwd: folder })
  console.log(cases + ' Java examples agree with the DP engine.')
} finally {
  rmSync(folder, { recursive: true, force: true })
}
