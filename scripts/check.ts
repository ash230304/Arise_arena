import { catalog } from '../lib/catalog.ts'
import { hidden } from '../lib/private.ts'
import { java, harness, stdin } from '../lib/java.ts'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
const cwd = mkdtempSync(tmpdir() + '/arena-')
let total = 0
const files = catalog.map((p) => {
  const name = 'Exercise' + p.i
  assert(java(p, 'fill').includes('___'))
  writeFileSync(cwd + '/' + name + '.java', harness(p, java(p)).replace('class Main', 'class ' + name))
  return name + '.java'
})
execFileSync('javac', files, { cwd })
for (const p of catalog) {
  const cases = [...p.cases, ...hidden[p.i]]
  const output = execFileSync('java', ['Exercise' + p.i], {
    cwd,
    input: stdin(cases),
    timeout: 4000,
  }).toString()
  assert.equal(
    output,
    cases.map(([, v]) => '=' + (typeof v === 'string' ? v : JSON.stringify(v)) + '\n').join(''),
    p.title,
  )
  total += cases.length
}
console.log(catalog.length, 'Java references passed', total, 'cases')
// Deliberately broken alternatives must disagree with at least one expected answer.
const mutations = [
  [0, 'int best = a[0];', 'int best = 0;'],
  [2, 'l < r', 'l + 1 < r'],
  [6, 'k - a[i]', 'k + a[i]'],
  [14, 'Math.max(start, after[c])', 'after[c]'],
  [21, '<= a[i]', '< a[i]'],
  [25, 'l <= r', 'l < r'],
] as const
for (const [i, from, to] of mutations) {
  const p = catalog[i],
    cases = [...p.cases, ...hidden[i]]
  const wrong = java(p).replace(from, to)
  assert.notEqual(wrong, java(p))
  writeFileSync(cwd + '/Main.java', harness(p, wrong))
  execFileSync('javac', ['Main.java'], { cwd })
  const output = execFileSync('java', ['Main'], { cwd, input: stdin(cases), timeout: 4000 }).toString()
  assert.notEqual(output, cases.map(([, v]) => '=' + JSON.stringify(v) + '\n').join(''), p.title)
}
console.log(mutations.length, 'incorrect Java implementations caught')
