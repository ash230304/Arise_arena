import { catalog, topics } from '../lib/catalog.ts'
import { hidden } from '../lib/private.ts'
import { writeFileSync } from 'node:fs'
const quote = (x: string) => "'" + x.replaceAll("'", "''") + "'"
const sql = ['begin;']
for (const t of topics)
  sql.push('insert into public.topics(title) values(' + quote(t) + ') on conflict do nothing;')
for (const p of catalog) {
  sql.push(
    `insert into public.problems(topic_id,slug,title,task,why,trap) select id,${[p.slug, p.title, p.task, p.why, p.trap].map(quote)} from public.topics where title=${quote(p.topic)} on conflict do nothing;`,
  )
  for (const [table, tests] of [
    ['problem_examples', p.cases],
    ['problem_test_cases', hidden[p.i]],
  ] as const)
    for (const c of tests)
      sql.push(
        `insert into public.${table}(problem_id,${table === 'problem_examples' ? 'example' : 'test'}) select id,${quote(JSON.stringify(c))}::jsonb from public.problems where slug=${quote(p.slug)} on conflict do nothing;`,
      )
}
writeFileSync('supabase/seed.sql', sql.join('\n') + '\ncommit;\n')
