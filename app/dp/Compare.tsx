import { useState } from 'react'
import { approaches } from '../../lib/dp/approaches'
import { key } from '../../lib/dp/progress'
import type { Props } from './Course'
export function Compare({ p, s, save }: Props) {
  const versions = approaches(p)
  const labels = Object.keys(versions)
  const [left, first] = useState(labels[0]),
    [right, second] = useState(labels[1])
  const [text, tell] = useState(p.idea)
  const [open, reveal] = useState(false)
  if (labels.length < 2) return null
  function panel(label: string, change: (v: string) => void, other: string) {
    return (
      <div>
        <select
          aria-label={label === left ? 'First implementation' : 'Second implementation'}
          value={label}
          onChange={(e) => change(e.target.value)}
        >
          {labels.map((k) => (
            <option disabled={k === other} key={k}>
              {k}
            </option>
          ))}
        </select>
        <div className="dpLines">
          {versions[label].split('\n').map((line, i) => {
            const diff = !versions[other].includes(line.trim())
            const help = line.includes('memo[')
              ? 'Each key identifies one complete subproblem. A non-null entry means no recursive expansion is needed.'
              : line.includes('if')
                ? p.trap
                : line.includes('for')
                  ? p.order
                  : line.includes('return')
                    ? p.state
                    : line.includes('new ')
                      ? 'Allocate the state slots before the first read. ' + p.base
                      : line.includes('=')
                        ? p.formula
                        : p.idea
            return (
              <button key={i} data-color={diff ? 'dep' : ''} onClick={() => tell(help)}>
                {line}
              </button>
            )
          })}
        </div>
      </div>
    )
  }
  return (
    <section className="dpBox">
      <h2>Compare Java approaches</h2>
      {!open ? (
        <button
          onClick={() => {
            reveal(true)
            save({ ...s, prefs: { ...s.prefs, [key(p, 'seen')]: 'yes' } })
          }}
        >
          Reveal solutions · assisted practice
        </button>
      ) : (
        <>
          <p>
            {p.id === 'lis'
              ? 'Binary search keeps sorted minimum tails in O(n log n) time and O(n) space. Equal values replace a tail. They do not increase the length.'
              : 'Gold marks lines unique to one approach. Select a line to inspect the idea.'}
          </p>
          <div className="dpCards">
            {panel(left, first, right)}
            {panel(right, second, left)}
          </div>
          <p role="status">{text}</p>
          <button onClick={() => reveal(false)}>Hide solutions</button>
        </>
      )}
    </section>
  )
}
