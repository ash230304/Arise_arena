import { useEffect, useMemo, useRef, useState } from 'react'
import type { calls } from '../../lib/dp/recursion'
import { fmt, type Trace } from '../../lib/dp/engine'
import type { Topic } from '../../lib/dp/course'
type Navigation = { pos: number; seek: (i: number) => void }
export function CallDiagram({ tree, pos, seek }: { tree: ReturnType<typeof calls> } & Navigation) {
  const [hidden, fold] = useState<number[]>([])
  const focus = useRef<HTMLButtonElement>(null)
  const current = tree.events[pos].node
  // Bound the active subtree for long examples, retaining a way back to every ancestor.
  const root = useMemo(() => {
    let i = current
    while (tree.nodes[i].parent >= 0) {
      const parent = tree.nodes[i].parent
      if (
        tree.nodes[current].depth - tree.nodes[parent].depth > 7 ||
        tree.nodes[parent].exit - tree.nodes[parent].enter > 240
      )
        break
      i = parent
    }
    return i
  }, [tree, current])
  const layout = useMemo(() => {
    const children = tree.nodes.map(() => [] as number[])
    tree.nodes.forEach((node, i) => {
      if (node.parent >= 0) children[node.parent].push(i)
    })
    let leaves = 0
    const points: { i: number; x: number; y: number }[] = []
    function place(i: number): number {
      const node = tree.nodes[i]
      const kids = hidden.includes(i) || node.depth - tree.nodes[root].depth >= 7 ? [] : children[i]
      const xs = kids.map(place)
      const x = xs.length ? (xs[0] + xs.at(-1)!) / 2 : 76 + 152 * leaves++
      points.push({ i, x, y: 28 + (node.depth - tree.nodes[root].depth) * 76 })
      return x
    }
    place(root)
    return {
      points: points.sort((a, b) => a.i - b.i),
      width: leaves * 152,
      height: Math.max(...points.map((b) => b.y)) + 34,
    }
  }, [tree, hidden, root])
  useEffect(() => {
    const b = focus.current
    if (!b) return
    const area = b.parentElement!.parentElement!
    if (b.offsetLeft < area.scrollLeft + 46 || b.offsetLeft > area.scrollLeft + area.clientWidth - 46)
      area.scrollLeft = b.offsetLeft - area.clientWidth / 2
    if (b.offsetTop < area.scrollTop + 24 || b.offsetTop > area.scrollTop + area.clientHeight - 24)
      area.scrollTop = b.offsetTop - area.clientHeight / 2
  }, [current, layout])
  const visible = layout.points.filter((v) => tree.nodes[v.i].enter <= pos)
  return (
    <div>
      <div className="dpBranch" aria-label="Call tree">
        <div style={{ width: layout.width, height: layout.height }}>
          <svg width={layout.width} height={layout.height} aria-hidden="true">
            {visible.map((v) => {
              const from = visible.find((o) => tree.nodes[v.i].parent === o.i)
              if (!from) return null
              return (
                <path
                  key={v.i}
                  d={`M${from.x} ${from.y} V${from.y + 36} H${v.x} V${v.y}`}
                  stroke={v.i === current ? 'var(--active)' : 'var(--muted)'}
                  strokeWidth="1.5"
                  fill="none"
                />
              )
            })}
          </svg>
          {visible.map(({ i, x, y }) => {
            const v = tree.nodes[i]
            const repeat = tree.nodes.slice(0, i).some((o) => o.arg === v.arg)
            return (
              <button
                key={i}
                ref={i === current ? focus : null}
                style={{ top: y, left: x }}
                data-color={i === current ? 'active' : v.hit ? 'memo' : v.exit <= pos ? 'done' : ''}
                onClick={() => seek(v.enter)}
              >
                {v.hit ? '◆' : repeat ? '↻' : ''} F({tree.label(v.arg)})
                {v.exit <= pos ? ' = ' + fmt(v.result) : ''}
                {hidden.includes(i) ? ' …' : ''}
              </button>
            )
          })}
        </div>
      </div>
      <div className="dpRow">
        <button
          onClick={() => {
            fold([...hidden, current])
            seek(tree.nodes[current].exit)
          }}
        >
          Collapse branch
        </button>
        <button onClick={() => fold([])}>Expand all</button>
        <button onClick={() => seek(tree.nodes[current].exit)}>Jump to return</button>
      </div>
      <p>
        ↻ Repeated argument · Select any call to replay it.{' '}
        {root !== 0 ? 'Showing a bounded branch. Use the timeline to inspect earlier calls.' : ''}
      </p>
    </div>
  )
}
export function Dependencies({
  trace,
  index,
  seek,
}: {
  trace: Trace
  index: number
  seek: (i: number) => void
}) {
  const state = trace.cells[index]
  if (!state.deps.length) return <p>No reads needed. This state can be written directly.</p>
  const h = state.deps.length * 54
  return (
    <div className="dpScroll">
      <div className="dpLinks" style={{ height: h }}>
        <svg
          viewBox={'0 0 100 ' + h}
          preserveAspectRatio="none"
          width="100%"
          height={h}
          aria-hidden="true"
        >
          {state.deps.map((k, i) => (
            <path
              key={k}
              d={`M 36 ${i * 54 + 27} C 50 ${i * 54 + 27} 50 ${h / 2} 64 ${h / 2}`}
              fill="none"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              stroke={state.chosen.includes(k) ? 'var(--gold)' : 'var(--muted)'}
            />
          ))}
        </svg>
        {state.deps.map((k, i) => (
          <button
            key={k}
            data-color={state.chosen.includes(k) ? 'dep' : ''}
            style={{ top: i * 54 + 4 }}
            onClick={() => seek(k)}
          >
            {trace.cells[k].label} · {fmt(trace.cells[k].value)} →
          </button>
        ))}
        <code>{state.label}</code>
      </div>
    </div>
  )
}
export function Reconstruction({ p, trace }: { p: Topic; trace: Trace }) {
  const [step, set] = useState(0)
  const path = [...trace.path]
  const f = trace.cells[path[step]]
  return (
    <details>
      <summary>Reconstruct · {path.length} states</summary>
      <p>
        Follow the selected dependencies from the answer. With a tie the trace keeps the first winning
        choice.
      </p>
      <div className="dpRow">
        {path.slice(0, step + 1).map((k, i) => (
          <button key={k} aria-pressed={step === i} onClick={() => set(i)}>
            {trace.cells[k].label}
          </button>
        ))}
      </div>
      <code>
        {f.label} = {fmt(f.value)} · {f.expr}
      </code>
      <p>
        {p.id === 'lcs' && f.expr.startsWith('Match') ? 'Keep this character and move diagonally. ' : ''}
        {f.chosen.length
          ? 'Next dependencies · ' + f.chosen.map((i) => trace.cells[i].label).join(' and ')
          : 'End of this branch.'}
      </p>
      <div className="dpRow">
        <button disabled={!step} onClick={() => set(step - 1)}>
          Previous state
        </button>
        <button disabled={step + 1 === path.length} onClick={() => set(step + 1)}>
          Follow choice
        </button>
      </div>
    </details>
  )
}

