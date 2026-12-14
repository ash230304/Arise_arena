import { CallDiagram, Dependencies, Reconstruction } from './Diagrams'
import { Layers, Memory, Rescue } from './Challenges'
import { generate } from '../../lib/dp/generate'
import { useEffect, useState, useMemo, useRef } from 'react'
import { Play, Pause, StepBack, StepForward, RotateCcw, Maximize2, Share2 } from 'lucide-react'
import { type Args } from '../../lib/dp/course'
import { run, parse, fmt, limits, type Trace } from '../../lib/dp/engine'
import { calls, gridCalls } from '../../lib/dp/recursion'
import { record } from '../../lib/dp/progress'
import type { Props } from './Course'
import { Activity } from './Activity'
type LabProps = Props & { embedded?: boolean; initial?: string | null; method?: string | null }
const json = JSON.stringify
export function Lab(props: LabProps) {
  const { p, initial, method, go } = props
  const [args, apply] = useState<Args>(() => {
    try {
      return parse(p, initial || '')
    } catch {
      return p.examples[0]
    }
  })
  const [raw, edit] = useState(initial?.slice(0, 600) ?? json(args))
  const [notice, tell] = useState(
    initial && json(args) !== initial ? 'Check input. Showing a validated example.' : '',
  )
  const recursive = ['fib', 'stairs', 'factorial'].includes(p.id)
  const methods = recursive
    ? ['Recursion', 'Memoization', 'Table', ...(p.id === 'factorial' ? [] : ['Rolling'])]
    : [
        'Table',
        'Dependencies',
        ...(['paths', 'path-cost'].includes(p.id)
          ? ['Rolling', 'Diagonal', 'Recursion', 'Memoization']
          : []),
      ]
  const [mode, change] = useState(method && methods.includes(method) ? method : methods[0])
  const [link, share] = useState('')
  const [editGrid, changeGrid] = useState(false)
  const [generation, reset] = useState(0)
  const el = useRef<HTMLDivElement>(null)
  function update(a: Args) {
    reset((n) => n + 1)
    apply(a)
    edit(json(a))
    tell('')
    share('')
  }
  return (
    <div ref={el} className="dpBox dpLab">
      <div className="dpRow">
        <h2>Reference lab</h2>
        {methods.map((v) => (
          <button
            key={v}
            aria-pressed={mode === v}
            onClick={() => {
              change(v)
              share('')
            }}
          >
            {v}
          </button>
        ))}
        <button
          aria-label="Toggle full screen"
          onClick={async () => {
            try {
              if (document.fullscreenElement) await document.exitFullscreen()
              else await el.current?.requestFullscreen()
            } catch {
              tell('Full screen is unavailable in this browser.')
            }
          }}
        >
          <Maximize2 />
        </button>
      </div>
      <p>
        {mode === 'Diagonal'
          ? p.task.replace('Move right or down', 'Move right, down or diagonally down-right')
          : p.task}
      </p>
      {mode === 'Diagonal' && (
        <p>
          Playground variant · include the upper-left cell. The coding exercise uses only right and down.
        </p>
      )}
      <code>{p.sig}</code>
      <form
        className="dpRow"
        onSubmit={(e) => {
          e.preventDefault()
          try {
            update(parse(p, raw))
          } catch (err) {
            tell((err as Error).message)
          }
        }}
      >
        <label>
          Arguments · JSON{' '}
          <input
            aria-label="Arguments"
            value={raw}
            maxLength={600}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <button className="dpHot">Apply</button>
        <button type="button" onClick={() => update(p.examples[0])}>
          Reset input
        </button>
        <button
          type="button"
          onClick={() => {
            update(generate(p))
          }}
        >
          Random input
        </button>
        <button
          type="button"
          onClick={() => {
            const u = new URL('/learn/dynamic-programming/playground', location.origin)
            u.search = new URLSearchParams({ problem: p.id, input: json(args), method: mode }).toString()
            share(u.href)
          }}
        >
          <Share2 /> Share
        </button>
      </form>
      <p>{limits(p)}</p>
      {notice && <p role="alert">{notice}</p>}
      {link && (
        <input aria-label="Share link" readOnly value={link} onFocus={(e) => e.target.select()} />
      )}
      <Runner
        key={p.id + mode + generation + json(args)}
        {...props}
        editGrid={editGrid}
        changeGrid={changeGrid}
        args={args}
        mode={mode}
        update={update}
      />
      <div className="dpRow">
        {!props.embedded && (
          <button className="dpHot" onClick={() => go('Code')}>
            Implement in editor
          </button>
        )}
        <span>Reference execution · independent of your draft</span>
      </div>
    </div>
  )
}
type RunProps = Props & {
  editGrid: boolean
  changeGrid: (v: boolean) => void
  args: Args
  mode: string
  update: (a: Args) => void
}
function Runner(props: RunProps) {
  const { p, mode, args, s, save } = props
  const trace = useMemo(() => run(p, args, mode === 'Diagonal'), [p, args, mode])
  const formula =
    mode === 'Diagonal'
      ? p.id === 'paths'
        ? 'top + left + upper left'
        : 'cost + min(top, left, upper left)'
      : p.formula
  const rec = mode === 'Recursion' || mode === 'Memoization'
  const grid = ['paths', 'path-cost'].includes(p.id)
  const tree = useMemo(() => {
    if (!rec) return null
    if (grid) return gridCalls(p.id, args[0] as number[], Number(args[1]), mode === 'Memoization')
    return calls(p.id, Number(args[0]), mode === 'Memoization')
  }, [p, args, mode, rec, grid])
  const [pos, jump] = useState(0),
    [play, toggle] = useState(false),
    [speed, rate] = useState(1)
  const [feedback, tell] = useState('')
  const end = tree ? tree.events.length - 1 : trace.cells.length
  const step = tree?.events[pos]
  const cell = trace.cells[Math.min(pos, end - 1)]
  function seek(i: number) {
    toggle(false)
    tell('')
    jump(i)
  }
  useEffect(() => {
    if (!play) return
    const timer = setTimeout(() => {
      jump(pos + 1)
      if (pos + 1 === end) toggle(false)
    }, 1100 / speed)
    return () => clearTimeout(timer)
  }, [play, pos, speed, end])
  const nextCall = tree?.events.slice(pos + 1).find((e) => e.action === 'Enter')
  const answer = tree && nextCall ? tree.nodes[nextCall.node].arg : cell?.value
  const predict = pos < end && (!tree || nextCall)
  const ops = tree ? tree.operations : trace.cells.reduce((sum, c) => sum + c.deps.length, 0)
  const compare = ['fib', 'stairs', 'factorial'].includes(p.id)
  return (
    <>
      <Activity
        {...props}
        trace={trace}
        pos={tree && step && grid ? (pos === end ? trace.cells.length : tree.nodes[step.node].arg) : pos}
        seek={seek}
      />
      {tree && grid && (
        <p>
          Start at the destination. Visit the square above first, then the one to the left. Coordinates
          start at 0. A wall ends a branch.{' '}
          {p.id === 'path-cost'
            ? 'An unreachable cost stays ∞ and returns −1 at the end.'
            : 'An unreachable square contributes zero paths.'}
        </p>
      )}
      <div className="dpRow dpTransport">
        <button aria-label="Restart" onClick={() => seek(0)}>
          <RotateCcw />
        </button>
        <button aria-label="Previous step" disabled={!pos} onClick={() => seek(pos - 1)}>
          <StepBack />
        </button>
        <button
          className="dpHot"
          onClick={() => {
            if (pos === end) seek(0)
            tell('')
            toggle(!play)
          }}
        >
          {play ? <Pause /> : <Play />}
          {play ? 'Pause' : pos === end ? 'Replay' : 'Play'}
        </button>
        <button aria-label="Next step" disabled={pos === end} onClick={() => seek(pos + 1)}>
          <StepForward />
        </button>
        <input
          aria-label="Timeline"
          type="range"
          min={0}
          max={end}
          value={pos}
          onChange={(e) => seek(+e.target.value)}
        />
        <span>
          {pos} / {end}
        </span>
        <select aria-label="Speed" value={speed} onChange={(e) => rate(+e.target.value)}>
          {[0.25, 0.5, 1, 1.5, 2, 4].map((v) => (
            <option key={v} value={v}>
              {v}×
            </option>
          ))}
        </select>
      </div>
      <div className="dpLegend">
        <span>· Waiting</span>
        <span>◎ Current</span>
        <span>↗ Dependency</span>
        <span>◆ Cached</span>
        <span>✓ Complete</span>
        <span>× Invalid</span>
        <span>★ Answer</span>
      </div>
      {tree && step ? (
        <div className="dpSplit">
          <CallDiagram tree={tree} pos={pos} seek={seek} />
          <div>
            <small>
              {step.action} · F({tree.label(tree.nodes[step.node].arg)})
            </small>
            <h3>Stack · {step.stack.map(tree.label).join(' → ')}</h3>
            <p>
              {step.action === 'Return' || step.action === 'Cache hit'
                ? 'Value ' + fmt(tree.nodes[step.node].result)
                : step.action === 'Store'
                  ? 'Save this result for the next identical request.'
                  : p.formula}
            </p>
            {mode === 'Memoization' && (
              <code>
                Cache{' '}
                {step.cache
                  .flatMap((v, i) => (v === undefined ? [] : [tree.label(i) + ' → ' + fmt(v)]))
                  .join(' · ') || 'empty'}
              </code>
            )}
            <pre>
              {[
                grid ? 'enter F(row,col) · i = row × cols + col' : 'enter F(i)',
                mode === 'Memoization' ? 'if stored, return cache[i]' : '',
                p.base,
                p.formula,
                mode === 'Memoization' ? 'cache[i] = result' : '',
                'return result',
              ].map(
                (line, i) =>
                  line && (
                    <span key={i} data-on={step.line === i}>
                      {line + '\n'}
                    </span>
                  ),
              )}
            </pre>
          </div>
        </div>
      ) : (
        <Table {...props} play={play} trace={trace} pos={pos} seek={seek} />
      )}
      <div className="dpRow">
        <small>
          {tree
            ? tree.nodes.length + ' calls · ' + tree.hits + ' hits · ' + ops + ' combinations'
            : trace.cells.length + ' writes · ' + ops + ' dependency links'}
        </small>
        {pos === end && (
          <strong className="dpSuccess">
            Answer {trace.answer} {trace.extra}
          </strong>
        )}
      </div>
      {predict && !play && (
        <form
          key={pos}
          className="dpRow"
          onSubmit={(e) => {
            e.preventDefault()
            const value = String(new FormData(e.currentTarget).get('prediction')).trim()
            if (
              value &&
              (tree && grid
                ? value.replaceAll(' ', '') === tree.label(answer)
                : (Number.isFinite(answer) && Number(value) === answer) ||
                  (!Number.isFinite(answer) && ['∞', 'inf'].includes(value)))
            ) {
              save(record(s, p, 'prediction'))
              seek(tree ? tree.events.indexOf(nextCall!) : pos + 1)
              tell('Correct · ' + (tree ? tree.label(answer) : fmt(answer)))
            } else
              tell(
                'Try again. ' +
                  (tree
                    ? grid
                      ? 'Look above first, then left. Skip off-grid requests.'
                      : 'Follow the left branch first.'
                    : formula),
              )
          }}
        >
          <label>
            {tree
              ? grid
                ? 'Next call · row,column'
                : 'Next call argument'
              : cell.label + ' · predict value (∞ for impossible)'}
            <input name="prediction" required autoComplete="off" />
          </label>
          <button>Check prediction</button>
        </form>
      )}
      <p role="status">{feedback}</p>
      {p.id === 'cherry' && <Layers trace={trace} pos={pos} seek={seek} />}
      {tree ? (
        <Rescue {...props} tree={tree} />
      ) : (
        <Memory key={'memory-' + pos} {...props} trace={trace} pos={pos} />
      )}
      {grid && tree && (
        <div className="dpRow">
          {mode === 'Memoization' && (
            <button
              disabled={!tree.events.some((v, i) => i > pos && v.action === 'Cache hit')}
              onClick={() => seek(tree.events.findIndex((v, i) => i > pos && v.action === 'Cache hit'))}
            >
              Next cache hit
            </button>
          )}
          <span>
            {tree.unique} unique cells · {tree.nodes.length - tree.unique} repeated requests ·{' '}
            {tree.depth} peak frames
          </span>
        </div>
      )}
      {compare && <Comparison n={Number(args[0])} id={p.id} />}
    </>
  )
}
function Table({
  play,
  p,
  args,
  mode,
  trace,
  pos,
  seek,
}: RunProps & { play: boolean; trace: Trace; pos: number; seek: (i: number) => void }) {
  const formula =
    mode === 'Diagonal'
      ? p.id === 'paths'
        ? 'top + left + upper left'
        : 'cost + min(top, left, upper left)'
      : p.formula
  const { cells, root, path } = trace
  const end = pos === cells.length,
    i = end ? root : pos,
    f = cells[i]
  const rows = Math.max(...cells.map((v) => v.r)) + 1,
    cols = Math.max(...cells.map((v) => v.c)) + 1
  const strings = ['lcs', 'edit', 'pal'].includes(p.id)
  const letter = (axis: number, j: number) =>
    axis === 1 && p.id === 'cooldown'
      ? ['Ready', 'Hold', 'Sold'][j]
      : axis === 1 && p.id === 'stock'
        ? ['Cash', 'Hold'][j]
        : strings
          ? String(args[p.id === 'pal' ? 0 : axis])[j - (p.id === 'pal' ? 0 : 1)] || '∅'
          : j
  const rolling = mode === 'Rolling'
  const [inspect, look] = useState<number | null>(null)
  const visible = cells.map((v, k) => ({ ...v, k })).filter((v) => v.z === f.z)
  const picked = inspect === null || !f.deps.includes(inspect) ? null : cells[inspect]
  return (
    <div className="dpSplit">
      <div>
        {p.id === 'cherry' && (
          <div className="dpRow">
            Row {f.z}{' '}
            {Array.from(new Set(cells.map((c) => c.z))).map((z) => (
              <button
                key={z}
                aria-pressed={z === f.z}
                onClick={() => seek(cells.findIndex((c) => c.z === z))}
              >
                {z}
              </button>
            ))}
          </div>
        )}
        <div className="dpScroll">
          {rolling ? (
            <div className="dpRow">
              {Array.from(
                { length: rows === 1 && ['fib', 'stairs'].includes(p.id) ? 2 : cols },
                (_, j) => {
                  const last = cells
                    .slice(0, pos)
                    .filter((v) =>
                      rows === 1 && ['fib', 'stairs'].includes(p.id) ? v.c % 2 === j : v.c === j,
                    )
                    .at(-1)
                  return <code key={j}>{last ? last.label + ' = ' + fmt(last.value) : '·'}</code>
                },
              )}
            </div>
          ) : (
            <div
              className="dpTable"
              style={{ gridTemplateColumns: '32px repeat(' + cols + ',minmax(45px,1fr))' }}
            >
              {Array.from({ length: cols }, (_, j) => (
                <span style={{ gridColumn: j + 2, gridRow: 1 }} key={'c' + j}>
                  {letter(1, j)}
                </span>
              ))}
              {Array.from({ length: rows }, (_, j) => (
                <span style={{ gridColumn: 1, gridRow: j + 2 }} key={'r' + j}>
                  {letter(0, j)}
                </span>
              ))}
              {visible.map((v) => {
                const done = v.k < pos,
                  active = i === v.k,
                  dep = f.deps.includes(v.k)
                const color =
                  end && v.k === root
                    ? 'answer'
                    : end && path.has(v.k)
                      ? 'dep'
                      : active
                        ? 'active'
                        : dep
                          ? 'dep'
                          : done && !Number.isFinite(v.value)
                            ? 'invalid'
                            : done
                              ? 'done'
                              : ''
                return (
                  <button
                    key={v.k}
                    data-color={color}
                    aria-label={v.label + ' ' + (done ? fmt(v.value) : 'waiting')}
                    style={{
                      gridColumn: v.c + 2,
                      gridRow: v.r + 2,
                      ...(p.id === 'heads' && done
                        ? {
                            background: 'rgba(34,211,238,' + (0.08 + (0.5 * v.value) / 100 ** v.r) + ')',
                          }
                        : {}),
                    }}
                    onClick={() => {
                      look(null)
                      seek(v.k)
                    }}
                  >
                    {color === 'answer' ? '★' : active ? '◎' : dep ? '↗' : done ? '✓' : ''}
                    {done ? fmt(v.value) : '·'}
                  </button>
                )
              })}
            </div>
          )}
        </div>
        <p>
          {rolling
            ? 'Only the latest write in each slot survives. Advance to overwrite an older value.'
            : end
              ? '★ Result state · gold marks selected dependencies.'
              : 'Select any cell to rewind or jump to its calculation.'}
        </p>
        {p.id === 'cooldown' && <p>Rows count days processed. Blank cells are unreachable.</p>}
        {p.id === 'stock-k' && <p>Rows count days processed. Columns give the maximum allowed sales.</p>}
        {p.module === 5 && p.id !== 'bag' && cells.length > 1 && (
          <p>Rows count items processed. Columns give the sum to make.</p>
        )}
        {mode === 'Dependencies' && <Dependencies trace={trace} index={i} seek={seek} />}
        {end &&
          trace.path.size > 1 &&
          (trace.answer !== -1 || !['coins', 'path-cost'].includes(p.id)) &&
          [
            'lcs',
            'edit',
            'lis',
            'houses',
            'frog',
            'cherry',
            'bag',
            'unbounded',
            'jobs',
            'stock',
            'subset',
            'count-subsets',
            'partition',
            'target-sum',
            'stock-k',
            'cooldown',
            'path-cost',
            'burst',
            'matrix',
            'game',
            'mask',
            'tree',
            'dag',
            'coins',
            'jump',
            'pal',
          ].includes(p.id) && <Reconstruction p={p} trace={trace} />}
      </div>
      <aside>
        <small>
          {end ? 'ANSWER' : 'EVALUATING'} / {f.label}
        </small>
        <h3>{p.state}</h3>
        <p>{f.deps.length ? formula : p.base}</p>
        <div className="dpRow">
          {f.deps.map((j) => (
            <button data-color="dep" key={j} onClick={() => look(j)}>
              {cells[j].label} = {fmt(cells[j].value)}
            </button>
          ))}
        </div>
        {picked && (
          <p>
            {picked.label} · {picked.expr}
          </p>
        )}
        <details key={pos} open={end || play}>
          <summary>Show calculation</summary>
          <code>
            {f.expr} → {fmt(f.value)}
          </code>
        </details>
        <p>{p.order}</p>
        <pre aria-label="Reference pseudocode">
          {[
            p.order,
            '  if boundary → ' + p.base,
            '  else read dependencies',
            '  compute ' + formula,
            '  write ' + f.label,
            'return answer',
          ].map((v, k) => (
            <span key={k} data-on={end ? k === 5 : f.deps.length ? k === 3 : k === 1}>
              {v + '\n'}
            </span>
          ))}
        </pre>
      </aside>
    </div>
  )
}
function Comparison({ id, n }: { id: string; n: number }) {
  const data = useMemo(() => [calls(id, n, false), calls(id, n, true)], [id, n])
  return (
    <details open>
      <summary>Compare approaches · full run</summary>
      <div className="dpScroll">
        <table>
          <thead>
            <tr>
              {['Method', 'Calls', 'Unique', 'Hits', 'Ops', 'Depth', 'DP slots', 'Time', 'Space'].map(
                (v) => (
                  <th key={v}>{v}</th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => (
              <tr key={i}>
                <td>{i ? 'Memoized' : 'Recursive'}</td>
                <td>{d.nodes.length}</td>
                <td>{d.unique}</td>
                <td>{d.hits}</td>
                <td>{d.operations}</td>
                <td>{d.depth}</td>
                <td>{i ? n + 1 : 0}</td>
                <td>{i || id === 'factorial' ? 'O(n)' : 'O(φⁿ)'}</td>
                <td>O(n)</td>
              </tr>
            ))}
            {['Table', 'Rolling'].slice(0, id === 'factorial' ? 1 : 2).map((m, i) => (
              <tr key={m}>
                <td>{m}</td>
                <td>0</td>
                <td>{n + 1}</td>
                <td>0</td>
                <td>{Math.max(0, n - (id === 'factorial' ? 0 : 1))}</td>
                <td>0</td>
                <td>{i ? 2 : n + 1}</td>
                <td>O(n)</td>
                <td>{i ? 'O(1)' : 'O(n)'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
