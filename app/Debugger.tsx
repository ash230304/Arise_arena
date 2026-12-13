import { useEffect, useState, useRef } from 'react'
import type { editor } from 'monaco-editor'
import { Bug, Play, Pause, StepForward, StepBack, ChartNoAxesColumn, Lightbulb } from 'lucide-react'
import type { Problem } from '../lib/catalog'
import { customCase } from '../lib/custom-case'
import { practice } from '../lib/client'
import { javaPractice, checkExamples } from '../lib/browser-java'
import type { Frame } from '../lib/debug'

export function Hints({ p }: { p: Problem }) {
  const [count, set] = useState(0)
  const hints = [
    ['Edge case', p.trap],
    [p.pattern, p.why],
    ['Plan your code', p.steps.join(' → ')],
  ]
  return (
    <div className="dry">
      <div className="between">
        <strong>Progressive hints</strong>
        <small>{count} / 3 revealed</small>
      </div>
      {hints.slice(0, count).map(([title, body]) => (
        <section key={title}>
          <b>{title}</b>
          <p>{body}</p>
        </section>
      ))}
      {count < 3 ? (
        <button className="secondary" onClick={() => set(count + 1)}>
          <Lightbulb />
          Reveal hint {count + 1}
        </button>
      ) : (
        <button onClick={() => set(0)}>Hide hints</button>
      )}
    </div>
  )
}

function cells(value: string) {
  if (!value.startsWith('[')) return null
  try {
    const parsed = JSON.parse(value)
    if (Array.isArray(parsed) && parsed.every((x) => typeof x === 'number' || typeof x === 'string'))
      return parsed as (number | string)[]
  } catch {}
  return null
}

