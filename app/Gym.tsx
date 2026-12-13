import { Prediction } from './Prediction'
import { advancedViz } from '../lib/advanced-traces'
import { sessionProgress } from '../lib/revision'
import Debugger, { Hints } from './Debugger'
import type { editor } from 'monaco-editor'
import dynamic from 'next/dynamic'
import { useState, useEffect, useRef } from 'react'
import {
  Play,
  ArrowRight,
  RotateCcw,
  Maximize2,
  Minimize2,
  ChevronUp,
  ChevronDown,
  Check,
  Clock,
} from 'lucide-react'
import { recognition } from '../lib/recognition'
import { ExampleTrace } from './ExampleTrace'
import { firstExtra, topics, Problem } from '../lib/catalog'
import { lesson } from '../lib/lesson'
import { javascript } from '../lib/javascript'
import { java } from '../lib/java'
import { customCase } from '../lib/custom-case'
import { javaPractice, checkExamples, Verdict } from '../lib/browser-java'
import { api, practice } from '../lib/client'
import { submit, credit } from '../lib/progress'
import type { Shared } from './Arena'
import { Player } from './Visualizer'
import { algorithms } from '../lib/traces'
const Editor = dynamic(
  async () => {
    const mod = await import('@monaco-editor/react')
    mod.loader.config({ paths: { vs: '/vs' } })
    return mod.default
  },
  { ssr: false },
)
const levels = [
  'Understand',
  'Recognize',
  'Arrange',
  'Fill gaps',
  'Code along',
  'Memory',
  'Blank editor',
]
const fmt = JSON.stringify
export default function Gym({
  p,
  s,
  save,
  route,
  dailyDate,
}: Shared & { p: Problem; route: string; dailyDate?: string }) {
  const [ide, mount] = useState<editor.IStandaloneCodeEditor | null>(null)
  const [stage, set] = useState(
    route === 'pattern-radar'
      ? 1
      : ['problems', 'revision', 'daily-challenge', 'playground'].includes(route)
        ? 6
        : 0,
  )
  const [lang, language] = useState(route === 'playground' ? 'JavaScript' : s.prefs.language || 'Java')
  const [order, sort] = useState(p.steps.map((_, i) => (i + 1) % p.steps.length)),
    [answer, choose] = useState(''),
    [checked, check] = useState(false)
  const [memo, tick] = useState(-1),
    [duration, time] = useState(30),
    [focus, expand] = useState(false),
    [tab, view] = useState('Tests'),
    [result, show] = useState(''),
    [busy, wait] = useState(false),
    [custom, input] = useState(''),
    [font, resize] = useState(15),
    [seconds, clock] = useState(0)
  const [width, split] = useState(Number(s.prefs.width || 39)),
    [height, stretch] = useState(Number(s.prefs.height || 360))
  const drag = useRef(0),
    current = useRef(s)
  useEffect(() => {
    current.current = s
  }, [s])
  useEffect(() => {
    const id = setInterval(() => {
      clock((x) => x + 1)
      tick((x) => (x > 0 ? x - 1 : x))
    }, 1000)
    return () => clearInterval(id)
  }, [])
  const session = route === 'revision' ? sessionProgress(s, p, location.search) : null
  const dailyKey = 'daily-' + dailyDate + '-' + p.i
  const [reviewKey] = useState(() =>
    route === 'revision'
      ? '-review-' +
        (session?.start ?? (s.reviews[p.i]?.due ?? 'retry') + '-' + (s.events['fixed-' + p.i]?.at ?? 0))
      : route === 'daily-challenge'
        ? '-daily-' + dailyDate
        : '',
  )
  const key = p.slug + stage + lang + reviewKey
  const js = lang === 'JavaScript'
  const reference = js ? javascript : java
  const start = reference(p, stage === 3 ? 'fill' : 'blank')
  const code = s.drafts[key] ?? start
  function write(text: string) {
    if (!busy && result) show('Code changed. Run again to check the current draft.')
    const state = current.current
    const next = { ...state, drafts: { ...state.drafts, [key]: text } }
    current.current = next
    save(next)
  }
  function change(i: number) {
    set(i)
    show('')
    view('Tests')
    clock(0)
    tick(-1)
    expand(false)
  }
  function move(i: number, j: number) {
    const list = [...order]
    list.splice(j, 0, ...list.splice(i, 1))
    sort(list)
    check(false)
  }
  const right = order.every((n, i) => n === i)
  const options = recognition(p)
  const [providers, configure] = useState<{ remote: boolean; local: boolean } | null>(null)
  const [verify, setVerify] = useState(false)
  const running = useRef<AbortController | null>(null)
  useEffect(() => {
    api('judge')
      .then(configure)
      .catch(() => configure({ remote: false, local: false }))
    return () => running.current?.abort()
  }, [])
  const localJava = !!providers?.local && !(verify && providers.remote)
  const visual = algorithms.find((a) => a.problem === p.i)
  const example = p.i >= firstExtra
  const cases = p.cases
  async function run(send: boolean) {
    if (busy || running.current) return
    const controller = new AbortController()
    running.current = controller
    wait(true)
    view('Console')
    show('Running…')
    try {
      if (!code.trim()) throw Error('Write a solution before running.')
      if (code.length > 30000) throw Error('Code exceeds 30,000 characters.')
      let tests = cases
      if (!send && custom.trim()) {
        let value
        try {
          value = JSON.parse(custom)
        } catch {
          throw Error('Use JSON like ' + fmt(cases[0]))
        }
        tests = [customCase(p, value)]
      }
      let verdict: Verdict
      if (js) {
        const out = await practice(code, tests)
        verdict = checkExamples(
          tests,
          out.map((v) => fmt(v)),
        )
      } else if (localJava) {
        verdict = await javaPractice(p, code, tests, show, controller.signal)
      } else if (providers?.remote) {
        show('Waiting for Judge0…')
        const remote = await api('judge', {
          code,
          i: p.i,
          send,
          custom: tests === cases ? undefined : tests[0],
        })
        verdict = { ...remote, verified: send && remote.ok }
      } else
        throw Error(
          'Java execution unavailable. Set up browser Java locally with npm run java:setup or connect Judge0.',
        )
      const { ok, message } = verdict
      show(message)
      if (send) {
        const next = submit(current.current, p, {
          i: p.i,
          code,
          lang,
          stage,
          ok,
          message: message.slice(0, 500),
          seconds,
          at: Date.now(),
          verified: verdict.verified === true,
        })
        save(dailyDate && ok ? credit(next, dailyKey, 0) : next)
      }
    } catch (e) {
      show(String(e) + '\nYour draft is saved.')
    } finally {
      running.current = null
      wait(false)
    }
  }
  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      if (e.key === 'Escape') expand(false)
      if (stage < 3 || (stage === 5 && memo !== 0) || busy) return
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        e.stopPropagation()
        run(e.shiftKey)
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        view('Console')
        show('Draft saved automatically.')
      }
      if (e.altKey) {
        const k = e.key.toLowerCase()
        if (['t', 'f', 'h', 'v'].includes(k)) e.preventDefault()
        if (k === 't') view('Tests')
        if (k === 'f') expand((x) => !x)
        if (k === 'h' && stage < 5) view('Hint')
        if (k === 'v' && stage < 5 && (visual || example)) view('Trace')
      }
    }
    window.addEventListener('keydown', keyboard, true)
    return () => window.removeEventListener('keydown', keyboard, true)
  })
  const [baseline, ...followUps] = lesson[p.i]
  const study = (
    <>
      <h3>Start simple</h3>
      <p>{baseline}</p>
      <h3>{p.pattern}</h3>
      <p>{p.why}</p>
      <ol>
        {p.steps.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ol>
      <p>Time / auxiliary space · {p.cost}</p>
      <p>Watch out · {p.trap}</p>
      <h3>Try explaining it</h3>
      <p>What stays true after each step? Why does the algorithm stop?</p>
      <ul>
        {followUps.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
    </>
  )
  const description = (
    <>
      <div className="row">
        <small className={p.difficulty.toLowerCase()}>{p.difficulty}</small>
        <small>{p.xp} XP independent</small>
      </div>
      <h2>{p.title}</h2>
      <p>{p.task}</p>
      {stage < 6 && (
        <small>
          AA-{String(p.i + 1).padStart(3, '0')} · {p.topic} · {p.xp === 30 ? 15 : p.xp === 60 ? 25 : 40}{' '}
          min · Arise original
        </small>
      )}
      <p>
        Up to 500 items · integers −10,000 to 10,000 · printable ASCII excluding | and commas in words.
      </p>
      {!js && p.topic === 'Linked Lists' && <pre>Node(int val) · int val · Node next</pre>}
      {js && (
        <p>
          Use the JSON arguments below in order. Parameter a is the first input and b is the second when
          present.
        </p>
      )}
      {cases.map(([args, out], i) => (
        <pre key={i}>
          Input {fmt(args)}
          {'\n'}Output {fmt(out)}
        </pre>
      ))}
    </>
  )
  const next = (
    <button
      className="primary"
      disabled={(stage === 1 && answer !== p.pattern) || (stage === 2 && (!checked || !right))}
      onClick={() => {
        if (stage < 3) save(credit(s, stage + '-' + p.i, 10))
        change(stage + 1)
      }}
    >
      Continue to {levels[stage + 1]} <ArrowRight />
    </button>
  )
  const training = stage < 3 || (stage === 5 && memo !== 0)
  return (
    <main className={'workspace ' + (focus ? 'full' : '')}>
      {!focus && (
        <>
          <div className="between">
            <div className="row">
              {route === 'pattern-radar' ? (
                <a href="/pattern-radar">← Pattern Radar</a>
              ) : (
                <a href="/coding-gym">← Coding Gym</a>
              )}
              <a href={'/roadmap?topic=' + topics.indexOf(p.topic)}>Skill map</a>
            </div>
            <small>{p.title}</small>
          </div>
          {(dailyDate || route === 'revision') && (
            <div className="sessionBar">
              <div>
                <b>
                  {dailyDate
                    ? s.events[dailyKey]
                      ? 'Daily challenge complete'
                      : 'Daily challenge'
                    : session
                      ? session.finished === session.count
                        ? 'Session complete'
                        : 'Revision · ' + session.finished + ' / ' + session.count + ' complete'
                      : 'Independent review'}
                </b>
                {s.reviews[p.i] && (
                  <small>
                    {s.reviews[p.i].due <= Date.now()
                      ? 'Review due'
                      : 'Next review · ' + new Date(s.reviews[p.i].due).toLocaleString()}
                  </small>
                )}
              </div>
              {session?.solved && session.next ? (
                <a className="primary" href={session.next}>
                  Next exercise <ArrowRight />
                </a>
              ) : (
                <a href="/revision">
                  Smart Revision <ArrowRight />
                </a>
              )}
            </div>
          )}
          {route !== 'revision' && !dailyDate && (
            <div className="levels">
              {levels.map((x, i) => (
                <button
                  key={x}
                  disabled={busy}
                  onClick={() => change(i)}
                  className={stage === i ? 'active' : ''}
                >
                  {i + 1}. {x}
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {training ? (
        <div className="grid pair lesson">
          <article className="panel pad">
            {description}
            {stage === 0 && !visual && !advancedViz.some((g) => g.modes.includes(p.i)) && (
              <Prediction compact key={p.i} id={p.i} />
            )}
            {stage === 0 && example && <ExampleTrace p={p} />}
            {stage === 0 && visual && <Player compact algorithm={visual} />}
          </article>
          <article className="panel pad">
            <div className="eyebrow">Level {stage + 1}</div>
            <h2>{levels[stage]}</h2>
            {stage === 0 && (
              <>
                <p>
                  What can you infer about the input? What exactly must you return? Try the examples by
                  hand. How much work would a brute-force approach take?
                </p>
                <details>
                  <summary>Reveal key observation</summary>
                  {baseline} {p.why}
                </details>
                {next}
              </>
            )}
            {stage === 1 && (
              <>
                <p>Which strategy fits this problem best?</p>
                {options.map(({ name: x }) => (
                  <button
                    className={'choice ' + (x === answer ? 'active' : '')}
                    key={x}
                    onClick={() => choose(x)}
                  >
                    {x}
                  </button>
                ))}
                {answer && (
                  <p>
                    {answer === p.pattern ? 'Correct. ' : 'Consider the trade-off. '}
                    {options.find((x) => x.name === answer)?.reason}
                  </p>
                )}
                {next}
              </>
            )}
            {stage === 2 && (
              <>
                <p>Drag the steps into order or use the arrows.</p>
                {order.map((x, i) => (
                  <div
                    className={'step row ' + (checked && x !== i ? 'wrong' : '')}
                    draggable
                    onDragStart={() => (drag.current = i)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => move(drag.current, i)}
                    key={x}
                  >
                    <span>{p.steps[x]}</span>
                    <button aria-label="Move up" disabled={!i} onClick={() => move(i, i - 1)}>
                      <ChevronUp />
                    </button>
                    <button
                      aria-label="Move down"
                      disabled={i === order.length - 1}
                      onClick={() => move(i, i + 1)}
                    >
                      <ChevronDown />
                    </button>
                  </div>
                ))}
                {checked && (
                  <p>{right ? 'Correct order!' : 'Revisit the highlighted steps. ' + p.trap}</p>
                )}
                <button className="secondary" onClick={() => check(true)}>
                  Check order
                </button>
                {next}
              </>
            )}
            {stage === 5 &&
              (memo < 0 ? (
                <>
                  <p>Study the reference, then rebuild it without looking.</p>
                  <input
                    aria-label="Preview seconds"
                    type="number"
                    value={duration}
                    onChange={(e) => time(+e.target.value)}
                  />
                  <button
                    className="primary"
                    onClick={() => {
                      write(reference(p, 'blank'))
                      tick(Math.max(5, Math.min(duration, 180)))
                    }}
                  >
                    Preview for {Math.max(5, Math.min(duration, 180))} seconds
                  </button>
                </>
              ) : (
                <>
                  <pre>{reference(p)}</pre>
                  <button onClick={() => tick(0)}>Hide now · {memo}s</button>
                </>
              ))}
          </article>
        </div>
      ) : (
        <div className="split" style={{ gridTemplateColumns: focus ? '1fr' : width + '% 1fr' }}>
          {!focus && (
            <article className="panel pad description">
              {description}
              {stage === 3 && <p>Replace ___ with a working expression.</p>}
              {stage === 4 && study}
              {stage < 5 && (
                <details>
                  <summary>{lang} reference</summary>
                  <pre>{reference(p)}</pre>
                </details>
              )}
              {stage < 6 && next}
              <label>
                Problem panel width
                <input
                  type="range"
                  min="25"
                  max="60"
                  value={width}
                  onChange={(e) => {
                    split(+e.target.value)
                    save({ ...s, prefs: { ...s.prefs, width: e.target.value } })
                  }}
                />
              </label>
            </article>
          )}
          <article className="panel ide">
            <div className="between wraprow">
              <select
                aria-label="Language"
                disabled={busy || stage === 5}
                value={lang}
                onChange={(e) => {
                  language(e.target.value)
                  show('')
                }}
              >
                <option>Java</option>
                <option>JavaScript</option>
              </select>
              <small>
                <Clock />
                {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
              </small>
              <button aria-label="Font size" onClick={() => resize(font >= 20 ? 13 : font + 1)}>
                A{font}
              </button>
              <button
                aria-label="Reset draft"
                disabled={busy}
                onClick={() => {
                  if (confirm('Reset this draft?')) write(start)
                }}
              >
                <RotateCcw />
              </button>
              <button aria-label="Focus mode" onClick={() => expand(!focus)}>
                {focus ? <Minimize2 /> : <Maximize2 />}
              </button>
              {busy && localJava && !js && (
                <button className="secondary" onClick={() => running.current?.abort()}>
                  Stop
                </button>
              )}
              <button
                disabled={busy || (!js && !providers)}
                className="secondary"
                onClick={() => run(false)}
              >
                <Play />
                Run
              </button>
              <button
                disabled={busy || (!js && !providers)}
                className="primary"
                onClick={() => run(true)}
              >
                <Check />
                Submit
              </button>
            </div>
            <Editor
              key={key}
              onMount={mount}
              height={focus ? '60vh' : height}
              language={lang.toLowerCase()}
              value={code}
              onChange={(x) => write(x ?? '')}
              theme={s.prefs.theme === 'Minimal Light' ? 'light' : 'vs-dark'}
              options={{
                fontSize: font,
                fontFamily: 'JetBrains Mono',
                minimap: { enabled: false },
                automaticLayout: true,
                scrollBeyondLastLine: false,
                wordWrap: 'on',
                readOnly: busy,
              }}
            />
            <div className="between wraprow">
              <small>
                {js
                  ? 'Local practice · examples only'
                  : !providers
                    ? 'Checking Java availability…'
                    : localJava
                      ? 'Java 23 · Local practice · examples only'
                      : providers.remote
                        ? 'Judge0 · Sign in for verified submissions'
                        : 'Java · runtime not connected'}
                {!js && providers?.local && providers.remote && (
                  <select
                    disabled={busy}
                    aria-label="Execution mode"
                    value={verify ? 'remote' : 'local'}
                    onChange={(e) => setVerify(e.target.value === 'remote')}
                  >
                    <option value="local">Local</option>
                    <option value="remote">Judge0</option>
                  </select>
                )}
              </small>
              <input
                aria-label="Editor height"
                type="range"
                min="200"
                max="800"
                value={height}
                onChange={(e) => {
                  stretch(+e.target.value)
                  save({ ...s, prefs: { ...s.prefs, height: e.target.value } })
                }}
              />
            </div>
            <div className="levels">
              {[
                'Tests',
                'Console',
                'Debug',
                ...(stage < 5 ? ['Hint', 'Notes', ...(visual || example ? ['Trace'] : [])] : []),
                'History',
              ].map((t) => (
                <button key={t} className={tab === t ? 'active' : ''} onClick={() => view(t)}>
                  {t}
                </button>
              ))}
            </div>
            <div className="pad">
              {tab === 'Console' ? (
                <>
                  <pre
                    role="status"
                    aria-live="polite"
                    className={result.includes('All tests passed') ? 'passed' : ''}
                  >
                    {result || 'Run your code to see results.'}
                  </pre>
                  {!busy &&
                    s.history[0]?.i === p.i &&
                    !s.history[0].ok &&
                    s.history[0].code === code && (
                      <a href="/revision#mistakes">
                        Review in mistake notebook <ArrowRight />
                      </a>
                    )}
                </>
              ) : tab === 'Hint' ? (
                <Hints p={p} />
              ) : tab === 'Debug' ? (
                <Debugger
                  key={JSON.stringify([key, code, custom, localJava])}
                  p={p}
                  js={js}
                  local={localJava}
                  code={code}
                  custom={custom}
                  guided={stage < 5}
                  ide={ide}
                />
              ) : tab === 'Trace' && example ? (
                <ExampleTrace p={p} />
              ) : tab === 'Trace' && visual ? (
                <Player compact algorithm={visual} />
              ) : tab === 'Notes' ? (
                <textarea
                  aria-label="Notes"
                  value={s.notes[p.i] || ''}
                  onChange={(e) => save({ ...s, notes: { ...s.notes, [p.i]: e.target.value } })}
                />
              ) : tab === 'History' ? (
                <>
                  {!s.history.some((x) => x.i === p.i && x.lang === lang) &&
                    'No submissions in this language.'}
                  {s.history
                    .filter((x) => x.i === p.i && x.lang === lang)
                    .map((x) => (
                      <details key={x.at}>
                        <summary>
                          {new Date(x.at).toLocaleString()} · {x.ok ? 'Passed' : 'Retry'} ·{' '}
                          {levels[x.stage]}
                        </summary>
                        <pre>{x.message}</pre>
                        {stage < 5 && (
                          <>
                            <pre>{x.code}</pre>
                            <button disabled={busy} onClick={() => write(x.code)}>
                              Restore
                            </button>
                          </>
                        )}
                      </details>
                    ))}
                </>
              ) : (
                <div className="cases">
                  <div className="row wraprow">
                    {cases.map((c, i) => (
                      <button className="secondary" key={i} onClick={() => input(fmt(c))}>
                        Case {i + 1}
                      </button>
                    ))}
                    <button onClick={() => input('')}>All examples</button>
                  </div>
                  <label>
                    Custom test for Run · [arguments, expected output]
                    <input
                      placeholder={fmt(cases[0])}
                      value={custom}
                      onChange={(e) => input(e.target.value)}
                    />
                  </label>
                  <small>
                    {custom.trim() ? 'Run checks this case.' : 'Run checks all examples.'} Submit always
                    uses {js || localJava ? 'all public examples.' : 'public and private tests.'}
                  </small>
                </div>
              )}
            </div>
          </article>
        </div>
      )}
    </main>
  )
}
