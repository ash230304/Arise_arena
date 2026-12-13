import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  ChartNoAxesCombined,
  Check,
  Code2,
  Layers,
  MemoryStick,
  Pause,
  Play,
  RotateCcw,
  StepBack,
  StepForward,
  Variable,
  Zap,
  GraduationCap,
} from 'lucide-react'
import {
  labs,
  checks,
  growth,
  loops,
  countRows,
  memoryFrame,
  memoryModes,
  recursions,
  callTrace,
  rush,
  bounds,
  labPass,
} from '../lib/foundations'
import type { Shared } from './Arena'
const icons = [ChartNoAxesCombined, Variable, MemoryStick, Layers, Zap]
const number = (v: number) => v.toLocaleString('en-US')
function Switch({
  names,
  active,
  onPick,
}: {
  names: readonly string[]
  active: number
  onPick: (i: number) => void
}) {
  return (
    <div className="labSwitch">
      {names.map((name, i) => (
        <button key={name} aria-pressed={i === active} onClick={() => onPick(i)}>
          {name}
        </button>
      ))}
    </div>
  )
}
function Size({
  value,
  min,
  max,
  set,
  label = 'Input size',
}: {
  value: number
  min: number
  max: number
  set: (n: number) => void
  label?: string
}) {
  return (
    <div className="labSize">
      <strong>{label}</strong>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => set(+e.target.value)}
      />
      <b>n = {value}</b>
    </div>
  )
}
function Growth() {
  const [n, set] = useState(12),
    [selected, select] = useState(2),
    [exp, toggle] = useState(false)
  const current = growth[selected]
  const x = (i: number) => 43 + (i - 2) * 25
  const y = (v: number) => 231 - 205 * (exp ? Math.log2(v) / 20 : v / 400)
  const ticks = exp ? [1, 32, 1024, 32768, 1048576] : [0, 100, 200, 300, 400]
  const xTicks = [2, 5, 8, 11, 14, 17, 20]
  const curves = exp ? growth : growth.slice(0, 5)
  const count = current.value(n)
  return (
    <>
      <div className="labGrid">
        <section className="panel labPanel">
          <div className="between wraprow">
            <h3>Work vs. input size</h3>
            <Switch
              names={['Linear scale', 'Log scale']}
              active={Number(exp)}
              onPick={(v) => {
                toggle(!!v)
                if (!v && selected === 5) select(2)
              }}
            />
          </div>
          <svg
            className="growthChart"
            viewBox="-19 0 545 275"
            role="img"
            aria-label={
              'Growth curves at input ' +
              n +
              '. ' +
              current.name +
              ' takes ' +
              number(count) +
              ' model steps.'
            }
          >
            <text x="43" y="13">
              Steps
            </text>
            <text x="268" y="274" textAnchor="middle">
              Input size (n)
            </text>
            {ticks.map((t, i) => (
              <g key={t}>
                <line x1="43" x2="493" y1={y(t)} y2={y(t)} />
                <text x="34" textAnchor="end" y={y(t) + 5}>
                  {exp ? ['1', '32', '2¹⁰', '2¹⁵', '2²⁰'][i] : t}
                </text>
              </g>
            ))}
            {xTicks.map((t) => (
              <text key={t} x={x(t)} y="253" textAnchor="middle">
                {t}
              </text>
            ))}
            <line className="labCursor" x1={x(n)} x2={x(n)} y1="16" y2="231" />
            {curves.map((c, i) => (
              <g key={c.name} onClick={() => select(i)} style={{ cursor: 'pointer' }}>
                <polyline
                  stroke={c.color}
                  strokeWidth={i === selected ? 4 : 2.5}
                  opacity={i === selected ? 1 : 0.65}
                  points={Array.from({ length: 19 }, (_, j) => x(j + 2) + ',' + y(c.value(j + 2))).join(
                    ' ',
                  )}
                />
                <circle cx={x(n)} cy={y(c.value(n))} r={i === selected ? 7 : 4} fill={c.color} />
              </g>
            ))}
          </svg>
          <Size value={n} min={2} max={20} set={set} />
          <small>
            {exp
              ? 'Each grid step multiplies work by 32. Log scale makes the exponential curve visible.'
              : 'Each grid step adds 100 operations. Select O(2ⁿ) to include exponential growth.'}
          </small>
        </section>
        <section className="panel labPanel">
          <div className="between">
            <h3>Compare strategies</h3>
            <small>Model steps</small>
          </div>
          <div className="growthList">
            {growth.map((c, i) => (
              <button
                key={c.name}
                aria-pressed={selected === i}
                onClick={() => {
                  select(i)
                  if (i === 5) toggle(true)
                }}
              >
                <i style={{ background: c.color }} />
                <b>{c.name}</b>
                <span>{c.label}</span>
                <strong>{number(c.value(n))}</strong>
              </button>
            ))}
          </div>
        </section>
      </div>
      <section className="panel labPanel labExplain">
        <div>
          <h3>
            {current.label} · {current.name}
          </h3>
          <p>{current.idea}</p>
          <b>
            Double n from {n} to {n * 2}
          </b>{' '}
          · {number(count)} → {number(current.value(n * 2))} steps
        </div>
        <pre>{current.code}</pre>
      </section>
      <details className="labDeep">
        <summary>What Big O actually guarantees</summary>
        <p>
          Big O gives an eventual upper bound as the input grows. For a function f to be O(g), a fixed
          multiple of g must cover f beyond some input size. For example, 3n + 12 ≤ 4n once n ≥ 12.
        </p>
        <p>
          Ω is a lower bound. Θ means matching upper and lower bounds. A scan is Θ(n) and also O(n²), but
          O(n) is the tighter description. Best, average and worst case describe which inputs you
          measure.
        </p>
        <p>
          The curves show specific operation counts chosen to illustrate growth. Actual timings depend on
          the implementation and device. At n = 100,000, a full scan makes 100,000 visits while an
          ordered pair loop makes 10 billion. Always check the largest allowed input.
        </p>
      </details>
    </>
  )
}
function MathLab() {
  const [kind, pick] = useState(0),
    [n, set] = useState(8)
  const rows = countRows(kind, n)
  const lesson = loops[kind],
    total = kind === 2 ? rows.length : rows.reduce((a, b) => a + b, 0)
  return (
    <>
      <div className="labGrid">
        <section className="panel labPanel">
          <Switch names={loops.map((l) => l.name)} active={kind} onPick={pick} />
          <Size value={n} min={2} max={12} set={set} />
          <div className="labRows" key={kind + '-' + n}>
            {rows.map((count, i) => (
              <div key={i}>
                <small>{kind === 2 ? 'n=' + count : 'i=' + i}</small>
                {Array.from({ length: n }, (_, j) => (
                  <span
                    key={j}
                    className={
                      (
                        kind === 2
                          ? j < Math.ceil(count / 2)
                          : kind === 0
                            ? j > i
                            : j < i + 2 && j >= i + 2 - count && count > 0
                      )
                        ? 'lit'
                        : kind === 2 && j >= count
                          ? 'gone'
                          : ''
                    }
                    style={{ animationDelay: i * 40 + 'ms' }}
                  />
                ))}
                <b>{kind === 2 ? '→ ' + Math.ceil(count / 2) : count}</b>
              </div>
            ))}
          </div>
          <p>{lesson.explain}</p>
        </section>
        <section className="panel labPanel">
          <div className="eyebrow">
            <Variable />
            Count the steps
          </div>
          <h2>
            {total} {['comparisons', 'advances', 'cuts'][kind]}
          </h2>
          <pre>{lesson.code}</pre>
          <h3>{lesson.cost} time</h3>
          <p>{lesson.proof}</p>
          <small>
            Each loop uses O(1) extra space. The picture is a teaching aid, separate from the algorithm’s
            memory.
          </small>
        </section>
      </div>
      <details className="labDeep">
        <summary>When do I add costs or multiply them?</summary>
        <p>
          Two scans in sequence cost n + n = 2n, which is linear. If each of n turns performs a complete
          scan of m items, the total is nm. When the amount of inner work varies, add the rows as in the
          pictures above. Keep n and m separate unless they are related.
        </p>
      </details>
    </>
  )
}
function Memory() {
  const [kind, pick] = useState(0),
    [n, set] = useState(5),
    [index, choose] = useState(1),
    [value, write] = useState(42)
  const { a, b, extra } = memoryFrame(kind === 1, n, index, value)
  const mode = memoryModes[kind]
  return (
    <>
      <div className="labGrid">
        <section className="panel labPanel">
          <Switch names={['Share a reference', 'Make a copy']} active={kind} onPick={pick} />
          <Size
            value={n}
            min={2}
            max={8}
            set={(v) => {
              set(v)
              choose(Math.min(index, v - 1))
            }}
          />
          <p>
            Choose a slot to write through b. Each experiment starts from the same sequence of odd
            numbers.
          </p>
          <div className="labWrite">
            <span>b[</span>
            <select aria-label="Write index" value={index} onChange={(e) => choose(+e.target.value)}>
              {b.map((_, i) => (
                <option key={i}>{i}</option>
              ))}
            </select>
            <span>] = </span>
            <select aria-label="Write value" value={value} onChange={(e) => write(+e.target.value)}>
              {[42, 0, -8, 16].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </div>
          <div className="labMemory" key={kind}>
            {[a, b].map((arr, i) => (
              <div key={i}>
                <small>
                  {i ? 'b' : 'a'} → Array {i && kind ? 'B' : 'A'}
                </small>
                <div>
                  {arr.map((v, j) => (
                    <button
                      key={j}
                      aria-label={(i ? 'b' : 'a') + ' index ' + j + ' value ' + v}
                      aria-pressed={j === index}
                      onClick={() => choose(j)}
                    >
                      <small>{j}</small>
                      <b key={v}>{v}</b>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <strong>
            a[{index}] = {a[index]} · b[{index}] = {b[index]}
          </strong>
        </section>
        <section className="panel labPanel">
          <div className="eyebrow">
            <MemoryStick />
            Extra storage
          </div>
          <h2>{extra} new array slots</h2>
          <pre>
            {'a = [' +
              a.map((_, i) => 2 * i + 1).join(', ') +
              ']\n' +
              mode.code +
              '\nb[' +
              index +
              '] = ' +
              value}
          </pre>
          <h3>{mode.space} auxiliary space</h3>
          <p>{mode.why}</p>
          <small>
            Counts exclude the original input. A reference itself uses a fixed amount of storage in this
            model.
          </small>
        </section>
      </div>
      <details className="labDeep">
        <summary>Why can a copy still share data?</summary>
        <p>
          JavaScript slice makes a shallow copy. Each slot in the new array gets the old slot’s value. If
          that value is a reference to an object, both arrays can still change the same object.
        </p>
        <pre>{'a = [{score: 1}]\nb = a.slice()\nb[0].score = 9\n// a[0].score is now 9 too'}</pre>
        <p>
          Space complexity asks how much storage is live at the busiest moment. Reusing one temporary
          number in a loop costs O(1) extra space even if the loop executes a million times. Recursive
          calls also use storage while waiting.
        </p>
      </details>
    </>
  )
}

function Recursion() {
  const [kind, pick] = useState(0),
    [n, set] = useState(4),
    [step, seek] = useState(0),
    [playing, play] = useState(false),
    [speed, pace] = useState(1)
  const traces = useMemo(() => recursions.map((_, i) => callTrace(i, n)), [n])
  const most = Math.max(...traces.map((t) => t.at(-1)!.calls))
  const trace = traces[kind],
    last = trace.length - 1
  const f = trace[step],
    lesson = recursions[kind]
  function go(i: number) {
    play(false)
    seek(i)
  }
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      seek(step + 1)
      if (step + 1 === last) play(false)
    }, 1050 / speed)
    return () => clearTimeout(timer)
  }, [playing, speed, step, last])
  return (
    <>
      <section className="panel labPanel">
        <div className="between wraprow">
          <Switch
            names={recursions.map((r) => r.name)}
            active={kind}
            onPick={(i) => {
              go(0)
              pick(i)
            }}
          />
          <Size
            min={0}
            max={8}
            value={n}
            set={(v) => {
              go(0)
              set(v)
            }}
          />
        </div>
        <p>
          {kind === 0
            ? 'Sum adds the numbers from 1 to n. The base case stops the chain at 0 and returns 0.'
            : 'Fibonacci starts with 0 and 1. Each later number is the sum of its two predecessors. The calls for 0 and 1 return immediately.'}
        </p>
        <div className="labPlayback">
          <button aria-label="Restart calls" onClick={() => go(0)}>
            <RotateCcw />
          </button>
          <button aria-label="Previous call step" disabled={!step} onClick={() => go(step - 1)}>
            <StepBack />
          </button>
          <button
            className="primary"
            aria-label={playing ? 'Pause calls' : 'Play calls'}
            onClick={() => {
              if (step === last) seek(0)
              play(!playing)
            }}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <button aria-label="Next call step" disabled={step === last} onClick={() => go(step + 1)}>
            <StepForward />
          </button>
          <input
            type="range"
            aria-label="Call stack step"
            min={0}
            max={last}
            value={step}
            onChange={(e) => go(+e.target.value)}
          />
          <small>
            {step + 1} / {trace.length}
          </small>
          <select aria-label="Call speed" value={speed} onChange={(e) => pace(+e.target.value)}>
            {[0.5, 1, 2, 4].map((x) => (
              <option key={x} value={x}>
                {x}×
              </option>
            ))}
          </select>
        </div>
        <div className="labStatus" role="status">
          {f.note}
        </div>
        <div className="labGrid stackGrid">
          <div>
            <div className="between">
              <h3>Call stack</h3>
              <small>
                {f.stack.length} live · {f.peak} peak · {f.calls} {f.calls === 1 ? 'call' : 'calls'}
              </small>
            </div>
            <div
              className="callStack"
              style={{ minHeight: 'min(' + Math.max(4, n + 1) * 45 + 'px, 36vw + 85px)' }}
            >
              {f.stack.map((c, i) => (
                <div key={i + '-' + c.n} className={i === f.stack.length - 1 ? 'current' : ''}>
                  <b>
                    {lesson.fn}({c.n})
                  </b>
                  <span>
                    {c.left === undefined ? '' : (kind ? 'a' : 'child') + ' = ' + c.left}
                    {c.right !== undefined ? ' · b = ' + c.right : ''}
                  </span>
                  <small>{i === f.stack.length - 1 ? 'Active' : 'Waiting'}</small>
                </div>
              ))}
              {f.result !== undefined && (
                <strong>
                  {lesson.fn}({n}) = {f.result}
                </strong>
              )}
            </div>
          </div>
          <div>
            <h3>Follow the code</h3>
            <pre className="callCode">
              {lesson.code.map((line, i) => (
                <span key={i} className={i === f.line ? 'current' : ''}>
                  {line}
                </span>
              ))}
            </pre>
            {kind === 2 && (
              <>
                <div className="between">
                  <b>Saved answers</b>
                  <small>{f.hits} reused</small>
                </div>
                <div className="labMemo">
                  {Object.entries(f.memo).map(([x, v]) => (
                    <span key={x}>
                      fib({x}) = {v}
                    </span>
                  ))}
                  {!Object.keys(f.memo).length && <small>Nothing saved yet</small>}
                </div>
              </>
            )}
            <small>
              {lesson.time} time · {lesson.space} space
            </small>
          </div>
        </div>
      </section>
      <section className="panel labPanel">
        <h3>Compare the same input · n = {n}</h3>
        <p>{lesson.why}</p>
        {recursions.map((r, i) => {
          const end = traces[i].at(-1)!
          return (
            <button
              key={r.name}
              className="callCompare"
              onClick={() => {
                go(0)
                pick(i)
              }}
            >
              <b>{r.name}</b>
              <progress max={most} value={end.calls} />
              <small>
                {end.calls} {end.calls === 1 ? 'call' : 'calls'} · {end.peak} peak
              </small>
            </button>
          )
        })}
        <p>
          Sum and Fibonacci compute different results. Compare the two Fibonacci rows to see how saving
          answers changes the work for the same result.
        </p>
      </section>
      <details className="labDeep">
        <summary>How do I reason about recursive complexity?</summary>
        <p>
          Write the work of one call plus the work it delegates. For sum, T(n) = T(n − 1) + O(1). For
          plain Fibonacci, T(n) = T(n − 1) + T(n − 2) + O(1). Count all the calls for time, but only
          simultaneous frames for stack space. A base case must be reachable from every valid input.
        </p>
      </details>
    </>
  )
}
function Checkpoint({ section, s, save }: Shared & { section: number }) {
  const [answer, set] = useState(-1)
  const [question, choices, right, why] = checks[section]
  const [earned] = useState(() => !!s.events['foundation-' + section + '-0'])
  return (
    <section className="panel labPanel labQuiz">
      <div className="eyebrow">
        <Check /> Check your understanding
      </div>
      <h3>{question}</h3>
      <div className="labSwitch">
        {choices.map((x, i) => (
          <button
            key={x}
            aria-pressed={answer === i}
            disabled={answer === right}
            onClick={() => {
              set(i)
              if (i === right) save(labPass(s, section))
            }}
          >
            {x}
          </button>
        ))}
      </div>
      {answer >= 0 && (
        <p role="status">
          <b>{answer === right ? (earned ? 'Correct.' : 'Correct · +10 practice XP.') : 'Try again.'}</b>{' '}
          {why}
        </p>
      )}
    </section>
  )
}
function Rush({ s, save }: Shared) {
  const [index, move] = useState(() =>
    Math.max(
      0,
      rush.findIndex((_, i) => !s.events['foundation-4-' + i]),
    ),
  )
  const [time, chooseTime] = useState(-1),
    [space, chooseSpace] = useState(-1),
    [checked, check] = useState(false)
  const [award, show] = useState(false)
  const [title, code, t, m, why] = rush[index]
  const passed = time === t && space === m
  const completed = rush.filter((_, i) => s.events['foundation-4-' + i]).length
  function pick(i: number) {
    move(i)
    check(false)
    chooseTime(-1)
    chooseSpace(-1)
    show(false)
  }
  return (
    <div className="labGrid">
      <section className="panel labPanel">
        <div className="eyebrow">
          <Code2 />
          Snippet {index + 1} / {rush.length}
        </div>
        <h2>{title}</h2>
        <pre>{code}</pre>
        <small>
          Assume n ≥ 1, an array a of length n, constant-time arithmetic and comparisons, and ordinary
          recursive calls. The symbol // means integer division.
        </small>
        <h3>
          Practice set · {completed} / {rush.length} solved
        </h3>
        <div className="rushNav">
          {rush.map((q, i) => (
            <button
              aria-current={i === index ? 'step' : undefined}
              key={q[0]}
              aria-label={'Snippet ' + (i + 1)}
              onClick={() => pick(i)}
              className={s.events['foundation-4-' + i] ? 'solved' : ''}
            >
              {i + 1}
            </button>
          ))}
        </div>
        {completed === rush.length && (
          <p>All ten snippets solved. Select any number to practice again.</p>
        )}
      </section>
      <section className="panel labPanel rushAnswer">
        <h3>Time complexity</h3>
        <div role="group" aria-label="Time complexity">
          <Switch
            names={bounds}
            active={time}
            onPick={(i) => {
              check(false)
              chooseTime(i)
            }}
          />
        </div>
        <h3>Auxiliary space</h3>
        <div role="group" aria-label="Auxiliary space">
          <Switch
            names={bounds}
            active={space}
            onPick={(i) => {
              check(false)
              chooseSpace(i)
            }}
          />
        </div>
        {checked && (
          <div role="status" className="labStatus">
            <b>
              {passed
                ? award
                  ? 'Correct · +10 practice XP.'
                  : 'Correct.'
                : time === t
                  ? 'Time is right. Recheck storage.'
                  : space === m
                    ? 'Space is right. Recount the work.'
                    : 'Recheck both bounds.'}
            </b>{' '}
            {why}
          </div>
        )}
        {checked && passed ? (
          <button className="primary" onClick={() => pick((index + 1) % rush.length)}>
            {index === rush.length - 1 ? 'Back to first snippet' : 'Next snippet'}
            <ArrowRight />
          </button>
        ) : (
          <button
            className="primary"
            disabled={time < 0 || space < 0}
            onClick={() => {
              check(true)
              if (passed) {
                const next = labPass(s, 4, index)
                show(next !== s)
                save(next)
              }
            }}
          >
            Check complexity <ArrowRight />
          </button>
        )}
      </section>
    </div>
  )
}

export default function Foundations({ slug, s, save }: Shared & { slug?: string }) {
  const section = Math.max(
    0,
    labs.findIndex((l) => l.slug === slug),
  )
  const lab = labs[section]
  const total = Object.keys(s.events).filter((k) => k.startsWith('foundation-')).length
  return (
    <div className="visualPage foundations">
      <div className="between wraprow">
        <div className="eyebrow">
          <GraduationCap /> DSA Foundations
        </div>
        <small>
          <Check />
          {total} / {checks.length + rush.length} checks passed
        </small>
      </div>
      <h1>Foundations & Complexity Lab</h1>
      <nav className="algoList" aria-label="Foundation lessons">
        {labs.map((l, i) => {
          const Icon = icons[i]
          return (
            <a
              key={l.slug}
              href={'/foundations/' + l.slug}
              aria-current={section === i ? 'page' : undefined}
            >
              <Icon />
              {l.name}
            </a>
          )
        })}
      </nav>
      <h2>{lab.title}</h2>
      <p>{lab.intro}</p>
      {section === 0 ? (
        <Growth />
      ) : section === 1 ? (
        <MathLab />
      ) : section === 2 ? (
        <Memory />
      ) : section === 3 ? (
        <Recursion />
      ) : (
        <Rush s={s} save={save} />
      )}
      {section < 4 && <Checkpoint key={section} section={section} s={s} save={save} />}
      <div className="between wraprow labFoot">
        <a href={section ? '/foundations/' + labs[section - 1].slug : '/roadmap'}>
          <ArrowLeft />
          {section ? labs[section - 1].name : 'Roadmap'}
        </a>
        <a href={lab.practice[1]}>
          {lab.practice[0]} <ArrowRight />
        </a>
        {section < 4 && (
          <a className="primary" href={'/foundations/' + labs[section + 1].slug}>
            Next · {labs[section + 1].name}
            <ArrowRight />
          </a>
        )}
      </div>
    </div>
  )
}