// Vertex order is also the topological order for the forward-only DAG exercise.
export function Network({
  trace,
  edges,
  values,
  size,
  pos,
  seek,
}: { trace: Trace; edges: number[][]; values?: number[]; size: number } & Navigation) {
  const [source, pick] = useState<number | null>(null)
  const points = Array.from({ length: size }, (_, i) => {
    const depth = Math.floor(Math.log2(i + 1))
    const angle = (2 * Math.PI * i) / size
    return values
      ? { x: (560 * (i + 1.5 - 2 ** depth)) / 2 ** depth, y: 36 + depth * 85 }
      : { x: 280 - 210 * Math.cos(angle), y: 170 - 130 * Math.sin(angle) }
  })
  const active = trace.cells[pos] ?? trace.cells[trace.root]
  return (
    <div className="dpScroll">
      <div className="dpNetwork">
        <svg width={560} height={340} aria-hidden="true">
          {edges.map(([u, v], i) => {
            const a = points[u],
              b = points[v]
            const hot = values ? active.r === u : active.c === u
            const dx = b.x - a.x,
              dy = b.y - a.y
            const length = Math.hypot(dx, dy)
            return (
              <g
                key={i}
                transform={`translate(${a.x},${a.y}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`}
              >
                <path
                  stroke={hot ? 'var(--gold)' : 'var(--muted)'}
                  strokeWidth={hot ? 3 : 1.5}
                  fill="none"
                  d={`M0 0 H${length - 30} m-8 -5 l8 5 l-8 5`}
                />
              </g>
            )
          })}
        </svg>
        {points.map(({ x, y }, i) => {
          const states = trace.cells
            .map((v, k) => ({ ...v, k }))
            .filter((v) => (values ? v.r === i : v.c === i))
            .sort((l, r) => l.c - r.c)
          return (
            <button
              key={i}
              style={{ left: x, top: y }}
              data-color={
                states.some((v) => v.k === pos) ? 'active' : states.every((v) => v.k < pos) ? 'done' : ''
              }
              onClick={() => {
                pick(i)
                seek(states[0].k)
              }}
            >
              <span>
                {i}
                {values ? ' · ' + values[i] : ''}
              </span>
              <strong>{states.map((v) => (v.k < pos ? fmt(v.value) : '·')).join(' / ')}</strong>
            </button>
          )
        })}
      </div>
      <p>
        {values
          ? 'Index · reward above, free / blocked totals below.'
          : 'Vertex above, longest remaining route below.'}{' '}
        {source !== null && 'Selected ' + source + '.'}
      </p>
    </div>
  )
}
