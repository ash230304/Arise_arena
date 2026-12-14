import { useState } from 'react'
import { course, type Args } from '../../lib/dp/course'
import { subsetPlan, type Trace } from '../../lib/dp/engine'
import type { Go } from './Course'

export function Subset({
  id,
  args,
  trace,
  go,
  seek,
}: {
  id: string
  args: Args
  trace: Trace
  go: Go
  seek: (i: number) => void
}) {
  const [a, b] = args as [number[], number]
  const { target, total, count, error } = subsetPlan(id, a, b)
  const signed = id === 'target-sum',
    split = id === 'partition'
  const [mask, set] = useState(0)
  const [found, save] = useState<number[]>([])
  const [note, tell] = useState('')
  const selected = (i: number) => !!(mask & (1 << i))
  const sum = a.reduce((s, x, i) => s + (selected(i) ? x : 0), 0)
  const sign = (i: number) => (selected(i) === b >= 0 ? '−' : '+')
  const other = course.find((t) => t.id === (count ? 'subset' : 'count-subsets'))!
  const zero = a.indexOf(0)
  const solved = sum === target
  return (
    <>
      <div className="dpRow">
        <strong>
          {signed
            ? 'Choose the ' + (b >= 0 ? 'minus' : 'plus') + ' group'
            : split
              ? 'Choose the first group'
              : 'Build a subset'}
        </strong>
        {!split && !signed && (
          <button onClick={() => go('Playground', other, args)}>
            {count ? 'Check existence' : 'Count instead'}
          </button>
        )}
      </div>
      {error ? (
        <p>{error} Try changing the arguments above.</p>
      ) : (
        <>
          <p>
            {signed
              ? '(' +
                total +
                ' − |' +
                b +
                '|) ÷ 2 = ' +
                target +
                '. The unselected tiles get the opposite sign.'
              : split
                ? 'Choose half of ' + total + '. Everything else goes to the second group.'
                : 'Each tile has its own index. Pick tiles once each or leave them all out.'}
          </p>
          <div className="dpRow">
            {a.map((v, i) => (
              <button
                key={i}
                aria-pressed={selected(i)}
                aria-label={'Tile ' + (i + 1) + ', value ' + v}
                onClick={() => {
                  set(mask ^ (1 << i))
                  tell('')
                }}
              >
                <small>#{i + 1}</small> {signed ? sign(i) : ''}
                {v}
              </button>
            ))}
            {!a.length && '∅ Empty input'}
          </div>
          <p aria-live="polite">
            Selected sum{' '}
            <b>
              {sum} / {target}
            </b>
            {signed
              ? ' · Signed total ' + (b >= 0 ? 1 : -1) * (total - 2 * sum)
              : split
                ? ' · Other group ' + (total - sum)
                : ''}
            {solved
              ? ' · Match'
              : sum > target
                ? ' · Over by ' + (sum - target)
                : ' · Need ' + (target - sum) + ' more'}
          </p>
          <div className="dpRow">
            <button
              className="dpHot"
              onClick={() => {
                if (!solved) return tell('Try another selection or check whether a solution exists.')
                if (found.includes(mask))
                  return tell('Already recorded. Try changing one or more indices.')
                save([...found, mask])
                tell(
                  !count
                    ? 'Valid subset. One witness proves existence.'
                    : found.length + 1 === trace.answer
                      ? 'All solutions found.'
                      : 'Saved. Look for a different set of indices.',
                )
              }}
            >
              Check selection
            </button>
            <button
              onClick={() => {
                set(0)
                tell('')
              }}
            >
              Clear tiles
            </button>
            <button onClick={() => seek(trace.cells.length)}>See result</button>
            {count && <b>{found.length} found</b>}
          </div>
          <span role="status">{note}</span>
          {zero >= 0 && (
            <p>
              Toggle tile #{zero + 1}. Its value is zero, so the sum stays the same. Taking it and
              skipping it read the same cell.{' '}
              {count ? 'Adding the two counts doubles each entry.' : 'OR keeps reachability unchanged.'}{' '}
              <button onClick={() => seek((zero + 1) * (target + 1))}>Inspect zero</button>
            </p>
          )}
          <details>
            <summary>Why scan backward?</summary>
            <p>
              Try making 6 with one tile worth 3. At the start only sum 0 is possible. Each step copies a
              reachable sum to a slot 3 places higher.
            </p>
            <Scan />
          </details>
        </>
      )}
    </>
  )
}

function Scan() {
  const [step, move] = useState(0)
  return (
    <>
      {[true, false].map((reverse) => {
        const d = [1, 0, 0, 0, 0, 0, 0]
        const order = reverse ? [6, 5, 4, 3] : [3, 4, 5, 6]
        for (const i of order.slice(0, step)) d[i] |= d[i - 3]
        return (
          <div key={String(reverse)}>
            <p>
              {reverse ? 'Backward' : 'Forward'} ·{' '}
              {step ? 'Read sum ' + (order[step - 1] - 3) + ' to update ' + order[step - 1] : 'Ready'}
            </p>
            <div className="dpSlots">
              {d.map((v, i) => (
                <span key={i} data-color={i === order[step - 1] ? 'active' : v ? 'done' : ''}>
                  {i}
                  <br />
                  {v ? '✓' : '·'}
                </span>
              ))}
            </div>
          </div>
        )
      })}
      <div className="dpRow">
        <button disabled={!step} onClick={() => move(step - 1)}>
          Back
        </button>
        <button onClick={() => move(step === 4 ? 0 : step + 1)}>
          {step === 4 ? 'Reset scan' : 'Advance scan'}
        </button>
      </div>
      {step === 4 && (
        <p>
          Forward reads the 3 it just wrote, so it spends the tile twice. Backward checks 6 before
          writing 3.
        </p>
      )}
    </>
  )
}
