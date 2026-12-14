import { useState } from 'react'
import type { Topic } from '../../lib/dp/course'
import { run } from '../../lib/dp/engine'
export function Primer({ p }: { p: Topic }) {
  const [picked, choose] = useState('')
  const a = p.examples[0]
  const answer = run(p, a).answer
  const questions = [
    [
      'A function is a recipe with named inputs and a returned result. A recursive function follows the same recipe on a smaller input. To compute 4!, pause 4 × F(3), then ask F(3) for its answer. The stack remembers every unfinished multiplication.',
      'If F(2) returns 2, what does the waiting F(3) return?',
      '6',
      '2',
      '24',
      'The caller resumes at 3 × 2. Each call owns its own argument. The base case F(0) ends the chain.',
    ],
    [
      'Dynamic programming saves answers to smaller questions. A state is the smallest description you need to ask that question again. Memoization saves an answer the first time recursion needs it. Tabulation fills a table in dependency order.',
      'Two routes reach step 4. If the only rule is to jump one or two steps, what determines the possible remaining routes?',
      'The current step and fixed destination',
      'The order of earlier jumps',
      'The number of function calls',
      'The future does not depend on how you got here. If jumps could not repeat, the last jump would become part of the state.',
    ],
    [
      'One-dimensional DP puts an answer at each position or prefix length. Check what the index means before reading the array. The first i entries end at index i − 1.',
      'Which element ends a prefix of length 3?',
      'Index 2',
      'Index 3',
      'Index 1',
      'Array indices start at zero. A prefix length can include zero even when index −1 is invalid.',
    ],
    [
      'A grid cell needs a row and a column. Paths that arrive from above and from the left have distinct final moves. Counting adds their ways. Minimizing chooses the cheaper approach.',
      'How many routes enter an open top-row cell from above?',
      '0',
      '1',
      '2',
      'There is no row above. In a cost problem, exclude that move. A fake zero cost would create a shortcut.',
    ],
  ]
  const q = questions[p.module]
  return (
    <>
      <details open={p.module < 2} className="dpBox">
        <summary>Worked example · {p.title}</summary>
        <div className="dpCards">
          <div>
            <p>{p.task}</p>
            <code>
              {p.names.map((v, i) => v + ' = ' + JSON.stringify(a[i])).join('\n')}
              {'\n'}Output → {answer}
            </code>
            <p>{p.idea}</p>
          </div>
          {q ? (
            <div>
              <p>{q[0]}</p>
              <h3>{q[1]}</h3>
              <div className="dpRow">
                {[q[3], q[2], q[4]].map((x) => (
                  <button aria-pressed={x === picked} key={x} onClick={() => choose(x)}>
                    {x}
                  </button>
                ))}
              </div>
              {picked && (
                <p role="status">
                  {picked === q[2] ? 'Correct. ' : 'Try again. '}
                  {q[5]}
                </p>
              )}
            </div>
          ) : (
            <div>
              <h3>Why the recurrence works</h3>
              <p>
                {p.state}. {p.base}.
              </p>
              <p>
                Assume the smaller states already have the correct values. {p.formula}. {p.trap}
              </p>
              <p>{p.order}. Verify that each lookup is available before the write.</p>
            </div>
          )}
        </div>
      </details>
      <details className="dpBox">
        <summary>How to read the time and space bounds</summary>
        <p>
          Count reachable states, then count how many transitions each state examines. If the work
          varies, sum the individual costs. For n endpoints with i earlier candidates, 0 + 1 + … + (n −
          1) = n(n − 1)/2, so the scan is quadratic.
        </p>
        <p>
          Auxiliary space includes the table, pending calls and helper structures. It excludes the given
          input and required output. The lab also retains snapshots for replay. The stated cost describes
          the reference code.
        </p>
        <code>{p.cost}</code>
      </details>
    </>
  )
}
