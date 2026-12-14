import { useRef, useState } from 'react'
import { RotateCcw, Undo2 } from 'lucide-react'
import type { Frame } from '../lib/traces'

export function PointerLab({
  values,
  frames,
  search,
  target,
}: {
  values: readonly number[]
  frames: Frame[]
  search: boolean
  target: number
}) {
  const [step, setStep] = useState(0)
  const [selected, pick] = useState<number | null>(null)
  const [message, tell] = useState('')
  const dragged = useRef(false)
  const board = useRef<HTMLDivElement>(null)
  const turns = frames.filter((f) => f.quiz || f.result !== undefined)
  const frame = turns[step]
  const done = frame.result !== undefined
  const [left, right] = frame.range ?? frame.pair ?? [0, -1]
  const middle = frame.pointers.mid
  const n = values.length
  const found = search && done && frame.result !== -1
  const count = search ? 'Comparisons' : 'Swaps'
  function go(index: number, feedback = '') {
    setStep(index)
    pick(null)
    tell(feedback)
  }
  function swap(i: number, j: number) {
    if (Math.min(i, j) !== left || Math.max(i, j) !== right) {
      tell('Choose the two outside positions of the remaining interval. Settled values stay in place.')
      pick(null)
      return
    }
    if (board.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const distance = ((j - i) * board.current.clientWidth) / n
      // After React swaps the labels, animate each value from its old slot.
      const tiles = board.current.querySelectorAll('b')
      for (const [slot, dx] of [
        [i, distance],
        [j, -distance],
      ]) {
        if (slot === j && dragged.current) continue
        tiles[slot].animate(
          [
            { transform: `translateX(${dx}px)`, zIndex: 1 },
            { transform: `translate(${dx / 2}px, ${dx > 0 ? 18 : -18}px)`, zIndex: 1 },
            { transform: 'translateX(0)', zIndex: 1 },
          ],
          { duration: 380, easing: 'ease-in-out' },
        )
      }
    }
    go(step + 1, `Swapped indices ${left} and ${right}. Both values are now in their final positions.`)
  }
  function choose(i: number) {
    if (done) return
    if (search) {
      if (i !== middle) {
        tell(
          `Index ${i} is ${i < left || i > right ? 'outside the remaining interval' : 'off center'}. Average ${left} and ${right}, then round down.`,
        )
        return
      }
      pick(i)
      tell(`Compare ${values[i]} at index ${i} with ${target}.`)
    } else if (i === selected) {
      pick(null)
      tell('')
    } else if (selected !== null) swap(selected, i)
    else if (i === left || i === right) {
      pick(i)
      tell('Now select the opposite endpoint.')
    } else
      tell(
        i < left || i > right
          ? 'That position is already settled.'
          : 'Start at one end of the remaining interval.',
      )
  }
  function decide(choice: string) {
    const quiz = frame.quiz!
    if (choice === quiz.answer) go(step + 1, quiz.reason)
    else
      tell(
        values[middle] === target
          ? 'Check for equality before discarding either side.'
          : `The middle value is ${values[middle] < target ? 'smaller' : 'larger'} than ${target}. Which side could still contain the target?`,
      )
  }
  const prompt = done
    ? search
      ? found
        ? 'Found at index ' + frame.result
        : 'Empty interval · return −1'
      : 'Array reversed'
    : search
      ? selected === null
        ? 'Select the middle index'
        : 'Which part should you keep?'
      : 'Swap the two endpoints'
  return (
    <section
      className="windowLab pointerLab"
      aria-label={search ? 'Binary search lab' : 'Two pointers lab'}
    >
      <div>
        <div className="between">
          <strong>{search ? 'Target ' + target : 'Reverse in place'}</strong>
          <small>
            {count} · {step}
          </small>
        </div>
        <h3 aria-live="polite">{prompt}</h3>
        <p>
          {done
            ? frame.note
            : search
              ? 'Use the lower middle when two positions share the center.'
              : 'Drag one endpoint onto the other, or select both in either order.'}
        </p>
        <div ref={board} className="plBoard" data-search={search}>
          {values.map((_, i) => {
            const active = !done && i >= left && i <= right
            const value = values[frame.order[i]]
            const marked = selected === i || (found && frame.result === i)
            return (
              <button
                key={i}
                aria-label={`Index ${i}, value ${value}`}
                aria-pressed={marked}
                disabled={done}
                data-active={active}
                data-settled={!search && !active}
                onClick={(e) => {
                  if (!dragged.current || e.detail === 0) choose(i)
                }}
                onPointerDown={(e) => {
                  dragged.current = false
                  if (!search && e.isPrimary && e.button === 0)
                    e.currentTarget.setPointerCapture(e.pointerId)
                }}
                onPointerMove={(e) => {
                  if (search || !e.currentTarget.hasPointerCapture(e.pointerId)) return
                  const box = e.currentTarget.getBoundingClientRect()
                  const offset = e.clientX - box.x - box.width / 2
                  if (dragged.current || Math.abs(offset) > box.width / 2) {
                    dragged.current = true
                    e.currentTarget.style.setProperty('--drag', offset + 'px')
                  }
                }}
                onLostPointerCapture={(e) => e.currentTarget.style.removeProperty('--drag')}
                onPointerUp={(e) => {
                  e.currentTarget.style.removeProperty('--drag')
                  if (search || !e.currentTarget.hasPointerCapture(e.pointerId)) return
                  const box = e.currentTarget.parentElement!.getBoundingClientRect()
                  const dest = Math.floor(((e.clientX - box.left) * n) / box.width)
                  if (dest !== i) {
                    dragged.current = true
                    if (
                      dest >= 0 &&
                      dest < n &&
                      e.clientY >= box.top - 20 &&
                      e.clientY <= box.bottom + 20
                    )
                      swap(i, dest)
                  }
                }}
              >
                <small>{i}</small>
                <b>{value}</b>
                <span>
                  {marked && search
                    ? 'M'
                    : active
                      ? i === left && i === right
                        ? '•'
                        : i === left
                          ? 'L'
                          : i === right
                            ? 'R'
                            : ''
                      : search
                        ? '×'
                        : '✓'}
                </span>
              </button>
            )
          })}
          {!done && (
            <i style={{ left: (100 * left) / n + '%', width: (100 * (right - left + 1)) / n + '%' }} />
          )}
        </div>
        {search && selected !== null && (
          <div className="plChoices">
            {frame.quiz!.choices.map((c) => (
              <button className="secondary" key={c} onClick={() => decide(c)}>
                {c}
              </button>
            ))}
          </div>
        )}
        <p role="status">{message}</p>
        <div className="between plActions">
          <button onClick={() => go(step - 1)} disabled={!step}>
            <Undo2 />
            Undo
          </button>
          <button onClick={() => go(0)}>
            <RotateCcw />
            Restart
          </button>
        </div>
      </div>
      <aside>
        <div className="eyebrow">{search ? 'Binary search' : 'Two pointers'}</div>
        <h3>{done ? 'Result' : search ? 'Search interval' : 'Unfinished interval'}</h3>
        <code>
          {done
            ? JSON.stringify(frame.result)
            : search
              ? `mid = floor((${left} + ${right}) / 2)`
              : `swap(a[${left}], a[${right}])`}
        </code>
        <p>
          {search
            ? 'Only indices inside the highlighted interval can still match. After a mismatch, exclude the middle itself so the interval always shrinks.'
            : 'Each swap places two values exactly where they belong. Move both pointers inward. When they meet, the center value already belongs there.'}
        </p>
        <details>
          <summary>{search ? 'Why must the array be sorted?' : 'Why does this work?'}</summary>
          <p>
            {search
              ? 'If the middle value is too small, every value to its left is also too small. Without sorting, the target could be hiding on either side. Each comparison removes at least half the candidates or finds the target.'
              : 'The mirror of index i is n − 1 − i. The pointers start at mirror positions and stay mirrored as they move. Reversing n values takes exactly floor(n / 2) swaps.'}
          </p>
          <strong>{search ? 'O(log n)' : 'O(n)'} time · O(1) extra space</strong>
        </details>
      </aside>
    </section>
  )
}
