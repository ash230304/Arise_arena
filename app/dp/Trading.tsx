import { useState } from 'react'
import type { Args } from '../../lib/dp/course'

type Move = 'Buy' | 'Sell' | 'Skip' | 'Hold' | 'Rest'

export function Trading({
  id,
  args,
  answer,
  update,
}: {
  id: string
  args: Args
  answer: number
  update: (a: Args) => void
}) {
  const [prices, b] = args as [number[], number]
  const [moves, set] = useState<Move[]>([])
  const [compare, reveal] = useState(false)
  const fee = id === 'stock' ? b : 0
  const cap = id === 'stock-k' ? b : Infinity
  const day = moves.length
  const done = day === prices.length
  let buy: number | null = null,
    profit = 0,
    sales = 0
  moves.forEach((move, i) => {
    if (move === 'Buy') buy = prices[i]
    if (move === 'Sell' && buy !== null) {
      profit += prices[i] - buy - fee
      sales++
      buy = null
    }
  })
  const holding = buy !== null
  const resting = id === 'cooldown' && moves.at(-1) === 'Sell'
  const state = holding ? 'Holding' : resting ? 'Cooldown' : 'Ready'
  const allowed: Move[] = done
    ? []
    : resting
      ? ['Rest']
      : holding
        ? ['Sell', 'Hold']
        : sales === cap || day === prices.length - 1
          ? ['Skip']
          : ['Buy', 'Skip']
  const next = (m: Move) =>
    m === 'Buy' || m === 'Hold' ? 'Holding' : m === 'Sell' && id === 'cooldown' ? 'Cooldown' : 'Ready'
  const record = (actions: Move[]) => {
    set(actions)
    reveal(false)
  }
  const high = Math.max(1, ...prices)
  const width = Math.max(260, prices.length * 60)
  const x = (i: number) => (width * (i + 0.5)) / prices.length
  const y = (price: number) => 115 - (80 * price) / high
  return (
    <>
      <div className="dpRow">
        <strong>Beat the market</strong>
        {id === 'stock-k'
          ? [1, 2, 3, 4].map((k) => (
              <button key={k} aria-pressed={b === k} onClick={() => update([prices, k])}>
                {k} {k === 1 ? 'trade' : 'trades'}
              </button>
            ))
          : id === 'stock' && (
              <button onClick={() => update([prices, fee ? 0 : 2])}>
                {fee ? 'Try unlimited with no fee' : 'Try a fee of 2'}
              </button>
            )}
      </div>
      {prices.length > 0 && (
        <div className="dpScroll">
          <svg
            className="dpPrices"
            viewBox={'0 0 ' + width + ' 168'}
            style={{ minWidth: width * 0.77 }}
            role="img"
            aria-label={'Daily prices ' + prices.join(', ') + '. Moves ' + moves.join(', ')}
          >
            {!done && (
              <rect
                x={x(day) - 24}
                width={48}
                y={1}
                height={165}
                rx={9}
                fill="var(--gold)"
                opacity=".13"
              />
            )}
            <path d={'M0 120 H' + width} stroke="var(--line)" />
            <polyline
              points={prices.map((v, i) => x(i) + ',' + y(v)).join(' ')}
              fill="none"
              stroke="var(--active)"
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
            {prices.map((v, i) => (
              <g
                key={i}
                transform={'translate(' + x(i) + ',0)'}
                fill={i === day ? 'var(--gold)' : 'currentColor'}
              >
                <circle cy={y(v)} r={i === day ? 6 : 4} />
                <text y={y(v) - 13}>{v}</text>
                <text y={139} fill="var(--muted)">
                  D{i + 1}
                </text>
                <text
                  y={158}
                  fill={
                    moves[i] === 'Buy'
                      ? 'var(--active)'
                      : moves[i] === 'Sell'
                        ? 'var(--good)'
                        : 'var(--muted)'
                  }
                >
                  {moves[i]}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}
      <div aria-live="polite">
        <b>
          {done ? 'Market closed' : 'Day ' + (day + 1) + ' · Price ' + prices[day]} · {state}
          {holding ? ' at ' + buy : ''}
        </b>
        <p>
          {sales} completed · {cap === Infinity ? 'Unlimited' : cap - sales + ' remaining'} · Realized
          profit {profit}
          {id === 'stock' ? ' · Fee ' + fee : ''}
        </p>
      </div>
      {!done && (
        <>
          <div className="dpRow">
            {allowed.map((m) => (
              <button className="dpHot" aria-label={m} key={m} onClick={() => record([...moves, m])}>
                {m} → {next(m)}
              </button>
            ))}
          </div>
          <p>
            {resting
              ? 'Yesterday’s sale blocks buying today. Rest once to become ready.'
              : sales === cap
                ? 'No trades remain. Skip the remaining days.'
                : day === prices.length - 1
                  ? holding
                    ? 'Sell to finish empty. Holding through close leaves an unfinished trade.'
                    : 'There is no later day to sell.'
                  : 'Choose a transition to advance by one day.'}
          </p>
        </>
      )}
      <div className="dpRow">
        <button disabled={!day} onClick={() => record(moves.slice(0, -1))}>
          Undo day
        </button>
        <button disabled={!day} onClick={() => record([])}>
          Try again
        </button>
        {!done && (
          <button
            onClick={() =>
              record([
                ...moves,
                ...Array.from({ length: prices.length - day }, (_, i): Move =>
                  holding ? 'Hold' : resting && !i ? 'Rest' : 'Skip',
                ),
              ])
            }
          >
            Wait to close
          </button>
        )}
        {done && !holding && (
          <button className="dpHot" onClick={() => reveal(true)}>
            Compare profit
          </button>
        )}
      </div>
      {done && holding && <p>Unfinished trade. Undo a day and sell to compare profits.</p>}
      {compare && (
        <p role="status">
          Optimal profit {answer} ·{' '}
          {profit === answer
            ? 'You matched the optimum.'
            : 'Gap ' + (answer - profit) + '. Follow the highlighted decisions at the end of the table.'}
        </p>
      )}
      <details>
        <summary>When can I take every rise?</summary>
        <p>
          With unlimited free trades, a run from 2 to 5 to 7 earns (5−2)+(7−5) = 7−2. Hold across the two
          rises and skip declines. Every trade is a sum of daily changes, so no strategy can earn more.
        </p>
        <p>
          {id === 'cooldown'
            ? 'On [1,2,3,0,2] a sale at 3 forces you to miss 0. Try selling a day earlier.'
            : id === 'stock-k'
              ? 'On [1,3,2,8] with one trade, selling at 3 uses up your chance. Holding to 8 earns 7.'
              : 'On [1,4,3,6] with a fee of 2, selling twice earns 2. Paying once earns 3.'}
        </p>
      </details>
    </>
  )
}
