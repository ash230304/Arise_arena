import { readRound } from '../../lib/dp/checkpoints'
import { useState } from 'react'
import { course, modules, type Topic } from '../../lib/dp/course'
import { info, key, record, type Skill } from '../../lib/dp/progress'
import type { Props } from './Course'
const bugs = [
  [
    'int[] d = new int[n]; return d[n];',
    'Allocate n + 1 slots',
    'Start at index 1',
    'The last valid index is length − 1.',
  ],
  [
    'ways[0] = 0; // count routes from step zero',
    'Use one empty route',
    'Use two empty routes',
    'Every first jump extends the empty route.',
  ],
  [
    'for (int c=w; c<=cap; c++) // 0/1 update',
    'Scan downward',
    'Increase the capacity',
    'Ascending order lets a single item feed itself.',
  ],
  [
    'int x = 13 * factorial(12);',
    'Use long multiplication and storage',
    'Use a larger array',
    '13! exceeds a signed 32-bit integer.',
  ],
  [
    'if (memo[i] > 0) return memo[i]; // zeros valid',
    'Use a separate visited flag',
    'Skip every zero',
    'A cached zero is a real answer.',
  ],
]
function dimensions(t: Topic) {
  if (t.id === 'cherry') return 3
  return [
    'paths',
    'path-cost',
    'bag',
    'unbounded',
    'ways',
    'lcs',
    'edit',
    'pal',
    'stock',
    'subset',
    'count-subsets',
    'partition',
    'target-sum',
    'stock-k',
    'cooldown',
    'matrix',
    'burst',
    'tree',
    'digit',
    'game',
    'heads',
  ].includes(t.id)
    ? 2
    : 1
}
const clues = [
  'Count arrangements by reducing the input',
  'Two smaller copies of the same question',
  'One position or prefix',
  'Move between neighboring cells',
  'Two agents share a clock',
  'Each item is available once',
  'Repeated denominations or items',
  'Two ordered sequences with gaps',
  'Increasing chain of earlier values',
  'Edits between prefixes',
  'Mirrored endpoints',
  'Inventory changes across days',
  'Choose a final split',
  'Profit with nonoverlapping events',
  'Combine independent child subtrees',
  'Dependencies in topological order',
  'Remember the exact selected subset',
  'A prefix constrained by a number',
  'Opponent chooses optimally',
  'A weighted mix of outcomes',
  'A moving range of candidate scores',
]
type Q = { title: string; options: string[]; why: string; skill: Skill; t: Topic }
const byId = (id: string) => course.find((t) => t.id === id)!
function questions(t: Topic): Q[] {
  const i = course.indexOf(t)
  const others = [course[(i + 5) % course.length], course[(i + 12) % course.length]]
  const q = (title: string, skill: Skill, options: string[], why: string): Q => ({
    title,
    skill,
    options: [...new Set(options)],
    why,
    t,
  })
  const choice = (
    title: string,
    skill: Skill,
    field: 'state' | 'formula' | 'base' | 'cost' | 'order',
    why: string,
  ) =>
    q(
      title,
      skill,
      [t, ...others].map((v) => v[field]),
      why,
    )
  const b = bugs[i % bugs.length]
  return [
    q(
      'Which pattern best fits?',
      'pattern',
      [modules[t.module], ...others.map((v) => modules[v.module])],
      clues[t.module],
    ),
    q(
      'What makes caching worthwhile?',
      'concept',
      ['The same state is requested repeatedly', 'A function calls itself', 'There is a loop'],
      'Equal states must have identical remaining choices and results.',
    ),
    choice('What must the state remember?', 'state', 'state', t.idea),
    choice('Which transition respects those choices?', 'recurrence', 'formula', t.idea),
    choice('How does the smallest state start?', 'base', 'base', t.trap),
    choice('In what order are dependencies ready?', 'order', 'order', t.formula),
    choice('What budget fits the Java reference?', 'memory', 'cost', t.order),
    q('Find the bug · ' + b[0], 'debug', b.slice(1, 3), b[3]),
  ]
}
export function Quiz({ p, s, save, go, mode }: Props & { mode: string }) {
  const checkpoint = mode === 'Diagnostic' ? 'dpDiagnostic' : key(p, 'quiz' + mode)
  const current = readRound(s.prefs[checkpoint])
  const { round, index, score, choice, used } = current
  function persist(changes: Partial<typeof current>, next = s) {
    save({
      ...next,
      prefs: { ...next.prefs, [checkpoint]: JSON.stringify({ v: 1, ...current, ...changes }) },
    })
  }
  const t = mode === 'Practice' ? course[(course.indexOf(p) + round * 5) % course.length] : p
  const diagnostic = mode === 'Diagnostic'
  const items = diagnostic
    ? [
        questions(byId('factorial'))[1],
        questions(byId('houses'))[2],
        questions(byId('paths'))[3],
        questions(byId('bag'))[5],
        questions(byId('lcs'))[0],
        questions(byId('lis'))[7],
      ]
    : questions(t)
  const boss = mode === 'Boss'
  if (boss) items.push(questions(course[(course.indexOf(p) + 1) % course.length])[3])
  if (mode === 'Practice') {
    const contrast = [
      [
        'Find a target in a strictly increasing array.',
        'Binary search',
        'Each comparison eliminates half the interval.',
      ],
      [
        'Count components of an undirected graph.',
        'Graph traversal',
        'Mark reachable neighbors, then start again from the next unseen vertex.',
      ],
      [
        'Maximize the number of nonoverlapping meetings of equal value.',
        'Greedy by earliest finish',
        'Finishing earlier cannot remove a feasible later meeting.',
      ],
    ][round % 3]
    items.push({
      title: contrast[0],
      options: [contrast[1], 'Always use DP', 'Enumerate every subset'],
      why: contrast[2],
      skill: 'concept',
      t,
    })
  }
  if (!diagnostic)
    items.push({
      title: 'How many independent indices describe the reference state before compression?',
      options: [String(dimensions(t)), ...['1', '2', '3'].filter((v) => Number(v) !== dimensions(t))],
      why: t.state,
      skill: 'dimension',
      t,
    })
  const q = items[index]
  const reset = () => persist({ ...readRound(), round: round + 1 })
  const target = diagnostic ? byId(score < 3 ? 'factorial' : score < 5 ? 'stairs' : 'bag') : t
  if (!q)
    return (
      <section className="dpBox">
        <h2>
          {score} / {items.length} first try
        </h2>
        <p>
          {diagnostic
            ? 'Suggested starting point · ' + target.title
            : boss
              ? score === items.length
                ? 'Reasoning cleared. Complete a fresh independent submission for the boss award.'
                : 'Review the missed decisions and retry for a perfect round.'
              : 'Try implementing without the reference.'}
        </p>
        <div className="dpRow">
          <button onClick={reset}>{mode === 'Practice' ? 'Next challenge' : 'Retry'}</button>
          <button className="dpHot" onClick={() => go(diagnostic ? 'Lesson' : 'Code', target)}>
            {diagnostic ? 'Begin' : 'Open editor'}
          </button>
        </div>
      </section>
    )
  const right = q.options[0]
  const picked = q.options[choice]
  const offset = (index * 7 + course.indexOf(q.t) + round + 1) % q.options.length
  const choices = q.options.slice(offset).concat(q.options.slice(0, offset))
  return (
    <section className="dpBox">
      <small>
        {mode === 'Lesson' ? 'CHECKPOINT' : mode.toUpperCase()} · {index + 1} / {items.length}
      </small>
      <h2>
        {mode === 'Practice'
          ? 'Identify the DP Pattern'
          : boss
            ? 'Module boss'
            : diagnostic
              ? 'Placement diagnostic'
              : 'Test your reasoning'}
      </h2>
      {!(mode === 'Practice' && index === 8) && <p>{q.t.task}</p>}
      <h3>{q.title}</h3>
      <div className="dpAnswers">
        {choices.map((v) => (
          <button
            key={v}
            disabled={picked === right}
            data-color={v === picked ? (picked === right ? 'done' : 'invalid') : ''}
            onClick={() => {
              const firstTry = v === right && !used
              persist(
                {
                  choice: q.options.indexOf(v),
                  used: used || v !== right,
                  score: score + Number(firstTry),
                },
                firstTry ? record(s, q.t, q.skill) : s,
              )
            }}
          >
            {v}
          </button>
        ))}
      </div>
      {picked && (
        <p role="status">
          {picked === right ? 'Correct. ' : 'Try again. '}
          {q.why}
        </p>
      )}
      <button
        className="dpHot"
        disabled={picked !== right}
        onClick={() => {
          const cleared = boss && score === items.length && index === items.length - 1
          persist(
            { index: index + 1, choice: -1, used: false },
            cleared ? { ...s, prefs: { ...s.prefs, [key(p, 'bossReady')]: 'yes' } } : s,
          )
        }}
      >
        {index === items.length - 1 ? 'See results' : 'Next question'}
      </button>
    </section>
  )
}
export function Review({ s, go }: Props) {
  const groups: [string, (t: Topic) => boolean][] = [
    ['Due now', (t) => info(s, t).dueNow],

    ['Failed last attempt', (t) => !!info(s, t).fail],
    ['Hint dependent', (t) => info(s, t).hint >= 3 && !info(s, t).solo],
    ['Low confidence', (t) => [1, 2].includes(info(s, t).confidence)],
    ['Recall at risk', (t) => info(s, t).dueNow && info(s, t).solo],
    ['Upcoming', (t) => !!info(s, t).due && !info(s, t).dueNow],
    ['Mastered', (t) => info(s, t).level === 5],
  ]
  const [quick, start] = useState(false)
  const queue = [...new Set(groups.flatMap(([, filter]) => course.filter(filter)))].slice(0, 3)
  return (
    <>
      <div className="dpRow dpTitle">
        <h1>Spaced revision</h1>
        <button className="dpHot" onClick={() => start(!quick)}>
          {quick ? 'All reviews' : 'Revise in 15 minutes'}
        </button>
      </div>
      <p>
        Independent due passes extend the gap to 3, 7, 14 and 30 days. A miss or assisted pass returns to
        one day.
      </p>
      {quick ? (
        <section className="dpBox">
          <h2>Five minutes per recall</h2>
          <p>
            Write down the state, transition and first valid input from memory, then test your reasoning.
          </p>
          {(queue.length ? queue : course.slice(0, 3)).map((t) => (
            <button key={t.id} onClick={() => go('Practice', t)}>
              {t.title}
            </button>
          ))}
        </section>
      ) : (
        <div className="dpCards">
          {groups.map(([label, filter]) => (
            <section className="dpBox" key={label}>
              <h3>{label}</h3>
              {course.filter(filter).map((t) => (
                <button key={t.id} onClick={() => go('Code', t)}>
                  {t.title} {info(s, t).due ? new Date(info(s, t).due).toLocaleDateString() : ''}
                </button>
              ))}
              {!course.some(filter) && <p>No matching practice yet.</p>}
            </section>
          ))}
        </div>
      )}
    </>
  )
}
export function Reference({ s, save, go }: Props) {
  const [query, search] = useState(''),
    [filter, select] = useState('All'),
    [dimension, dim] = useState(0),
    [clue, choose] = useState(-1),
    [msg, tell] = useState('')
  const items = course.filter((t) => {
    const a = info(s, t)
    return (
      (clue < 0 || t.module === clue) &&
      (!dimension || dimensions(t) === dimension) &&
      [t.title, modules[t.module], t.state, t.cost, t.formula, t.order, clues[t.module]]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (filter === 'All' ||
        filter === t.difficulty ||
        (filter === 'Solved' && a.solved) ||
        (filter === 'Unsolved' && !a.solved) ||
        (filter === 'Due' && a.dueNow) ||
        (filter === 'Saved' && s.prefs[key(t, 'star')] === 'yes'))
    )
  })
  return (
    <>
      <div className="dpRow dpTitle">
        <h1>DP cheat sheet</h1>
        <button onClick={() => window.print()}>Print / Save PDF</button>
      </div>
      <section className="dpBox">
        <h2>Which DP Pattern Should I Use?</h2>
        <p>
          First check for repeated states and independent subproblems. If a single comparison safely
          discards half the search, try binary search. To find reachable nodes alone, try traversal.
        </p>
        <div className="dpRow">
          <select aria-label="Recognition clue" value={clue} onChange={(e) => choose(+e.target.value)}>
            <option value={-1}>What decision repeats?</option>
            {clues.map((v, i) => (
              <option key={i} value={i}>
                {v}
              </option>
            ))}
          </select>
          <input
            aria-label="Search reference"
            placeholder="Search patterns, states or cost"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <select aria-label="State dimensions" value={dimension} onChange={(e) => dim(+e.target.value)}>
            <option value={0}>Any dimensions</option>
            {[1, 2, 3].map((n) => (
              <option key={n} value={n}>
                {n}D
              </option>
            ))}
          </select>
          <select aria-label="Reference filter" value={filter} onChange={(e) => select(e.target.value)}>
            {['All', 'Starter', 'Core', 'Advanced', 'Solved', 'Unsolved', 'Due', 'Saved'].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
        <p role="status">{msg || items.length + ' matches'}</p>
      </section>
      {items.map((t) => (
        <details key={t.id} className="dpBox">
          <summary>
            {t.title} · {modules[t.module]}
          </summary>
          <p>{t.idea}</p>
          <code>
            {t.state} → {t.formula}
          </code>
          <p>
            {t.base} · {t.order}
          </p>
          <p>{t.cost}</p>
          <p>{t.trap}</p>
          <details
            onToggle={(e) => {
              if (e.currentTarget.open) save({ ...s, prefs: { ...s.prefs, [key(t, 'seen')]: 'yes' } })
            }}
          >
            <summary>Show Java · marks the current attempt assisted</summary>
            <pre>{t.java}</pre>
          </details>
          <div className="dpRow">
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(t.java)
                  save({ ...s, prefs: { ...s.prefs, [key(t, 'seen')]: 'yes' } })
                  tell('Copied ' + t.title)
                } catch {
                  tell('Select the code to copy manually.')
                }
              }}
            >
              Copy Java
            </button>
            <button
              aria-pressed={s.prefs[key(t, 'star')] === 'yes'}
              onClick={() =>
                save({
                  ...s,
                  prefs: {
                    ...s.prefs,
                    [key(t, 'star')]: s.prefs[key(t, 'star')] === 'yes' ? 'no' : 'yes',
                  },
                })
              }
            >
              Bookmark
            </button>
            <button onClick={() => go('Lesson', t)}>Open lesson</button>
          </div>
        </details>
      ))}
    </>
  )
}
