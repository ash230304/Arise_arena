import { Prediction } from './Prediction'
import { advancedPrompt } from '../lib/predictions'
import { useState, useEffect, useMemo, useId, useRef } from 'react'
import {
  Pause,
  Play,
  StepBack,
  StepForward,
  RotateCcw,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react'
import { advancedTrace, advancedViz, fields, parseAdvanced, instructions } from '../lib/advanced-traces'
import { catalog } from '../lib/catalog'

const format = (args: unknown[]) => args.map((x) => (Array.isArray(x) ? x.join(', ') : String(x)))
export function AdvancedPlayer({ problem, compact = false }: { problem: number; compact?: boolean }) {
  const group = advancedViz.find((g) => g.modes.includes(problem))!
  const [id, select] = useState(problem)
  return (
    <div className="vizRoot deep">
      <div className="deepHead">
        <strong>{compact ? 'Interactive walkthrough' : group.name}</strong>
        {!compact && group.modes.length > 1 && (
          <select aria-label="Algorithm" value={id} onChange={(e) => select(+e.target.value)}>
            {group.modes.map((i) => (
              <option key={i} value={i}>
                {catalog[i].title}
              </option>
            ))}
          </select>
        )}
      </div>
      <Run key={id} id={id} compact={compact} slug={group.slug} />
    </div>
  )
}

function Run({ id, compact, slug }: { id: number; compact: boolean; slug: string }) {
  const p = catalog[id],
    initial = p.cases[0][0]
  const [args, setArgs] = useState(initial),
    [draft, edit] = useState(() => format(initial)),
    [error, warn] = useState(''),
    [open, show] = useState(false)
  const [step, seek] = useState(0),
    [playing, play] = useState(false),
    [speed, rate] = useState(1),
    [source, pick] = useState(-1)
  const [practice, lock] = useState(false)
  const trace = useMemo(() => advancedTrace(id, args), [id, args])
  const { nodes, edges, frames, rows, cols } = trace
  const f = frames[step],
    last = frames.length - 1,
    graph = id >= 40 && id <= 42,
    tree = id >= 34 && id <= 36
  const board = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const viewport = board.current
    const item = viewport?.querySelector('.current')
    if (!viewport || !item) return
    const outer = viewport.getBoundingClientRect(),
      rect = item.getBoundingClientRect()
    if (rect.left < outer.left || rect.right > outer.right)
      viewport.scrollLeft += rect.left - outer.left + (rect.width - outer.width) / 2
  }, [f])
  const marker = useId(),
    width = graph ? 390 : id === 32 ? Math.max(380, 52 * 2 ** (args[0] as number[]).length) : 480
  const height = graph ? 310 : tree ? 264 : Math.max(160, Math.max(0, ...nodes.flatMap((n) => n.y)) + 42)
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      seek(step + 1)
      if (step + 1 === last) play(false)
    }, 2200 / speed)
    return () => clearTimeout(timer)
  }, [step, last, playing, speed])
  function jump(i: number) {
    play(false)
    pick(-1)
    seek(Math.max(0, Math.min(last, i)))
  }
  function toggle() {
    pick(-1)
    if (!last) return
    if (step === last) seek(0)
    play(!playing)
  }
  function apply(next: unknown[]) {
    jump(0)
    setArgs(next)
    edit(format(next))
    warn('')
    show(false)
  }
  function clickNode(i: number) {
    if (graph) {
      if (source < 0) {
        pick(i)
        play(false)
        return
      }
      const a = [...(args[0] as number[])],
        n = nodes.length
      a[source * n + i] = 1 - a[source * n + i]
      if (id === 40) a[i * n + source] = a[source * n + i]
      apply([a])
    } else if (tree) {
      const a = [...(args[0] as number[])]
      while (a.length <= i) a.push(-1)
      if (a[i] === -1) a[i] = i + 1
      else {
        const remove = (k: number) => {
          if (k < a.length) {
            a[k] = -1
            remove(2 * k + 1)
            remove(2 * k + 2)
          }
        }
        remove(i)
      }
      while (a.at(-1) === -1) a.pop()
      apply([a, ...args.slice(1)])
    } else jump(frames.findIndex((frame) => frame.active === i))
  }
  const status = (i: number) =>
    source === i
      ? 'picked'
      : f.active === i
        ? 'current'
        : f.related.includes(i)
          ? 'related'
          : f.done.includes(i)
            ? 'done'
            : ''
  const description = graph
    ? source < 0
      ? 'Choose two vertices to toggle an edge. Choose the same one twice for a loop.'
      : 'From ' + source + ' · Choose a destination.'
    : tree
      ? 'Select + to grow the tree. Select a node to remove its subtree.'
      : id === 32
        ? 'Left skips, right takes. Choose a sum to jump to that decision.'
        : 'Choose a cell to see how it was computed.'
  const slots = tree ? 15 : nodes.length
  return (
    <section
      aria-label={p.title + ' reference visualization'}
      tabIndex={0}
      onKeyDown={(e) => {
        if (practice || e.target !== e.currentTarget) return
        if (e.key === ' ') toggle()
        else if (e.key === 'ArrowRight') jump(step + 1)
        else if (e.key === 'ArrowLeft') jump(step - 1)
        else return
        e.preventDefault()
      }}
    >
      {!compact && <div className="deepGoal">{p.task}</div>}
      <div className="deepInputs">
        <code>{JSON.stringify(args).slice(1, -1)}</code>
        <button
          onClick={() => {
            edit(format(args))
            warn('')
            show(!open)
            pick(-1)
            play(false)
          }}
          disabled={practice}
          aria-expanded={open}
        >
          <SlidersHorizontal />
          {open ? 'Cancel' : 'Edit input'}
        </button>
      </div>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            try {
              apply(parseAdvanced(id, draft))
            } catch (err) {
              warn((err as Error).message)
            }
          }}
        >
          {fields(id).map((label, i) => (
            <label key={i}>
              {label}
              <input
                maxLength={200}
                value={draft[i]}
                onChange={(e) => edit(draft.map((v, j) => (i === j ? e.target.value : v)))}
              />
            </label>
          ))}
          <button type="submit" className="deepPlay">
            Apply
          </button>
          <button type="button" onClick={() => apply(initial)}>
            Restore example
          </button>
          {error && <span role="alert">{error}</span>}
        </form>
      )}
      <div className="deepGrid">
        <div className="deepMain">
          <div className="deepBoard" inert={practice} ref={board}>
            {rows.length ? (
              <table>
                <thead>
                  <tr>
                    <th>{id === 49 ? '↓ / →' : 'i'}</th>
                    {cols.map((v, i) => (
                      <th key={i}>{v}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((v, r) => (
                    <tr key={r}>
                      <th>{v}</th>
                      {cols.map((_, c) => {
                        const i = r * cols.length + c
                        return (
                          <td key={i}>
                            <button
                              aria-label={'Cell ' + r + ', ' + c + ' value ' + (f.cells[i] ?? 'unknown')}
                              className={status(i)}
                              onClick={() => jump(i)}
                            >
                              {f.cells[i] ?? '·'}
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="deepMap" style={{ width, minWidth: width > 480 ? 650 : 282, height }}>
                <svg
                  width="100%"
                  viewBox={'0 0 ' + width + ' ' + height}
                  preserveAspectRatio="none"
                  height={height}
                  aria-hidden="true"
                >
                  <defs>
                    <marker
                      id={marker}
                      viewBox="0 0 10 10"
                      refX="9"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M0 0 L10 5 L0 10Z" fill="var(--sub)" />
                    </marker>
                  </defs>
                  {edges.map(([u, v]) => {
                    const x = (nodes[u].x * width) / 100,
                      y = nodes[u].y,
                      X = (nodes[v].x * width) / 100,
                      Y = nodes[v].y,
                      dx = X - x,
                      dy = Y - y
                    const bend =
                      graph && id !== 40 && edges.some(([a, b]) => a === v && b === u) ? 0.18 : 0
                    const cx = (X + x) / 2 - dy * bend,
                      cy = (Y + y) / 2 + dx * bend
                    const t = graph && u !== v ? 22 / Math.hypot(X - cx, Y - cy) : 0
                    const d =
                      u === v
                        ? 'M' + (x - 13) + ' ' + (y - 15) + ' c-35 -46 61 -46 26 0'
                        : 'M' +
                          x +
                          ' ' +
                          y +
                          ' Q' +
                          cx +
                          ' ' +
                          cy +
                          ' ' +
                          (X - t * (X - cx)) +
                          ' ' +
                          (Y - t * (Y - cy))
                    const lit = graph
                      ? f.edge?.includes(u) &&
                        f.edge.includes(v) &&
                        (u !== v || f.edge[0] === f.edge[1]) &&
                        (id === 40 || f.edge[0] === u)
                      : f.related.includes(u) && f.related.includes(v)
                    return (
                      <path
                        key={u + '-' + v}
                        d={d}
                        fill="none"
                        stroke={lit ? 'var(--accent)' : 'var(--sub)'}
                        opacity={lit ? 1 : 0.55}
                        strokeWidth={lit ? 3 : 1.6}
                        markerEnd={graph && id !== 40 ? 'url(#' + marker + ')' : undefined}
                      />
                    )
                  })}
                </svg>
                {Array.from({ length: slots }, (_, i) => {
                  const node = nodes[i],
                    depth = Math.floor(Math.log2(i + 1))
                  if (!node && i && !nodes[(i - 1) >> 1]) return null
                  const x = node?.x ?? (100 * (i + 1.5 - 2 ** depth)) / 2 ** depth,
                    y = node?.y ?? 30 + depth * 63
                  const label = graph
                    ? 'Vertex ' + i
                    : tree
                      ? (node ? 'Remove subtree' : 'Add node') + ' at slot ' + i
                      : 'Branch ' + i + ' sum ' + node.label
                  return (
                    <button
                      key={i}
                      aria-label={label}
                      className={node ? status(i) : 'ghost'}
                      style={{ left: x + '%', top: y }}
                      onClick={() => clickNode(i)}
                    >
                      {node?.label ?? '+'}
                      {node?.tag && <small>{node.tag}</small>}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
          <div className="deepHint">
            {description} {source >= 0 && <button onClick={() => pick(-1)}>Cancel edge</button>}
          </div>
          <Prediction
            compact={compact}
            id={id}
            prepare={(turn) => advancedPrompt(id, trace, turn)}
            lock={(index) => {
              lock(index !== null)
              if (index !== null) {
                show(false)
                jump(index)
              }
            }}
          />
          <div className="deepTransport" inert={practice}>
            <input
              aria-label="Step"
              type="range"
              min={0}
              max={last}
              value={step}
              onChange={(e) => jump(+e.target.value)}
            />
            <div>
              <button aria-label="Reset" onClick={() => jump(0)}>
                <RotateCcw />
              </button>
              <button aria-label="Previous step" disabled={!step} onClick={() => jump(step - 1)}>
                <StepBack />
              </button>
              <button className="deepPlay" onClick={toggle} disabled={!last}>
                {playing ? <Pause /> : <Play />}
                {playing ? 'Pause' : step === last ? 'Replay' : 'Play'}
              </button>
              <button aria-label="Next step" disabled={step === last} onClick={() => jump(step + 1)}>
                <StepForward />
              </button>
              <select value={speed} aria-label="Playback speed" onChange={(e) => rate(+e.target.value)}>
                {[0.5, 1, 1.5, 2].map((v) => (
                  <option key={v} value={v}>
                    {v}×
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <aside className="deepNotes">
          <small>
            STEP {step + 1} / {frames.length}
          </small>
          <div aria-live="polite">
            <strong>{f.title}</strong>
            <p>{f.note}</p>
          </div>
          {f.state && <code>{f.state}</code>}
          <div className="deepLines">
            {instructions[id].map((line, i) => (
              <code key={i} aria-current={step !== last && i === f.line ? 'step' : undefined}>
                {line}
              </code>
            ))}
          </div>
        </aside>
      </div>
      <details>
        <summary>Why it works · Complexity</summary>
        <p>{p.why}</p>
        <p>{p.trap}</p>
        <b>{p.cost}</b>
        {(id === 46 || id === 47) && (
          <p>
            The optimized solver keeps two previous values. This diagram saves the full row for
            inspection.
          </p>
        )}
      </details>
      <a
        className="vizOpen"
        href={compact ? '/visualizer/' + slug + '?lesson=' + p.slug : '/coding-gym/' + p.slug}
      >
        {compact ? 'Open full visualizer' : 'Practice in Coding Gym'} <ArrowRight />
      </a>
    </section>
  )
}
