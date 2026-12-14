import { useState } from 'react'
import { record } from '../../lib/dp/progress'
import { fmt, type Trace } from '../../lib/dp/engine'
import type { Props } from './Course'
import type { calls } from '../../lib/dp/recursion'

export function Equation({ p, s, save }: Props) {
  const [order, set] = useState<number[]>([]),
    [notice, tell] = useState('')
  const pieces = p.formula.split(' ')
  const size = Math.max(1, Math.ceil(pieces.length / 6))
  const blocks = Array.from({ length: Math.ceil(pieces.length / size) }, (_, i) =>
    pieces.slice(i * size, i * size + size).join(' '),
  )
  if (blocks.length < 2) return null
  function place(i: number) {
    if (!Number.isInteger(i) || i < 0 || i >= blocks.length || order.includes(i)) return
    set([...order, i])
    tell('')
  }
  return (
    <section className="dpBox">
      <small>RECURRENCE BUILDER</small>
      <h2>{p.state}</h2>
      <p>
        Rebuild the reference transition. Drag blocks into the expression or choose them in order.
        Equivalent formulas may have a different order.
      </p>
      <div className="dpRow">
        {blocks
          .map((_, i) => (i + Math.ceil(blocks.length / 2)) % blocks.length)
          .reverse()
          .map((i) => (
            <button
              key={i}
              disabled={order.includes(i)}
              draggable
              onDragStart={(e) => e.dataTransfer.setData('text/plain', String(i))}
              onClick={() => place(i)}
            >
              {blocks[i]}
            </button>
          ))}
      </div>
      <code
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const raw = e.dataTransfer.getData('text/plain')
          if (/^\d+$/.test(raw)) place(+raw)
        }}
      >
        {order.map((i) => blocks[i]).join(' ')} {order.length < blocks.length ? '___' : ''}
      </code>
      <div className="dpRow">
        <button
          disabled={!order.length}
          onClick={() => {
            set(order.slice(0, -1))
            tell('')
          }}
        >
          Undo block
        </button>
        <button
          disabled={order.length !== blocks.length}
          onClick={() => {
            const wrong = order.findIndex((i, j) => blocks[i] !== blocks[j])
            if (wrong >= 0) {
              set(order.slice(0, wrong))
              tell('Kept the matching prefix. ' + p.idea)
              return
            }
            save(record(s, p, 'recurrence'))
            tell('Correct. ' + p.idea)
          }}
        >
          Check recurrence
        </button>
      </div>
      <p role="status">{notice}</p>
    </section>
  )
}
export function Rescue({ tree, s, p, save }: Props & { tree: ReturnType<typeof calls> }) {
  const [msg, tell] = useState('')
  const duplicates = new Set(
    tree.nodes
      .filter((n, i) => tree.nodes.slice(0, i).some((other) => other.arg === n.arg))
      .map((v) => v.arg),
  )
  return (
    <details>
      <summary>Recursion rescue · choose a repeated argument</summary>
      <p>Which call could reuse an earlier result? In memo mode, include cache hits.</p>
      <div className="dpRow">
        {[...new Set(tree.nodes.map((n) => n.arg)), -1].map((i) => (
          <button
            key={i}
            onClick={() => {
              if (i === -1 ? !duplicates.size : duplicates.has(i)) {
                tell(
                  'Correct. ' +
                    (duplicates.size
                      ? 'Repeated arguments are ' + [...duplicates].map(tree.label).join(' · ') + '.'
                      : 'Every state is visited just once.'),
                )
                save(record(s, p, 'cache'))
              } else
                tell('Check the two branches. Only an identical argument can reuse a stored result.')
            }}
          >
            {i === -1 ? 'No repeats' : 'F(' + tree.label(i) + ')'}
          </button>
        ))}
      </div>
      <p role="status">{msg}</p>
    </details>
  )
}
export function Memory({ trace, pos, p, s, save }: Props & { trace: Trace; pos: number }) {
  const { cells, root } = trace
  const [marked, mark] = useState<number[]>([]),
    [msg, tell] = useState('')
  const future = new Set(cells.slice(pos).flatMap((v) => v.deps))
  future.add(root)
  const ready = cells.slice(0, pos).map((_, i) => i)
  const choices = ready.slice(-10)
  return (
    <details>
      <summary>Memory optimizer · which results can be released?</summary>
      <p>
        For the displayed fill order, ignore reconstruction and select every shown cell with no further
        reads. Keep the final answer. Up to ten recent writes appear here.
      </p>
      {choices.length ? (
        <>
          <div className="dpRow">
            {choices.map((i) => (
              <button
                key={i}
                aria-pressed={marked.includes(i)}
                onClick={() => {
                  mark(marked.includes(i) ? marked.filter((k) => k !== i) : [...marked, i])
                  tell('')
                }}
              >
                {cells[i].label} = {fmt(cells[i].value)}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              const wrong = choices.find((i) => marked.includes(i) === future.has(i))
              if (wrong !== undefined) {
                const reader = cells.slice(pos).find((v) => v.deps.includes(wrong))
                tell(
                  cells[wrong].label +
                    (wrong === root
                      ? ' holds the answer.'
                      : reader
                        ? ' will be read by ' + reader.label + '.'
                        : ' has no more readers.'),
                )
                return
              }
              tell(
                'Correct. Still needed across all writes · ' +
                  ready.filter((k) => future.has(k)).length +
                  ' of ' +
                  pos +
                  '.',
              )
              if (marked.length) save(record(s, p, 'release'))
            }}
          >
            Check memory
          </button>
          <p role="status">{msg}</p>
        </>
      ) : (
        <p>Advance a step to create a stored value.</p>
      )}
    </details>
  )
}
export function Layers({ trace, pos, seek }: { trace: Trace; pos: number; seek: (n: number) => void }) {
  const [angle, rotate] = useState(26),
    [scale, zoom] = useState(1)
  const z = trace.cells[Math.min(pos, trace.cells.length - 1)].z
  const levels = Array.from(new Set(trace.cells.map((v) => v.z))).sort()
  return (
    <details>
      <summary>Explore the 3D state layers</summary>
      <p>
        One plane per grid row. The two axes track the robots’ columns. Only the next row is needed to
        compute this one. Keep two layers when no path reconstruction is required.
      </p>
      <div className="dpRow">
        <label>
          Rotation
          <input
            type="range"
            min="-90"
            max="90"
            value={angle}
            onChange={(e) => rotate(+e.target.value)}
          />
        </label>
        <label>
          Zoom
          <input
            type="range"
            min=".6"
            max="1.3"
            step=".1"
            value={scale}
            onChange={(e) => zoom(+e.target.value)}
          />
        </label>
      </div>
      <div className="dpCube" aria-label="Stacked DP layers">
        <div style={{ transform: 'scale(' + scale + ') rotateX(58deg) rotateZ(' + angle + 'deg)' }}>
          {levels.map((l) => {
            const cells = trace.cells.filter((v) => v.z === l)
            return (
              <div
                key={l}
                style={{
                  gridTemplateColumns: 'repeat(' + Math.sqrt(cells.length) + ',1fr)',
                  transform: 'translateZ(' + ((levels.length - 1) / 2 - l) * 65 + 'px)',
                  opacity: l === z ? 1 : 0.4,
                }}
              >
                {cells.map((v, i) => (
                  <span key={i}>{trace.cells.indexOf(v) < pos ? v.value : '·'}</span>
                ))}
              </div>
            )
          })}
        </div>
      </div>
      <div className="dpRow">
        {levels.map((l) => (
          <button
            key={l}
            aria-pressed={z === l}
            onClick={() => seek(trace.cells.findIndex((v) => v.z === l))}
          >
            Layer {l}
          </button>
        ))}
      </div>
    </details>
  )
}