export default function Debugger({
  p,
  js,
  local,
  code,
  custom,
  guided,
  ide,
}: {
  p: Problem
  js: boolean
  local: boolean
  code: string
  custom: string
  guided: boolean
  ide: editor.IStandaloneCodeEditor | null
}) {
  const [frames, setFrames] = useState<Frame[]>([])
  const [step, seek] = useState(0)
  const [playing, play] = useState(false)
  const [busy, wait] = useState(false)
  const [message, status] = useState('')
  const [cut, truncate] = useState(false)
  const [speed, pace] = useState(1)
  const [samples, compare] = useState<Record<string, { size: number; visits: number }>>({})
  const [choice, choose] = useState(custom.trim() ? -1 : 0)
  const running = useRef<AbortController | null>(null)
  const frame = frames[step]
  const prev = frames[step - 1]
  const active = frame?.site
  const last = frames.length - 1
  useEffect(() => () => running.current?.abort(), [])
  useEffect(() => {
    if (!playing || !frame) return
    const id = setTimeout(() => {
      if (step < last) seek(step + 1)
      else if (!busy) play(false)
    }, 750 / speed)
    return () => clearTimeout(id)
  }, [playing, step, last, speed, busy, frame])
  useEffect(() => {
    if (!ide || !active || !ide.getModel()) return
    const { line, column, endColumn } = active
    const range = { startLineNumber: line, endLineNumber: line, startColumn: column, endColumn }
    const mark = ide.createDecorationsCollection([
      {
        range,
        options: { isWholeLine: true, className: 'debugLine', linesDecorationsClassName: 'debugMargin' },
      },
      { range, options: { inlineClassName: 'debugStatement' } },
    ])
    ide.revealLineInCenterIfOutsideViewport(line)
    return () => {
      if (ide.getModel()) mark.clear()
    }
  }, [ide, active])
  function reset() {
    setFrames([])
    seek(0)
    status('')
    play(false)
    truncate(false)
  }
  async function trace() {
    if (running.current) return
    reset()
    const controller = new AbortController()
    running.current = controller
    wait(true)
    status('Preparing dry run…')
    try {
      const input = choice < 0 ? customCase(p, JSON.parse(custom)) : p.cases[choice]
      const { instrument, limit } = await import('../lib/debug')
      if (controller.signal.aborted) return
      const draft = instrument(code, js)
      let count = 0
      const record = (raw: string) => {
        if (controller.signal.aborted) return
        try {
          const [id, values] = JSON.parse(raw)
          const site = draft.sites[id]
          if (
            !Number.isInteger(id) ||
            !site ||
            !Array.isArray(values) ||
            values.length !== site.names.length ||
            !values.every((v) => typeof v === 'string')
          )
            return
          if (count++ >= limit) {
            truncate(true)
            return
          }
          setFrames((old) => [...old, { site, values }])
        } catch {
          /* Ignore unrelated diagnostic output. */
        }
      }
      const result = js
        ? checkExamples(
            [input],
            (await practice(draft.code, [input], record, controller.signal)).map((v) =>
              JSON.stringify(v),
            ),
          )
        : await javaPractice(p, draft.code, [input], status, controller.signal, record)
      const first = input[0][0]
      if (result.ok && count && (Array.isArray(first) || typeof first === 'string')) {
        const name = choice < 0 ? 'Custom input' : 'Case ' + (choice + 1)
        compare((old) => ({ ...old, [name]: { size: first.length, visits: count } }))
      }
      status(result.message)
    } catch (e) {
      status(String(e))
    } finally {
      running.current = null
      wait(false)
    }
  }
  const visits = new Map<number, number>()
  for (const f of frames) visits.set(f.site.line, (visits.get(f.site.line) || 0) + 1)
  const hot = [...visits].sort((a, b) => b[1] - a[1]).slice(0, 3)
  const depth = Math.max(0, ...frames.map((f) => f.site.depth))
  function jump(i: number) {
    play(false)
    seek(i)
  }
  return (
    <div className="dry">
      <div className="between wraprow">
        <strong>
          <Bug /> Dry run
        </strong>
        <div className="row wraprow">
          <select
            aria-label="Debug input"
            disabled={busy}
            value={choice}
            onChange={(e) => {
              reset()
              choose(+e.target.value)
            }}
          >
            {p.cases.map((_, i) => (
              <option value={i} key={i}>
                Case {i + 1}
              </option>
            ))}
            {custom.trim() && <option value={-1}>Custom input</option>}
          </select>
          {busy ? (
            <button className="secondary" onClick={() => running.current?.abort()}>
              Stop dry run
            </button>
          ) : (
            <button className="primary" disabled={!js && !local} onClick={trace}>
              <Play />
              Start dry run
            </button>
          )}
        </div>
      </div>
      <small className="debugInput">
        {choice < 0
          ? custom
          : 'Input ' +
            JSON.stringify(p.cases[choice][0]) +
            ' · Expected ' +
            JSON.stringify(p.cases[choice][1])}
      </small>
      {!js && !local ? (
        <p>
          Dry runs require local Java. Select the local runtime if available or switch to JavaScript.
        </p>
      ) : (
        !frame &&
        !message && (
          <p>
            Step through your draft and inspect values before each statement. Use Tests to enter custom
            input. Dry runs earn no XP.
          </p>
        )
      )}
      {frame && (
        <>
          <div className="debugControls">
            <button aria-label="Previous statement" disabled={!step} onClick={() => jump(step - 1)}>
              <StepBack />
            </button>
            <button
              aria-label={playing ? 'Pause replay' : 'Play replay'}
              onClick={() => {
                if (!playing && step === last) seek(0)
                play(!playing)
              }}
            >
              {playing ? <Pause /> : <Play />}
            </button>
            <button aria-label="Next statement" disabled={step === last} onClick={() => jump(step + 1)}>
              <StepForward />
            </button>
            <input
              type="range"
              aria-label="Execution step"
              min={0}
              max={last}
              value={step}
              onChange={(e) => jump(+e.target.value)}
            />
            <small>
              {step + 1} / {frames.length}
            </small>
            <select aria-label="Replay speed" value={speed} onChange={(e) => pace(+e.target.value)}>
              {[0.5, 1, 2, 4].map((x) => (
                <option value={x} key={x}>
                  {x}×
                </option>
              ))}
            </select>
          </div>
          <div className="atLine">
            <b>Before L{active.line}</b>
            <code>{active.text}</code>
          </div>
          <div className="between">
            <strong>Variables</strong>
            <small>Changes in green</small>
          </div>
          <div className="watch">
            {active.names.map((name, i) => {
              const value = frame.values[i]
              const old = prev?.values[prev.site.names.indexOf(name)]
              const list = cells(value),
                prior = cells(old ?? '')
              return (
                <div key={name} className={list ? 'arrayWatch' : ''}>
                  <b>{name}</b>
                  {list?.length ? (
                    <div>
                      {list.map((v, j) => (
                        <span key={j} className={prev && prior?.[j] !== v ? 'updated' : ''}>
                          <small>{j}</small>
                          {String(v)}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <code key={value} className={prev && old !== value ? 'updated' : ''}>
                      {value || '""'}
                    </code>
                  )}
                </div>
              )
            })}
            {!active.names.length && <small>No tracked variables in scope.</small>}
          </div>
          {cut && <small>Showing the first 150 steps. Try a shorter input for a complete replay.</small>}
          <details>
            <summary>
              <ChartNoAxesColumn /> Complexity · {frames.length}
              {cut ? '+' : ''} statement visits
            </summary>
            {!!Object.keys(samples).length && (
              <>
                <p>Passing runs · first input length vs. statement visits</p>
                {Object.entries(samples)
                  .sort((a, b) => a[1].size - b[1].size)
                  .map(([name, sample]) => (
                    <div key={name} className="heat">
                      <small>
                        {name} · n = {sample.size}
                      </small>
                      <progress
                        max={Math.max(...Object.values(samples).map((s) => s.visits))}
                        value={sample.visits}
                      />
                      <b>{sample.visits > 150 ? '150+' : sample.visits}</b>
                    </div>
                  ))}
                {Object.keys(samples).length === 1 && (
                  <small>Run a different case here to compare the same draft.</small>
                )}
              </>
            )}
            <p>Most visited lines in this recording</p>
            {hot.map(([line, n]) => (
              <div className="heat" key={line}>
                <button onClick={() => jump(frames.findIndex((f) => f.site.line === line))}>
                  Line {line}
                </button>
                <progress max={hot[0][1]} value={n} />
                <b>{n}×</b>
              </div>
            ))}
            <p>
              Deepest observed loop nesting · {depth}.{' '}
              {depth > 1
                ? 'Check how often the inner loop runs for each outer iteration.'
                : depth
                  ? 'Does each iteration remove one item or halve the remaining work?'
                  : 'Check library calls and recursion for work outside explicit loops.'}
            </p>
            <small>
              Counts cover instrumented statements in this sample. Conditions, library internals and
              memory allocations are excluded. One run cannot establish Big O.
            </small>
            {guided && <p>Reference time / auxiliary space · {p.cost}</p>}
          </details>
          <small>
            Tracks up to ten variables per statement. Long values are shortened. Use Run to confirm
            normal behavior.
          </small>
        </>
      )}
      {message && (
        <pre role="status" className={message.includes('All tests passed') ? 'passed' : ''}>
          {message}
        </pre>
      )}
    </div>
  )
}
