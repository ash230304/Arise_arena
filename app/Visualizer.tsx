import { PointerLab } from './PointerLab'
import { WindowLab } from './WindowLab'
import { Prediction } from './Prediction'
import { kindId, basicPrompt } from '../lib/predictions'
import { advancedViz } from '../lib/advanced-traces'
import { AdvancedPlayer } from './AdvancedPlayer'
import { Network, Workflow, GitFork, Grid3x3 } from 'lucide-react'
import { useState, useEffect, useRef, useLayoutEffect, useMemo } from 'react'
import {
  ArrowLeftRight,
  Search,
  Braces,
  ChartNoAxesColumn,
  ScanLine,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  StepBack,
  StepForward,
  RotateCcw,
  SlidersHorizontal,
  ArrowRight,
  ChevronDown,
  CodeXml,
  Brain,
  Check,
  SquareStack,
} from 'lucide-react'
import { algorithms, Algorithm, Frame, parseInput, trace } from '../lib/traces'
import { catalog } from '../lib/catalog'
const icons = [
  ArrowLeftRight,
  Search,
  Braces,
  ChartNoAxesColumn,
  ScanLine,
  Network,
  Workflow,
  GitFork,
  Grid3x3,
]

export function Visualizer({ slug, lesson }: { lesson?: string; slug?: string }) {
  const advanced = advancedViz.find((a) => a.slug === slug)
  const selected = algorithms.find((a) => a.slug === slug) ?? algorithms[0]
  return (
    <div className="visualPage">
      <div className="eyebrow">
        <SquareStack />
        Interactive lessons
      </div>
      <h1>Algorithm Visualizer</h1>
      <nav className="algoList" aria-label="Choose an algorithm">
        {[...algorithms, ...advancedViz].map((a, i) => {
          const Icon = icons[i]
          return (
            <a
              key={a.slug}
              href={'/visualizer/' + a.slug}
              aria-current={a === (advanced ?? selected) ? 'page' : undefined}
            >
              <Icon />
              {a.name}
            </a>
          )
        })}
      </nav>
      {advanced ? (
        <AdvancedPlayer
          key={advanced.slug + lesson}
          lesson={lesson}
          problem={advanced.modes.find((i) => catalog[i].slug === lesson) ?? advanced.modes[0]}
        />
      ) : (
        <Player key={selected.slug + lesson} algorithm={selected} lesson={lesson} />
      )}
    </div>
  )
}

