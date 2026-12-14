import { Subset } from './Subset'
import { Trading } from './Trading'
import { Network } from './Diagrams'
import { useState } from 'react'
import { course, type Args } from '../../lib/dp/course'
import { run, type Trace } from '../../lib/dp/engine'
import type { Props } from './Course'
type ActivityProps = Props & {
  editGrid: boolean
  changeGrid: (v: boolean) => void
  args: Args
  trace: Trace
  update: (a: Args) => void
  pos: number
  seek: (i: number) => void
}
export function Activity({
  go,
  args,
  p,
  trace,
  update,
  pos,
  seek,
  editGrid: edit,
  changeGrid: change,
}: ActivityProps) {
  const [picks, set] = useState<number[]>([]),
    [note, tell] = useState('')
  const [word, type] = useState(String(args[0])),
    [cost, pay] = useState(0)
  const [prefix, append] = useState('')
  const [moves, move] = useState<[number, number][]>([])
  const [a, b] = args as [number[], number]
  const { id } = p
  const { answer, cells } = trace
  const f = cells[Math.min(pos, cells.length - 1)]
  const contains = (i: number) => picks.includes(i)
  const total = (values: number[]) => picks.reduce((sum, i) => sum + values[i], 0)
  const input = (i: number, max = 99) => (
    <input
      aria-label={'Value ' + i}
      type="number"
      min={0}
      max={max}
      defaultValue={a[i]}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
      }}
      onBlur={(e) => {
        const v = e.target.valueAsNumber
        if (!Number.isInteger(v) || v < 0 || v > max) {
          e.target.value = String(a[i])
          tell('Enter an integer from 0 to ' + max + '.')
          return
        }
        if (v !== a[i]) update([a.map((n, j) => (i === j ? v : n)), ...args.slice(1)])
      }}
    />
  )
  function score(v: number) {
    return (
      <span>
        Your result <b>{v}</b> ·{' '}
        <button onClick={() => tell('Optimal ' + answer + ' · gap ' + Math.abs(answer - v))}>
          Compare
        </button>
      </span>
    )
  }
  const reset = (
    <button
      onClick={() => {
        set([])
        tell('')
        move([])
        type(String(args[0]))
        pay(0)
        append('')
      }}
    >
      Try again
    </button>
  )
  let content
  if (['houses', 'bag', 'unbounded', 'jobs', 'lis', 'frog'].includes(id)) {
    const packing = id === 'bag' || id === 'unbounded'
    const reward = packing || id === 'jobs' ? (args[packing ? 1 : 2] as number[]) : a
    const cap = Number(args[2])
    const ends = args[1] as number[]
    function choose(i: number) {
      if (!Number.isInteger(i) || i < 0 || i >= a.length) return
      tell('')
      if (contains(i) && id !== 'unbounded') {
        set(picks.filter((k) => k !== i))
        return
      }
      if (id === 'houses' && picks.some((k) => Math.abs(k - i) === 1))
        return tell('Adjacent houses share a boundary. Deselect the neighbor first.')
      if (id === 'jobs' && picks.some((k) => a[k] < ends[i] && a[i] < ends[k]))
        return tell('These time intervals overlap. A new job can start exactly at the previous end.')
      if (packing && total(a) + a[i] > cap) return tell('This item exceeds the remaining capacity.')
      if (id === 'lis' && picks.some((k) => i <= k || a[i] <= a[k]))
        return tell('Both the index and the value must strictly increase.')
      if (id === 'frog' && (picks.length ? i <= picks.at(-1)! || i > picks.at(-1)! + 2 : i !== 0))
        return tell('Start at stone 0 and jump forward one or two stones.')
      set([...picks, i])
    }
    const energy = picks.reduce((s, k, j) => s + (j ? Math.abs(a[k] - a[picks[j - 1]]) : 0), 0)
    content = (
      <>
        <div className="dpRow">
          {a.map((v, i) => (
            <div key={i}>
              <button
                draggable={packing}
                onDragStart={(e) => e.dataTransfer.setData('text/plain', String(i))}
                aria-pressed={contains(i)}
                onClick={() => {
                  if (id === 'frog' && contains(i)) {
                    set(picks.slice(0, picks.indexOf(i) + 1))
                    tell('')
                  } else choose(i)
                }}
                style={
                  id === 'lis'
                    ? {
                        height:
                          45 + (65 * (v - Math.min(...a))) / (Math.max(...a) - Math.min(...a) || 1),
                      }
                    : {}
                }
              >
                {id === 'houses'
                  ? '⌂ ' + (i + 1) + ' · '
                  : packing
                    ? 'w' + v + ' · '
                    : id === 'jobs'
                      ? v + '–' + ends[i] + ' · '
                      : ''}
                {reward[i]}
              </button>
              {id === 'houses' && input(i)}
            </div>
          ))}
        </div>
        <div
          className="dpRow"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            const raw = e.dataTransfer.getData('text/plain')
            if (packing && /^\d+$/.test(raw)) choose(+raw)
          }}
        >
          {packing && (
            <code>
              Drop into bag · {total(a)}/{cap} · {cap - total(a)} remaining · items [
              {picks.map((i) => i + 1).join(', ')}]
            </code>
          )}
          {id === 'frog' && picks.at(-1) !== a.length - 1
            ? 'Energy ' + energy
            : score(id === 'lis' ? picks.length : id === 'frog' ? energy : total(reward))}
          {reset}
        </div>
        {id === 'jobs' && (
          <div className="dpTimeline">
            {a.map((v, i) => (
              <button
                key={i}
                aria-pressed={contains(i)}
                onClick={() => choose(i)}
                style={{
                  marginLeft: (80 * v) / Math.max(...ends) + '%',
                  width: 20 + (80 * (ends[i] - v)) / Math.max(...ends) + '%',
                }}
              >
                {v}–{ends[i]} · {reward[i]}
              </button>
            ))}
          </div>
        )}
        {packing && (
          <p>
            Same input ·{' '}
            {['bag', 'unbounded']
              .map((k) => course.find((t) => t.id === k)!)
              .map((t) => t.title + ' ' + run(t, args).answer)
              .join(' / ')}
          </p>
        )}
      </>
    )
  } else if (['paths', 'path-cost'].includes(id)) {
    content = (
      <>
        <div className="dpRow">
          <button aria-pressed={edit} onClick={() => change(!edit)}>
            {edit ? 'Switch to obstacles' : 'Switch to costs'}
          </button>
          {['Rows', 'Columns'].map((label, i) => (
            <label key={label}>
              {label}{' '}
              <select
                value={i ? b : a.length / b}
                onChange={(e) => {
                  const cols = i ? +e.target.value : b,
                    rows = i ? a.length / b : +e.target.value
                  update([
                    Array.from({ length: rows * cols }, (_, j) =>
                      j % cols < b ? (a[Math.floor(j / cols) * b + (j % cols)] ?? 1) : 1,
                    ),
                    cols,
                  ])
                }}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <p>{edit ? 'Change the cost in any open cell.' : 'Select a square to add or remove a wall.'}</p>
        <div className="dpSquares" style={{ gridTemplateColumns: 'repeat(' + b + ',minmax(0,1fr))' }}>
          {a.map((v, i) =>
            edit && v !== -1 ? (
              <div key={i}>{input(i)}</div>
            ) : (
              <button
                key={i}
                data-color={
                  v === -1
                    ? 'invalid'
                    : pos === cells.length && answer >= (id === 'paths' ? 1 : 0) && trace.path.has(i)
                      ? 'answer'
                      : pos === i
                        ? 'active'
                        : ''
                }
                onClick={() => update([a.map((n, j) => (j === i ? (n === -1 ? 1 : -1) : n)), b])}
              >
                {v === -1 ? '×' : v}
              </button>
            ),
          )}
        </div>
      </>
    )
  } else if (id === 'cherry') {
    const route: [[number, number], ...[number, number][]] = [[0, b - 1], ...moves]
    const [x, y] = route.at(-1)!
    const next = route.length
    const value = route.reduce((sum, [i, j], r) => sum + a[r * b + i] + (i === j ? 0 : a[r * b + j]), 0)
    content = (
      <div className="dpRow">
        <div className="dpSquares" style={{ gridTemplateColumns: 'repeat(' + b + ',1fr)' }}>
          {a.map((v, i) => {
            const [u, w] = route[Math.floor(i / b)] || []
            return (
              <code key={i} data-color={i % b === u || i % b === w ? 'active' : ''}>
                {i % b === u ? 'A' : ''}
                {i % b === w ? 'B' : ''} {v}
              </code>
            )
          })}
        </div>
        <div>
          <p>Robot A ↓ / B → · shifts −1, 0, +1</p>
          {next < a.length / b ? (
            <div className="dpSquares" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
              {Array.from({ length: 9 }, (_, i) => {
                const u = x + Math.floor(i / 3) - 1,
                  v = y + (i % 3) - 1
                const dest = cells.find((k) => k.z === next && k.r === u && k.c === v)
                return (
                  <button
                    key={i}
                    disabled={!dest}
                    onClick={() => {
                      const here = cells.find((k) => k.z === next - 1 && k.r === x && k.c === y)!
                      const best = Math.max(...here.deps.map((k) => cells[k].value))
                      tell('Future reward ' + dest!.value + ' vs best ' + best)
                      move([...moves, [u, v]])
                      seek(cells.indexOf(dest!))
                    }}
                  >
                    {dest ? u + ' / ' + v : '×'}
                  </button>
                )
              })}
            </div>
          ) : (
            score(value)
          )}
          <p>Collected {value}</p>
          {reset}
        </div>
      </div>
    )
  } else if (['coins', 'ways', 'ordered'].includes(id)) {
    content = (
      <div className="dpRow">
        {course
          .filter((t) => ['coins', 'ways', 'ordered'].includes(t.id))
          .map((t) => (
            <code key={t.id}>
              {t.title} · {run(t, args).answer}
            </code>
          ))}
        <p>
          Choose the last coin to count sequences. Finish one denomination at a time to count
          combinations.
        </p>
      </div>
    )
  } else if (id === 'digit') {
    const max = String(a),
      tight = max.startsWith(prefix)
    content = (
      <>
        <p>
          Prefix {prefix || '∅'} · Tight {String(tight)} · {max.length - prefix.length} digits left · Sum{' '}
          {[...prefix].reduce((s, v) => s + Number(v), 0)}
        </p>
        <div className="dpRow">
          {Array.from({ length: 10 }, (_, i) => (
            <button
              key={i}
              disabled={
                prefix.length === max.length || i === 7 || (tight && i > Number(max[prefix.length]))
              }
              onClick={() => append(prefix + i)}
            >
              {i}
            </button>
          ))}
          {reset}
        </div>
      </>
    )
  } else if (id === 'mask') {
    const m = picks.reduce((s, i) => s | (1 << i), 0)
    content = (
      <div className="dpRow">
        Used jobs{' '}
        {Array.from({ length: b }, (_, j) => b - 1 - j).map((i) => (
          <button
            key={i}
            aria-label={'Toggle job ' + i}
            aria-pressed={contains(i)}
            onClick={() => {
              set(contains(i) ? picks.filter((k) => k !== i) : [...picks, i])
              seek(cells.findIndex((c) => c.c === (m ^ (1 << i))))
            }}
          >
            {Number(contains(i))}
          </button>
        ))}{' '}
        · {2 ** b} possible masks
      </div>
    )
  } else if (id === 'heads') {
    content = (
      <div className="dpRow">
        {a.map((_, i) => (
          <label key={i}>
            Coin {i + 1} % {input(i, 100)}
          </label>
        ))}
        <span>Color intensity tracks probability mass.</span>
      </div>
    )
  } else if (id === 'edit') {
    content = (
      <>
        <p>
          Transform {word || '∅'} into {String(args[1]) || '∅'} · Cost {cost}
        </p>
        <form
          className="dpRow"
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget),
              i = Number(data.get('i')),
              op = data.get('op'),
              char = String(data.get('char'))
            if (
              (op !== 'Insert' && i >= word.length) ||
              (op !== 'Delete' && !/^[A-Za-z]$/.test(char)) ||
              (op === 'Insert' && word.length >= 20)
            )
              return tell('Choose an existing position and a letter. Limit 20 characters.')
            type(
              word.slice(0, i) + (op === 'Delete' ? '' : char) + word.slice(i + Number(op !== 'Insert')),
            )
            pay(cost + 1)
            tell('')
          }}
        >
          <select name="op" aria-label="Operation">
            <option>Replace</option>
            <option>Delete</option>
            <option>Insert</option>
          </select>
          <label>
            Index <input type="number" name="i" min={0} max={word.length} required />
          </label>
          <input aria-label="Character" name="char" maxLength={1} />
          <button>Make edit</button>
        </form>
        {word === args[1] && score(cost)}
        {reset}
      </>
    )
  } else if (id === 'lcs' || id === 'pal') {
    const text = String(a),
      other = id === 'pal' ? [...text].reverse().join('') : String(args[1])
    let best = 0
    for (let i = 0; i < text.length; i++)
      for (let j = i + 1; j <= text.length; j++)
        if (other.includes(text.slice(i, j))) best = Math.max(best, j - i)
    content = (
      <>
        <div className="dpRow">
          {[...text].map((v, i) => (
            <button
              key={i}
              aria-pressed={contains(i)}
              onClick={() => {
                const next = contains(i)
                  ? picks.filter((j) => j !== i)
                  : [...picks, i].sort((u, v) => u - v)
                const candidate = next.map((j) => text[j]).join('')
                let j = 0
                for (const v of other) if (v === candidate[j]) j++
                if (id === 'lcs' && j < candidate.length)
                  return tell('That sequence cannot be read in order in ' + other)
                set(next)
                tell('')
              }}
            >
              {v}
            </button>
          ))}
        </div>
        <p>
          {id === 'pal' ? 'Mirror' : 'Second word'} · {other} / Selected{' '}
          {picks.map((i) => text[i]).join('')}
        </p>
        {id === 'pal' && picks.some((i, j) => text[i] !== text[picks[picks.length - 1 - j]])
          ? 'The ends do not mirror yet.'
          : score(picks.length)}
        {reset}
        {id === 'lcs' && (
          <p>Longest contiguous match · {best}. Gaps can only improve or preserve that length.</p>
        )}
      </>
    )
  } else if (id === 'burst' || id === 'game') {
    const live = a.map((_, i) => i).filter((i) => !contains(i))
    const left = a.map((_, i) => i)
    let points = 0
    picks.forEach((i, j) => {
      const k = left.indexOf(i)
      points +=
        id === 'burst' ? (a[left[k - 1]] ?? 1) * a[i] * (a[left[k + 1]] ?? 1) : a[i] * (j % 2 ? -1 : 1)
      left.splice(k, 1)
    })
    content = (
      <div className="dpRow">
        {live.map((i, j) => (
          <button
            key={i}
            disabled={id === 'game' && j !== 0 && j !== live.length - 1}
            onClick={() => {
              const next = [...picks, i],
                rest = live.filter((v) => v !== i)
              if (id === 'game' && rest.length) {
                const cell = cells.find((v) => v.r === rest[0] && v.c === rest.at(-1))!
                const pick = cell.expr.endsWith('→ right') ? rest.at(-1)! : rest[0]
                next.push(pick)
                tell('Opponent took ' + a[pick] + ' · best remaining advantage ' + cell.value)
              }
              set(next)
            }}
          >
            {a[i]}
          </button>
        ))}
        {live.length ? 'Score ' + points : score(points)}
        {reset}
      </div>
    )
  } else if (p.module === 11) {
    content = <Trading id={id} args={args} answer={answer} update={update} />
  } else if (p.module === 5) {
    content = <Subset id={id} args={args} trace={trace} go={go} seek={seek} />
  } else if (id === 'tree' || id === 'dag') {
    const count = id === 'tree' ? a.length : b
    const edges =
      id === 'tree'
        ? Array.from({ length: count - 1 }, (_, i) => [i >> 1, i + 1])
        : a.flatMap((v, i) => (i % 2 ? [] : [[v, a[i + 1]]]))
    content = (
      <>
        <Network
          trace={trace}
          edges={edges}
          size={count}
          values={id === 'tree' ? a : undefined}
          pos={pos}
          seek={seek}
        />
        <div className="dpRow">
          {edges.map(([u, v], j) => (
            <button
              key={j}
              onClick={() =>
                seek(cells.findIndex((c) => (id === 'tree' ? c.r === u && c.c === 0 : c.c === u)))
              }
            >
              {u} → {v}
            </button>
          ))}
        </div>
        <a href={'/visualizer/' + (id === 'tree' ? 'binary-tree' : 'graph-traversal')}>
          Practice traversal on a separate example
        </a>
      </>
    )
  } else if (id === 'matrix') {
    content = (
      <div className="dpRow">
        Final split{' '}
        {a.slice(1, -1).map((_, i) => (
          <button
            key={i}
            onClick={() => {
              const v =
                cells.find((k) => k.r === 0 && k.c === i)!.value +
                cells.find((k) => k.r === i + 1 && k.c === a.length - 2)!.value +
                a[0] * a[i + 1] * a.at(-1)!
              tell('Cost with optimal subchains ' + v + ' · best ' + answer)
            }}
          >
            After M{i}
          </button>
        ))}
      </div>
    )
  } else if (id === 'jump') {
    content = (
      <p>
        Current endpoint {f.c} · Eligible indices {f.deps.join(', ') || 'none'}. This table scans the
        whole window. The Java solution maintains a deque.
      </p>
    )
  } else return null
  return (
    <section className="dpActivity">
      {content}
      <p role="status">{note}</p>
    </section>
  )
}
