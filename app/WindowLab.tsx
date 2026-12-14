import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, GripHorizontal } from 'lucide-react'
import type { Frame } from '../lib/traces'

function term(n: number) {
  return n < 0 ? '(' + n + ')' : String(n)
}

export function WindowLab({
  values,
  k,
  frames,
  sum,
}: {
  values: readonly number[]
  k: number
  frames: Frame[]
  sum: boolean
}) {
  const [start, move] = useState(0)
  const [feedback, tell] = useState('')
  const drag = useRef<{ x: number; start: number } | null>(null)
  // Capture each new output once, independent of the pseudocode line numbers.
  const records = frames.filter(
    (frame, i) => (frame.out?.length ?? 0) > (frames[i - 1]?.out?.length ?? 0),
  )
  const totals: number[] = []
  for (let i = 0; i <= values.length - k; i++) {
    totals.push(
      i === 0
        ? values.slice(0, k).reduce((a, b) => a + b, 0)
        : totals[i - 1] - values[i - 1] + values[i + k - 1],
    )
  }
  const results = sum ? totals : records.map((f) => f.out!.at(-1)!)
  const end = start + k - 1,
    last = results.length - 1
  const current = results[start],
    next = results[start + 1]
  const seen = results.slice(0, start + 1)
  const best = Math.max(...seen)
  const equation =
    start === 0
      ? values.slice(0, k).map(term).join(' + ')
      : term(totals[start - 1]) + ' − ' + term(values[start - 1]) + ' + ' + term(values[end])
  function go(i: number) {
    move(Math.max(0, Math.min(last, i)))
    tell('')
  }
  return (
    <section className="windowLab" aria-label="Interactive window">
      <div className="wlMain">
        <div className="between">
          <strong>
            Window {start + 1} of {last + 1}
          </strong>
          <small>
            k = {k} · indices {start}–{end}
          </small>
        </div>
        <div
          className="wlTrack"
          role="slider"
          aria-label="Window start index"
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={start}
          aria-valuetext={`Indices ${start} through ${end}. Window values ${values.slice(start, end + 1).join(', ')}. Full array ${values.join(', ')}.`}
          tabIndex={0}
          onKeyDown={(e) => {
            const dest = (
              {
                ArrowLeft: start - 1,
                ArrowDown: start - 1,
                ArrowRight: start + 1,
                ArrowUp: start + 1,
                Home: 0,
                End: last,
              } as Record<string, number>
            )[e.key]
            if (typeof dest === 'number') {
              e.preventDefault()
              go(dest)
            }
          }}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return
            const box = e.currentTarget.getBoundingClientRect()
            const index = Math.floor(((e.clientX - box.left) * values.length) / box.width)
            const origin =
              index < start ? Math.max(0, index) : index > end ? Math.min(last, index - k + 1) : start
            if (origin !== start) go(origin)
            drag.current = { x: e.clientX, start: origin }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return
            const dest =
              drag.current.start +
              Math.round(((e.clientX - drag.current.x) * values.length) / e.currentTarget.clientWidth)
            if (dest !== start) go(dest)
          }}
          onLostPointerCapture={() => {
            drag.current = null
          }}
        >
          {values.map((v, i) => (
            <div key={i} data-active={i >= start && i <= end}>
              <small>{i}</small>
              <b>{v}</b>
            </div>
          ))}
          <span
            style={{ left: (100 * start) / values.length + '%', width: (100 * k) / values.length + '%' }}
          >
            <GripHorizontal />
          </span>
        </div>
        <div className="between wlControls">
          <button
            className="secondary"
            aria-label="Previous window"
            disabled={!start}
            onClick={() => go(start - 1)}
          >
            <ChevronLeft />
          </button>
          <p>
            {last ? 'Drag the window or use the arrow keys.' : 'Edit the input to try a smaller window.'}
          </p>
          <button
            className="secondary"
            aria-label="Next window"
            disabled={start === last}
            onClick={() => go(start + 1)}
          >
            <ChevronRight />
          </button>
        </div>
        <div className="wlStats" aria-live="polite">
          <div>
            <small>{sum ? 'Window sum' : 'Window maximum'}</small>
            <strong>{current}</strong>
          </div>
          <div>
            <small>{sum ? 'Best sum so far' : 'Output so far'}</small>
            <strong>{sum ? best : '[' + seen.join(', ') + ']'}</strong>
          </div>
        </div>
        {start < last ? (
          <form
            key={start}
            onSubmit={(e) => {
              e.preventDefault()
              const guess = Number(new FormData(e.currentTarget).get('guess'))
              if (guess === next) {
                go(start + 1)
                tell('Correct! ' + next + ' is the new ' + (sum ? 'sum.' : 'maximum.'))
              } else
                tell(
                  sum
                    ? 'Try again. Subtract ' +
                        term(values[start]) +
                        ' from ' +
                        current +
                        ', then add ' +
                        term(values[end + 1]) +
                        '.'
                    : 'Try again. Compare only the values at indices ' +
                        (start + 1) +
                        ' through ' +
                        (end + 1) +
                        '.',
                )
            }}
          >
            <label>
              Slide right once. What will the {sum ? 'sum' : 'maximum'} be?
              <input type="number" name="guess" required step="1" placeholder="?" />
            </label>
            <button className="primary">Check</button>
          </form>
        ) : (
          <div className="between wlFinish">
            <strong>
              {sum
                ? 'Best sum ' + best + ' starts at index ' + seen.indexOf(best) + '.'
                : 'All ' + seen.length + ' maxima recorded.'}
            </strong>
            <button className="secondary" onClick={() => go(0)}>
              Restart
            </button>
          </div>
        )}
        <p role="status">{feedback}</p>
      </div>
      <aside>
        <div className="eyebrow">{sum ? 'Rolling sum' : 'Monotonic deque'}</div>
        <h3>{sum ? (start ? 'Keep the overlap' : 'Add the first window') : 'Keep possible winners'}</h3>
        {sum ? (
          <>
            <code>
              {equation} = {current}
            </code>
            <p>
              {start
                ? 'Index ' +
                  (start - 1) +
                  ' leaves and index ' +
                  end +
                  ' enters. Subtract the outgoing value, then add the incoming one.'
                : 'Start the best sum at the first total. Starting at zero would give the wrong answer if every window sums to a negative number.'}
            </p>
          </>
        ) : (
          <>
            <small>Candidates · value @ index</small>
            <code>{records[start].memory?.join(' → ')}</code>
            <p>
              The front holds the largest value. Drop expired indices from the front. A new value
              replaces smaller or equal candidates at the back because it expires later.
            </p>
          </>
        )}
        <details>
          <summary>Why is this linear?</summary>
          <p>
            {sum
              ? 'The first sum takes k additions. Each of the n − k shifts needs just one subtraction and one addition. Keep only the current sum and the best sum.'
              : 'Each index enters once and can leave only once, even if one move removes many candidates. At most k indices remain in the deque.'}
          </p>
          <strong>O(n) time · {sum ? 'O(1)' : 'O(k)'} extra space</strong>
        </details>
      </aside>
    </section>
  )
}