function Board({
  frame: f,
  values,
  duration,
  bars,
}: {
  bars: boolean
  frame: Frame
  values: readonly number[]
  duration: number
}) {
  const board = useRef<HTMLDivElement>(null)
  const last = useRef(f.order)
  const n = values.length,
    minimum = Math.min(...values),
    spread = Math.max(1, Math.max(...values) - minimum)
  useLayoutEffect(() => {
    const previous = last.current
    last.current = f.order
    if (!board.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const width = board.current.clientWidth / n
    const animations: Animation[] = []
    for (const node of board.current.querySelectorAll<HTMLElement>('[data-tile]')) {
      const id = Number(node.dataset.tile)
      const dx = (previous.indexOf(id) - f.order.indexOf(id)) * width
      if (!dx) continue
      const rise = Math.min(44, Math.max(width * 0.54, 26))
      animations.push(
        node.animate(
          [
            { transform: 'translate(' + dx + 'px,0)' },
            { transform: 'translate(' + dx / 2 + 'px,' + (dx < 0 ? -rise : rise) + 'px)' },
            { transform: 'translate(0,0)' },
          ],
          { duration, easing: 'ease-in-out' },
        ),
      )
    }
    return () => animations.forEach((animation) => animation.cancel())
  }, [f, duration, n])
  const pct = (i: number) => (100 * i) / n + '%'
  const pointers = Object.entries(f.pointers)
  const left = f.pair ? ((f.pair[0] + 0.5) / n) * 100 : 0
  const right = f.pair ? ((f.pair[1] + 0.5) / n) * 100 : 0
  return (
    <div
      className={'vizScene' + (bars ? ' vizBars' : '')}
      role="img"
      aria-label={
        'Array ' +
        f.order.map((id) => values[id]).join(', ') +
        '. ' +
        pointers.map(([key, i]) => key + ' at index ' + i).join(', ') +
        (f.range && f.range[1] >= f.range[0] ? ' Active interval ' + f.range.join(' to ') : '')
      }
    >
      <div className="vizTrack" ref={board} style={{ maxWidth: n * 82 }}>
        {f.range && f.range[1] >= f.range[0] && (
          <div
            className="vizWindow"
            style={{ left: pct(f.range[0]), width: pct(Math.max(0, f.range[1] - f.range[0] + 1)) }}
          />
        )}
        {f.pair && (
          <svg
            className="vizArc"
            style={{ left: left + '%', width: right - left + '%' }}
            viewBox="0 0 100 44"
            preserveAspectRatio="none"
          >
            <path d="M 1,43 C 1,-10 99,-10 99,43" vectorEffect="non-scaling-stroke" />
          </svg>
        )}
        {f.order.map((id, i) => {
          const fade = f.range && (i < f.range[0] || i > f.range[1])
          const active = pointers.findIndex(([, pos]) => pos === i)
          return (
            <div className="vizSlot" key={id} style={{ left: pct(i), width: pct(1) }}>
              <div
                data-tile={id}
                style={bars ? { height: 40 + (70 * (values[id] - minimum)) / spread + 'px' } : undefined}
                className={
                  'vizTile ' +
                  (fade
                    ? 'excluded'
                    : f.fixed?.includes(i)
                      ? 'settled'
                      : active === 0
                        ? 'hot'
                        : active === 1
                          ? 'cool'
                          : active === 2
                            ? 'center'
                            : '')
                }
              >
                {values[id]}
              </div>
            </div>
          )
        })}
        {f.order.map((_, i) => (
          <span key={i} className="vizIndex" style={{ left: pct(i + 0.5) }}>
            {i}
          </span>
        ))}
        {pointers.map(([key, pos], i) => {
          const offset = pointers.slice(0, i).filter(([, v]) => v === pos).length
          return (
            <b
              className={'vizPointer v' + i}
              key={key}
              style={{
                left: pct(pos + 0.5),
                marginTop: offset * 18,
                transitionDuration: duration + 'ms',
              }}
            >
              {offset === 0 && <span>↑</span>}
              {key}
            </b>
          )
        })}
      </div>
    </div>
  )
}

export function Player({
  algorithm: a,
  compact = false,
  lesson,
}: {
  algorithm: Algorithm
  compact?: boolean
  lesson?: string
}) {
  const [practice, lock] = useState(false)
  const [input, apply] = useState<{ values: readonly number[]; parameter: number }>({
    values: a.values,
    parameter: a.parameter,
  })
  const [pos, set] = useState(0),
    [running, play] = useState(false),
    [speed, rate] = useState(1)
  const [full, expand] = useState(false),
    [editing, edit] = useState(false),
    [error, warn] = useState('')
  const [predict, mode] = useState(false),
    [answer, pick] = useState(''),
    [code, display] = useState(!compact)

  const frames = useMemo(() => trace(a.slug, input.values, input.parameter), [a, input])
  const end = frames.length - 1,
    f = frames[pos],
    finished = pos === end
  const question = predict ? f.quiz : undefined
  const blocked = !!question && !answer
  const duration = Math.min(570, 720 / speed)
  const target = a.slug === 'two-sum' || a.slug === 'binary-search',
    windowed = a.slug === 'sliding-window'
  const lessons: string[][] = windowed
    ? [
        ['sum', 'Sum lab'],
        ['maximum', 'Maximum lab'],
      ]
    : a.slug === 'reverse-array'
      ? [['pointers', 'Two pointers lab']]
      : a.slug === 'binary-search'
        ? [['search', 'Search lab']]
        : []
  const [view, switchView] = useState(
    !compact && lesson && lessons.some(([id]) => id === lesson) ? lesson : 'trace',
  )
  function go(index: number) {
    play(false)
    pick('')
    set(Math.min(end, Math.max(0, index)))
  }
  function toggle() {
    if (editing) edit(false)
    if (finished) go(0)
    play(!running && !blocked)
  }
  useEffect(() => {
    if (!running) return
    if (finished || blocked) {
      play(false)
      return
    }
    const id = setTimeout(() => {
      pick('')
      set(pos + 1)
    }, 1550 / speed)
    return () => clearTimeout(id)
  }, [running, finished, blocked, speed, pos])
  useEffect(() => {
    if (!full) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') expand(false)
    }
    window.addEventListener('keydown', escape)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', escape)
    }
  }, [full])
  const params = target ? 'Target' : windowed ? 'Window size' : ''
  const output = f.result !== undefined ? JSON.stringify(f.result) : undefined
  const exercise = a.problem === null ? null : catalog[a.problem]
  return (
    <div
      className={'vizRoot ' + (full ? 'vizFull' : '') + (compact && !full ? ' vizMini' : '')}
      role="region"
      aria-label={a.name + ' reference visualization'}
      tabIndex={0}
      onKeyDown={(e) => {
        if (view !== 'trace' || practice || e.target !== e.currentTarget) return
        if (e.key === 'ArrowLeft') go(pos - 1)
        else if (e.key === 'ArrowRight' && !blocked) go(pos + 1)
        else if (e.key === ' ') toggle()
        else return
        e.preventDefault()
        e.stopPropagation()
      }}
    >
      <div className="vizTop">
        <div>
          <h2>{a.name}</h2>
          <p>{view === 'sum' ? 'Find the largest sum of k consecutive values.' : a.goal}</p>
        </div>
        <div className="row">
          <button
            className="secondary"
            disabled={practice}
            aria-expanded={editing}
            onClick={() => {
              edit(!editing)
              play(false)
              warn('')
            }}
          >
            <SlidersHorizontal />
            Edit input
          </button>
          <button aria-label={full ? 'Exit fullscreen' : 'Fullscreen'} onClick={() => expand(!full)}>
            {full ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
      </div>
      {lessons.length > 0 && !compact && (
        <div className="wlModes" role="group" aria-label={a.name + ' lessons'}>
          {[['trace', 'Guided replay'], ...lessons].map(([id, title]) => (
            <button
              key={id}
              aria-pressed={view === id}
              onClick={() => {
                play(false)
                switchView(id)
              }}
            >
              {title}
            </button>
          ))}
        </div>
      )}
      {editing && (
        <form
          className="vizInput"
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            try {
              const next = parseInput(a.slug, String(data.get('values')), String(data.get('extra') ?? 0))
              apply(next)
              go(0)
              edit(false)
              warn('')
            } catch (err) {
              warn((err as Error).message)
            }
          }}
        >
          <label>
            Array values
            <input
              name="values"
              defaultValue={input.values.join(', ')}
              autoComplete="off"
              maxLength={80}
            />
          </label>
          {params && (
            <label>
              {params}
              <input name="extra" defaultValue={input.parameter} maxLength={5} />
            </label>
          )}
          <button className="primary">Apply input</button>
          <button
            type="button"
            onClick={() => {
              apply({ values: a.values, parameter: a.parameter })
              go(0)
              edit(false)
              warn('')
            }}
          >
            Use example
          </button>
          {error && <div role="alert">{error}</div>}
        </form>
      )}
      {view === 'search' || view === 'pointers' ? (
        <PointerLab
          key={[view, input.values, input.parameter].join('/')}
          values={input.values}
          frames={frames}
          search={view === 'search'}
          target={input.parameter}
        />
      ) : view !== 'trace' ? (
        <WindowLab
          key={[view, input.values, input.parameter].join('/')}
          values={input.values}
          k={input.parameter}
          frames={frames}
          sum={view === 'sum'}
        />
      ) : (
        <div className="vizGrid">
          <section className="vizStage">
            <div className="vizBar">
              <small>
                <i />
                Reference algorithm
              </small>
              <button
                className={predict ? 'on' : ''}
                disabled={practice}
                aria-pressed={predict}
                onClick={() => {
                  play(false)
                  mode(!predict)
                  pick('')
                }}
              >
                <Brain />
                Predict next {predict && <Check />}
              </button>
            </div>
            <Board
              bars={a.slug === 'bubble-sort'}
              key={input.values.join(',')}
              frame={f}
              values={input.values}
              duration={duration}
            />
            {f.memory && (
              <div className="vizMemory">
                <span>{windowed ? 'Deque · value @ index' : 'Map · value → index'}</span>
                {!f.memory.length ? 'Empty' : f.memory.map((entry) => <b key={entry}>{entry}</b>)}
                {windowed && <strong>Output [{f.out?.join(', ')}]</strong>}
              </div>
            )}
            <div className="vizNote" aria-live="polite">
              <div>
                <strong>{f.action}</strong>
                {output !== undefined && <code>Return {output}</code>}
              </div>
              <p>{f.note}</p>
            </div>
            {question && (
              <div className="vizQuiz">
                <strong>{question.question}</strong>
                <div className="row wraprow">
                  {question.choices.map((x) => (
                    <button key={x} aria-pressed={answer === x} onClick={() => pick(x)}>
                      {x}
                    </button>
                  ))}
                </div>
                {answer && (
                  <p role="status">
                    {answer === question.answer
                      ? 'Correct. '
                      : 'The answer is “' + question.answer + '”. '}
                    {question.reason}
                  </p>
                )}
              </div>
            )}
            <Prediction
              compact={compact}
              id={kindId(a.problem)}
              prepare={(turn) => basicPrompt(kindId(a.problem), frames, turn)}
              lock={(index) => {
                lock(index !== null)
                if (index !== null) {
                  edit(false)
                  mode(false)
                  go(index)
                }
              }}
            />
            <div className="vizControls" inert={practice}>
              <div className="row">
                <input
                  type="range"
                  min="0"
                  max={end}
                  value={pos}
                  aria-label="Step"
                  style={{
                    background:
                      'linear-gradient(to right,var(--accent) ' +
                      (pos / end) * 100 +
                      '%,var(--border) 0)',
                  }}
                  onChange={(e) => go(+e.target.value)}
                />
                <small>
                  Step {pos + 1} / {frames.length}
                </small>
              </div>
              <div className="vizButtons">
                <button aria-label="Reset" title="Reset" onClick={() => go(0)}>
                  <RotateCcw />
                </button>
                <button aria-label="Previous step" disabled={!pos} onClick={() => go(pos - 1)}>
                  <StepBack />
                </button>
                <button disabled={blocked} className="primary" onClick={toggle}>
                  {running ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
                  {finished ? 'Replay' : running ? 'Pause' : 'Play'}
                </button>
                <button
                  aria-label="Next step"
                  disabled={finished || blocked}
                  onClick={() => go(pos + 1)}
                >
                  <StepForward />
                </button>
                <select
                  aria-label="Playback speed"
                  value={speed}
                  onChange={(e) => rate(+e.target.value)}
                >
                  {[0.5, 1, 1.5, 2].map((v) => (
                    <option value={v} key={v}>
                      {v}×
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>
          <aside className="vizSide">
            <button className="vizCodeTitle" aria-expanded={code} onClick={() => display(!code)}>
              <CodeXml />
              Pseudocode
              <ChevronDown />
            </button>
            {code && (
              <div className="vizCode">
                {a.code.map((line, i) => (
                  <div key={i} aria-current={i === f.line ? 'step' : undefined}>
                    <span>{i + 1}</span>
                    <code>{line}</code>
                  </div>
                ))}
              </div>
            )}
            <div className="vizVars">
              <h3>Variables</h3>
              <div>
                {Object.entries(f.vars).map(([k, v]) => (
                  <span key={k}>
                    {k} <b>{v}</b>
                  </span>
                ))}
              </div>
            </div>
            <div className="vizCosts">
              <span>
                Time <b>{a.time}</b>
              </span>
              <span>
                Space <b>{a.space}</b>
              </span>
            </div>
          </aside>
        </div>
      )}
      {!compact && view !== 'sum' && (
        <div className="vizFoot">
          <small>{a.topic} · Reference steps, independent of your code</small>
          {exercise ? (
            <a href={'/coding-gym/' + exercise.slug}>
              Practice in Coding Gym <ArrowRight />
            </a>
          ) : (
            <button
              onClick={() => {
                go(0)
                mode(true)
                play(true)
              }}
            >
              Predict each comparison <ArrowRight />
            </button>
          )}
        </div>
      )}
      {compact && !full && (
        <a className="vizOpen" href={'/visualizer/' + a.slug}>
          Open visualizer <ArrowRight />
        </a>
      )}
    </div>
  )
}
