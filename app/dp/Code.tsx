import { readInterview } from '../../lib/dp/checkpoints'
import { practiceInputs } from '../../lib/dp/generate'
import { Lab } from './Lab'
import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { course, modules, type Topic } from '../../lib/dp/course'
import { parse, limits, run } from '../../lib/dp/engine'
import { grade, record, key, info } from '../../lib/dp/progress'
import { api, practice } from '../../lib/client'
import { checkExamples, javaPractice } from '../../lib/browser-java'
import type { Case } from '../../lib/catalog'
import type { Props } from './Course'
const Editor = dynamic(
  async () => {
    const mod = await import('@monaco-editor/react')
    mod.loader.config({ paths: { vs: '/vs' } })
    return mod.default
  },
  { ssr: false, loading: () => <p>Loading Monaco…</p> },
)
const prompts = [
  'Brute force',
  'Optimization',
  'State definition',
  'Recurrence and bases',
  'Time and space',
  'Follow-up',
]
export default function Code(props: Props & { interview: boolean }) {
  const { interview, s, save } = props
  const pending = readInterview(s.prefs.dpInterview)
  const [mode, select] = useState('Campus placement'),
    [duration, length] = useState(30),
    [session, begin] = useState<{ topic: Topic; start: number } | null>(null)
  if (interview && !session)
    return (
      <section className="dpBox">
        <small>MOCK INTERVIEW</small>
        <h1>Think aloud. Then implement.</h1>
        <p>
          Unseen practice first. Pattern labels and solutions stay hidden. Your report measures checks
          and response coverage. The time target is flexible.
        </p>
        {pending && (
          <div className="dpRow">
            <button
              className="dpHot"
              onClick={() => {
                length(pending.duration)
                begin(pending)
              }}
            >
              Resume interview
            </button>
            <span>
              {pending.duration} min session · The clock kept running. Starting a new interview replaces
              this session.
            </span>
          </div>
        )}
        <div className="dpRow">
          <select aria-label="Interview mode" value={mode} onChange={(e) => select(e.target.value)}>
            {['Beginner', 'Campus placement', 'Product company', 'Advanced', 'Random mixed'].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <select aria-label="Minutes" value={duration} onChange={(e) => length(+e.target.value)}>
            {[15, 30, 45, 60].map((v) => (
              <option value={v} key={v}>
                {v} minutes
              </option>
            ))}
          </select>
          <button
            className="dpHot"
            onClick={() => {
              const pool = course.filter((t) =>
                mode === 'Beginner'
                  ? t.module < 3
                  : mode === 'Campus placement'
                    ? t.module >= 2 && t.module <= 8
                    : mode === 'Product company'
                      ? t.module >= 7
                      : mode === 'Advanced'
                        ? t.difficulty === 'Advanced'
                        : true,
              )
              const fresh = pool.filter((t) => !info(s, t).attempts && !info(s, t).level)
              const list = fresh.length ? fresh : pool
              const topic = list[Math.floor(Math.random() * list.length)]
              const start = Date.now()
              save({
                ...s,
                prefs: {
                  ...s.prefs,
                  dpInterview: JSON.stringify({ v: 1, id: topic.id, start, duration }),
                  dpResponses: '0',
                  dpInterPass: '',
                },
              })
              begin({ topic, start })
            }}
          >
            Begin interview
          </button>
        </div>
        {s.prefs.dpReport && <p>Last report · {s.prefs.dpReport}</p>}
      </section>
    )
  return (
    <Workspace
      {...props}
      p={session?.topic ?? props.p}
      duration={duration}
      start={session?.start ?? 0}
    />
  )
}
function Workspace({
  p,
  s,
  save,
  go,
  interview,
  start,
  duration,
}: Props & { interview: boolean; start: number; duration: number }) {
  const [lang, setLang] = useState(s.prefs.dpLanguage === 'JavaScript' ? 'JavaScript' : 'Java'),
    [size, font] = useState(15),
    [output, show] = useState(''),
    [busy, runBusy] = useState(false)
  const [width, resize] = useState(37),
    [tab, select] = useState('Problem'),
    [hints, reveal] = useState(0),
    [line, inspect] = useState(-1)
  const [custom, edit] = useState(JSON.stringify(p.examples[0])),
    [report, finish] = useState('')
  const responses = Number(s.prefs.dpResponses) || 0
  const [seconds, tick] = useState(() =>
    start ? Math.max(0, Math.floor((Date.now() - start) / 1000)) : 0,
  )
  const editor = useRef<HTMLDivElement>(null)
  const controller = useRef<AbortController | null>(null)
  const latest = useRef(s)
  useEffect(() => {
    latest.current = s
  })
  useEffect(() => () => controller.current?.abort(), [])
  useEffect(() => {
    if (start && !report) {
      const timer = setInterval(() => tick(Math.max(0, Math.floor((Date.now() - start) / 1000))), 1000)
      return () => clearInterval(timer)
    }
  }, [start, report])
  const [providers, configure] = useState<{ local: boolean; remote: boolean } | null>(null)
  useEffect(() => {
    api('judge')
      .then(configure)
      .catch(() => configure({ local: false, remote: false }))
  }, [])
  const js = lang === 'JavaScript'
  const local = js || providers?.local
  const id = key(p, (interview ? 'interview' : 'code') + lang)
  const starter =
    (js ? 'function solve(' + p.names.join(', ') + ')' : 'static ' + p.sig) +
    ' {\n    // Write your solution\n}'
  const code = s.drafts[id] ?? starter
  const passed = s.prefs.dpInterPass === lang && s.drafts[id + ':prev'] === code
  const update = (text: string) => {
    if (text.length > 30000) {
      show('Draft too long. Only the first 30,000 characters were saved.')
      save({ ...s, drafts: { ...s.drafts, [id]: text.slice(0, 30000) } })
      return
    }
    save({ ...s, drafts: { ...s.drafts, [id]: text } })
  }
  const previous = s.drafts[id + ':prev']
  const hintsList = [
    p.trap,
    modules[p.module],
    p.state,
    p.idea,
    p.formula,
    p.order,
    p.java.split('\n').slice(0, 2).join('\n') + '\n    …',
    p.java,
  ]
  const tests: Case[] = p.examples.map((a) => [a, run(p, a).answer])
  async function execute(kind: 'custom' | 'sample' | 'submit' | 'private') {
    if (busy || report || (!local && kind !== 'private')) return
    if (code.length > 30000) {
      show('Draft limit 30,000 characters.')
      return
    }
    const abort = new AbortController()
    controller.current = abort
    runBusy(true)
    try {
      let cases: Case[] = kind === 'submit' ? practiceInputs(p).map((a) => [a, run(p, a).answer]) : tests
      if (kind === 'custom') {
        const a = parse(p, custom)
        cases = [[a, run(p, a).answer]]
      }
      const submitted = kind === 'submit' || kind === 'private'

      show(kind === 'private' ? 'Waiting for sandboxed judge…' : 'Running public practice checks…')
      const now = performance.now()
      const verdict =
        kind === 'private'
          ? await api('dp-judge', { problem: p.id, code })
          : js
            ? checkExamples(
                cases,
                (await practice(code, cases, undefined, abort.signal)).map((v) => JSON.stringify(v)),
                performance.now() - now,
              )
            : await javaPractice({ i: -1, sig: p.sig }, code, cases, show, abort.signal)
      if (abort.signal.aborted) return
      show(verdict.message)
      if (!submitted) return
      const time = Date.now()
      let next = latest.current
      const assisted =
        (info(next, p).dueNow && previous !== undefined && next.prefs[id + ':fresh'] !== 'yes') ||
        (!interview &&
          (hints > 0 || next.prefs[id + ':help'] === 'yes' || next.prefs[key(p, 'seen')] === 'yes'))
      next = grade(next, p, verdict.ok, assisted, time)
      if (
        verdict.ok &&
        !assisted &&
        next.prefs[key(p, 'bossReady')] === 'yes' &&
        next.prefs[id + ':fresh'] === 'yes'
      )
        next = record(next, p, 'boss')
      const log = key(p, 'log')
      save({
        ...next,
        prefs: {
          ...next.prefs,
          ...(interview ? { dpInterPass: verdict.ok ? lang : '' } : {}),
          [id + ':fresh']: verdict.ok ? 'no' : next.prefs[id + ':fresh'] || 'no',
          [log]: (
            new Date(time).toISOString().slice(0, 10) +
            ' ' +
            lang +
            ' ' +
            (verdict.ok ? (assisted ? 'guided' : 'solo') : 'miss') +
            '\n' +
            (next.prefs[log] || '')
          ).slice(0, 158),
        },
        drafts: { ...next.drafts, [id + ':prev']: code },
      })
    } catch (e) {
      if (!abort.signal.aborted) show(String(e))
    } finally {
      if (!abort.signal.aborted) runBusy(false)
    }
  }
  const fields = prompts.map((_, i) => key(p, 'answer' + i))
  const text = (k: string) => (
    <textarea
      value={s.notes[k] || ''}
      maxLength={2000}
      disabled={!!report}
      onChange={(e) => {
        const prefs = interview
          ? { ...s.prefs, dpResponses: String(responses | (1 << fields.indexOf(k))) }
          : s.prefs
        save({ ...s, prefs, notes: { ...s.notes, [k]: e.target.value } })
      }}
    />
  )
  const tabs = interview
    ? ['Problem', 'Examples', 'Explain']
    : ['Problem', 'Examples', 'Visualizer', 'Hints', 'Complexity', 'Notes', 'Submissions']
  return (
    <>
      {interview && (
        <section className="dpBox">
          <div className="dpRow">
            <h2>
              Interview · {Math.floor(seconds / 60)} / {duration} min
            </h2>
            <button
              disabled={busy || !!report}
              onClick={() => {
                const coverage = fields.filter(
                  (k, i) => responses & (1 << i) && s.notes[k]?.trim(),
                ).length
                const result = [
                  passed ? 'Checks passed' : 'No passing submission for this draft',
                  coverage + '/6 responses filled',
                  Math.floor(seconds / 60) + ' min',
                  p.title,
                ].join(' · ')
                finish(result)
                save({ ...s, prefs: { ...s.prefs, dpReport: result.slice(0, 160), dpInterview: '' } })
              }}
            >
              End and review
            </button>
          </div>
          {report && (
            <>
              <p>{report}</p>
              <p>Response coverage measures presence only. Compare your reasoning with this rubric.</p>
              <p>
                {p.state} · {p.formula} · {p.base} · {p.cost}
              </p>
              <button onClick={() => go('Lesson', p)}>Study this problem</button>
            </>
          )}
        </section>
      )}
      <div className="dpWorkspace" style={{ gridTemplateColumns: width + '% minmax(0,1fr)' }}>
        <section className="dpBox">
          <div className="dpRow">
            {tabs.map((v) => (
              <button key={v} aria-pressed={tab === v} onClick={() => select(v)}>
                {v}
              </button>
            ))}
          </div>
          {tab === 'Problem' ? (
            <>
              <h2>{interview ? 'Your challenge' : p.title}</h2>
              <p>{p.task}</p>
              <code>{p.sig}</code>
              <details open={!interview}>
                <summary>Clarify constraints</summary>
                <p>{limits(p)}</p>
              </details>
              <details>
                <summary>What should I return?</summary>
                <p>Return one integer. The first example returns {String(tests[0][1])}.</p>
              </details>
              {!interview && (
                <>
                  <div className="dpRow">
                    <button onClick={() => go('Playground')}>Open visualizer</button>
                    <button
                      aria-pressed={s.prefs[key(p, 'star')] === 'yes'}
                      onClick={() =>
                        save({
                          ...s,
                          prefs: {
                            ...s.prefs,
                            [key(p, 'star')]: s.prefs[key(p, 'star')] === 'yes' ? 'no' : 'yes',
                          },
                        })
                      }
                    >
                      Bookmark
                    </button>
                  </div>
                  <p>
                    {info(s, p).passes} passes · {info(s, p).attempts} submissions
                  </p>
                </>
              )}
            </>
          ) : tab === 'Examples' ? (
            tests.map(([a, v], i) => (
              <pre key={i}>
                {JSON.stringify(a)} → {String(v)}
              </pre>
            ))
          ) : tab === 'Visualizer' ? (
            <Lab p={p} s={s} save={save} go={go} embedded />
          ) : tab === 'Complexity' ? (
            <>
              <h3>Reference cost</h3>
              <code>{p.cost}</code>
              <p>{p.order}</p>
              <p>
                Count the reachable states and sum the work of their transitions. Account for both cache
                and stack when using recursion.
              </p>
            </>
          ) : tab === 'Notes' ? (
            <label>Personal notes{text(key(p, 'notes'))}</label>
          ) : tab === 'Submissions' ? (
            <>
              <pre>{s.prefs[key(p, 'log')] || 'No submissions yet.'}</pre>
              <button
                disabled={!previous || busy}
                onClick={() => {
                  save({
                    ...s,
                    drafts: { ...s.drafts, [id]: previous },
                    prefs: { ...s.prefs, [id + ':help']: 'yes', [id + ':fresh']: 'no' },
                  })
                }}
              >
                Restore last submission · assisted
              </button>
            </>
          ) : tab === 'Explain' ? (
            prompts.map((v, i) => (
              <label key={v}>
                {i === 5 ? p.transfer : v}
                {text(fields[i])}
              </label>
            ))
          ) : (
            <>
              <p>Hints mark this draft as assisted. The eighth hint reveals the Java solution.</p>
              {hintsList.slice(0, hints).map((v, i) =>
                i === 7 ? (
                  <div key={i} className="dpLines">
                    {v.split('\n').map((str, j) => (
                      <button onClick={() => inspect(j)} key={j} aria-pressed={j === line}>
                        {str}
                      </button>
                    ))}
                    {line >= 0 && <p>{explain(v.split('\n')[line], p)}</p>}
                    <p>{p.cost}</p>
                  </div>
                ) : (
                  <pre key={i}>
                    {i + 1}. {v}
                  </pre>
                ),
              )}
              {hints < 8 && (
                <button
                  disabled={busy}
                  onClick={() => {
                    reveal(hints + 1)
                    save({
                      ...s,
                      prefs: {
                        ...s.prefs,
                        [id + ':help']: 'yes',
                        [key(p, 'help')]: String(info(s, p).hint + 1),
                      },
                    })
                  }}
                >
                  {hints === 7 ? 'Reveal Java solution' : 'Hint ' + (hints + 1) + ' / 8'}
                </button>
              )}
            </>
          )}
          <label className="dpResize">
            Panel width
            <input
              aria-label="Panel width"
              type="range"
              min={25}
              max={60}
              value={width}
              onChange={(e) => resize(+e.target.value)}
            />
          </label>
        </section>
        <section ref={editor} className="dpBox dpEditor">
          <div className="dpRow">
            <select
              aria-label="Language"
              value={lang}
              disabled={busy || !!report}
              onChange={(e) => {
                setLang(e.target.value)
                save({ ...s, prefs: { ...s.prefs, dpLanguage: e.target.value } })
                show('')
              }}
            >
              <option>Java</option>
              <option>JavaScript</option>
            </select>
            <select aria-label="Code font size" value={size} onChange={(e) => font(+e.target.value)}>
              {[13, 15, 18, 21].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            <button
              onClick={() => {
                if (document.fullscreenElement) void document.exitFullscreen()
                else void editor.current?.requestFullscreen?.()
              }}
            >
              Full screen
            </button>
            <button
              disabled={busy || !!report}
              onClick={() => {
                if (confirm('Replace this draft with a blank signature?')) {
                  reveal(0)
                  show('')
                  save({
                    ...s,
                    drafts: { ...s.drafts, [id]: starter },
                    prefs: {
                      ...s.prefs,
                      [id + ':help']: 'no',
                      [id + ':fresh']: 'yes',
                      [key(p, 'seen')]: 'no',
                    },
                  })
                }
              }}
            >
              Reset draft
            </button>
          </div>
          <div
            className="dpIDE"
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault()
                void execute('sample')
              }
            }}
          >
            <Editor
              height="385px"
              language={lang.toLowerCase()}
              value={code}
              onChange={(v) => update(v ?? '')}
              theme="vs-dark"
              options={{
                fontSize: size,
                minimap: { enabled: false },
                automaticLayout: true,
                readOnly: busy || !!report,
                scrollBeyondLastLine: false,
                wordWrap: 'on',
              }}
            />
          </div>
          <div className="dpRow">
            <button disabled={busy || !!report || !local} onClick={() => execute('sample')}>
              Run examples
            </button>
            <button
              className="dpHot"
              disabled={busy || !!report || !local}
              onClick={() => execute('submit')}
            >
              Submit practice
            </button>
            {!js && providers?.remote && (
              <button disabled={busy || !!report} onClick={() => execute('private')}>
                Submit to private judge
              </button>
            )}
            {busy && (
              <button
                onClick={() => {
                  controller.current?.abort()
                  runBusy(false)
                  show('Run stopped.')
                }}
              >
                Stop
              </button>
            )}
          </div>
          <details>
            <summary>Custom test</summary>
            <input
              aria-label="Custom arguments"
              maxLength={600}
              value={custom}
              onChange={(e) => edit(e.target.value)}
            />
            <button disabled={busy || !!report || !local} onClick={() => execute('custom')}>
              Run custom
            </button>
          </details>
          {local ? (
            <p>
              Ctrl/⌘ + Enter runs examples. Submit adds up to six generated cases. All browser checks are
              public practice.
            </p>
          ) : providers ? (
            <p>
              Local Java is unavailable. Select JavaScript for browser execution. Java editing and drafts
              still work.
            </p>
          ) : (
            <p>Checking Java runtime…</p>
          )}
          {!js && providers?.remote && (
            <p>
              The private judge sends your Java code to the configured sandbox. Sign in to use your daily
              quota. Private runs do not grant verified XP.
            </p>
          )}
          {!interview && s.prefs[key(p, 'bossReady')] === 'yes' && !info(s, p).has('boss') && (
            <p>Boss challenge · Reset the draft and pass from scratch without hints.</p>
          )}
          {(info(s, p).dueNow || s.prefs[key(p, 'seen')] === 'yes') &&
            previous !== undefined &&
            s.prefs[id + ':fresh'] !== 'yes' && (
              <p>Reset the draft before submitting to demonstrate independent recall.</p>
            )}
          <pre role="status">{output || 'Console ready'}</pre>
        </section>
      </div>
    </>
  )
}
function explain(line: string, p: Topic) {
  if (line.includes('return')) return 'Return the answer for this input. ' + p.state
  if (line.includes('for(') || line.includes('while(')) return p.order
  if (line.includes('Math.') || line.includes('+')) return p.formula
  if (line.includes('new ')) return 'Reserve storage for the states. ' + p.cost
  return p.idea
}
