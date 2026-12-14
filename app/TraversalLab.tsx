import { useRef, useState } from 'react'
import type { NodePoint } from '../lib/advanced-traces'
import { traversal, type Method } from '../lib/traversal'
import { MapEdges } from './MapEdges'

export function TraversalLab({
  nodes,
  edges,
  id,
  width,
  height,
  method,
}: {
  nodes: NodePoint[]
  edges: number[][]
  id: number
  width: number
  height: number
  method: Method
}) {
  const [start, setStart] = useState(0)
  const [count, setCount] = useState(0)
  const [note, tell] = useState('')
  const [layout, place] = useState(nodes)
  const drag = useRef({ x: 0, y: 0, moved: false })
  const tree = id < 40,
    bfs = method === 'bfs'
  if (!nodes[0])
    return <p className="walkModes">Empty tree. Add a root in Guided replay or edit the input.</p>
  const steps = traversal(edges, start, method, id === 40)
  const past = steps.slice(0, count)
  const next = steps[count],
    last = past.at(-1)
  const visited = past.map((s) => s.node)
  const remaining = nodes.flatMap((_, i) => (visited.includes(i) ? [] : [i]))
  const memory = last ? last.memory : bfs ? [start] : []
  const name = (i: number) => (tree ? nodes[i].label + ' @ ' + i : String(i))
  const path = (list: number[]) => list.map(name).join(' → ') || 'Empty'
  function reset(index = 0) {
    setCount(index)
    tell('')
  }
  function hint() {
    if (!count) return 'Begin at ' + name(start) + '.'
    if (bfs) return 'Take the oldest item at the front of the queue.'
    return (
      (next.parent === last?.node ? 'Descend from ' : 'Backtrack to ') +
      name(next.parent!) +
      ', then take its first unvisited ' +
      (tree ? 'child.' : 'neighbor.')
    )
  }
  function visit(i: number) {
    if (!next) return
    if (visited.includes(i)) return tell('Already visited. Skip repeats, even on a cycle.')
    if (i !== next.node) return tell('Try again. ' + hint())
    setCount(count + 1)
    tell('Visited ' + name(i) + (bfs ? ' at distance ' : ' at depth ') + next.depth + '.')
  }
  return (
    <>
      <div className="walkModes">
        <strong>{bfs ? 'Breadth-first search' : 'Depth-first search'}</strong>
        {!tree && (
          <label>
            Start{' '}
            <select
              aria-label="Start vertex"
              value={start}
              onChange={(e) => {
                setStart(+e.target.value)
                reset()
              }}
            >
              {nodes.map((v, i) => (
                <option key={i} value={i}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <button disabled={!count} onClick={() => reset(count - 1)}>
          Undo
        </button>
        <button onClick={() => reset()}>Restart</button>
        <button onClick={() => place(nodes)}>Reset layout</button>
      </div>
      <div className="deepGrid">
        <div className="deepMain">
          <div className="deepBoard">
            <div className="deepMap walkMap" style={{ width, minWidth: tree ? 340 : 282, height }}>
              <MapEdges
                nodes={layout}
                edges={edges}
                id={id}
                width={width}
                height={height}
                links={past.flatMap((s) => (s.parent === null ? [] : [[s.parent, s.node]]))}
              />
              {layout.map((v, i) => {
                const rank = visited.indexOf(i)
                return (
                  <button
                    key={i}
                    style={{ left: v.x + '%', top: v.y }}
                    aria-label={'Visit ' + name(i)}
                    aria-pressed={rank >= 0}
                    className={i === last?.node ? 'current' : rank >= 0 ? 'done' : ''}
                    onClick={(e) => {
                      if (!drag.current.moved || e.detail === 0) visit(i)
                    }}
                    onPointerDown={(e) => {
                      if (!e.isPrimary || e.button !== 0) return
                      drag.current = { x: e.clientX, y: e.clientY, moved: false }
                      e.currentTarget.setPointerCapture(e.pointerId)
                    }}
                    onPointerMove={(e) => {
                      if (!e.isPrimary || !e.currentTarget.hasPointerCapture(e.pointerId)) return
                      if (
                        Math.hypot(e.clientX - drag.current.x, e.clientY - drag.current.y) < 6 &&
                        !drag.current.moved
                      )
                        return
                      drag.current.moved = true
                      const box = e.currentTarget.parentElement!.getBoundingClientRect()
                      const x = Math.max(24, Math.min(box.width - 24, e.clientX - box.left))
                      const y = Math.max(tree ? 25 : 52, Math.min(height - 25, e.clientY - box.top))
                      if (
                        layout.some(
                          (p, j) => i !== j && Math.hypot((p.x * box.width) / 100 - x, p.y - y) < 42,
                        )
                      )
                        return
                      place(layout.map((p, j) => (i === j ? { ...p, x: (x * 100) / box.width, y } : p)))
                    }}
                  >
                    {v.label}
                    {tree && <small>#{i}</small>}
                    {rank >= 0 && <b>{rank + 1}</b>}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="deepHint">
            Drag to rearrange. Select to visit.{' '}
            {tree
              ? 'Labels show value @ slot. Visit left before right.'
              : 'Follow ' + (id === 40 ? 'edges' : 'outgoing arrows') + ' in ascending vertex order.'}
          </div>
        </div>
        <aside className="walkPanel">
          <div className="eyebrow">{count} visited</div>
          <h3 aria-live="polite">
            {next ? (count ? 'Choose the next node' : 'Start at ' + name(start)) : 'Traversal complete'}
          </h3>
          <p role="status">{note}</p>
          {next ? (
            <>
              <strong>{bfs ? 'Queue · front first' : 'Call stack · top last'}</strong>
              <code>{path(memory)}</code>
              <button onClick={() => tell(hint())}>Hint</button>
            </>
          ) : remaining.length > 0 ? (
            <p>
              Unreachable from {start} · {path(remaining)}
            </p>
          ) : (
            <p>Every node reached.</p>
          )}
          {next ? (
            <>
              <strong>Visit order</strong>
              <code>{path(visited)}</code>
            </>
          ) : (
            <div className="walkCompare">
              {(['bfs', 'dfs'] as const).map((kind) => (
                <div key={kind}>
                  <strong>{kind.toUpperCase()} order</strong>
                  <code>
                    {path(
                      kind === method
                        ? visited
                        : traversal(edges, start, kind, id === 40).map((s) => s.node),
                    )}
                  </code>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
      <details>
        <summary>How does {method.toUpperCase()} work?</summary>
        <p>
          {bfs
            ? 'Mark each node when it enters the queue. Process the oldest first, adding unseen neighbors at the back. Each level adds one edge, so the first distance to each node is shortest in an unweighted graph.'
            : 'Mark a node on entry. Follow one unvisited neighbor at a time. When none remain, return to the previous call. The stack shows the path on entry to the most recent node.'}
        </p>
        <p>
          {tree
            ? 'Both traversals take O(n) time on a tree. The BFS queue uses O(width) space. The DFS stack uses O(height) space.'
            : 'With adjacency lists, each vertex and edge is processed at most a constant number of times. This takes O(V + E) time and O(V) extra space. Scanning a whole adjacency matrix takes O(V²) time.'}
        </p>
      </details>
    </>
  )
}
