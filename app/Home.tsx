import { SprintCard } from './Sprint'
import { useState } from 'react'
import {
  ArrowRight,
  ArrowLeftRight,
  ChevronRight,
  CodeXml,
  Play,
  RotateCcw,
  Maximize2,
  Minimize2,
  Lightbulb,
  Check,
  Crosshair,
  Layers3,
  BrainCircuit,
  Route,
  Star,
} from 'lucide-react'
import { catalog } from '../lib/catalog'
import { practice } from '../lib/client'
import type { Shared } from './Arena'
const demo = `function solve(nums) {
  let left = 0, right = nums.length - 1;
  while (left < right) {
    [nums[left], nums[right]] = [nums[right], nums[left]];
    left++;
    right--;
  }
  return nums;
}`
export function Trace() {
  const [raw, set] = useState('1,2,3,4,5'),
    [step, move] = useState(0)
  const nums = raw.split(',').map(Number)
  if (nums.length > 9 || nums.some((n) => !Number.isInteger(n) || Math.abs(n) > 99))
    return (
      <>
        <input
          aria-label="Array"
          value={raw}
          onChange={(e) => {
            set(e.target.value)
            move(0)
          }}
        />{' '}
        Enter 1–9 values from -99 to 99.
      </>
    )
  const end = nums.length - 1
  for (let i = 0; i < step; i++) [nums[i], nums[end - i]] = [nums[end - i], nums[i]]
  const done = step >= Math.floor(nums.length / 2)
  return (
    <div>
      <div className="array">
        {nums.map((n, i) => (
          <span key={i} className={!done && (i === step || i === end - step) ? 'pointer' : ''}>
            {n}
          </span>
        ))}
      </div>
      <div className="row">
        <button onClick={() => move(done ? 0 : step + 1)}>
          {done ? <RotateCcw /> : <ArrowLeftRight />}
          {done ? 'Reset' : 'Swap pair'}
        </button>
        <small>{done ? 'Reversed' : `left = ${step} · right = ${end - step}`}</small>
      </div>
      <details>
        <summary>Change input</summary>
        <input
          aria-label="Array"
          value={raw}
          onChange={(e) => {
            set(e.target.value)
            move(0)
          }}
        />
      </details>
    </div>
  )
}
function Demo() {
  const [level, choose] = useState(1),
    [code, write] = useState(demo.replace('left < right', '___')),
    [result, show] = useState(''),
    [full, toggle] = useState(false)
  function select(i: number) {
    choose(i)
    show('')
    write(
      [demo, demo.replace('left < right', '___'), 'function solve(nums) {\n  // Your solution\n}'][i],
    )
  }
  async function run() {
    try {
      show('Running…')
      const cases = catalog[2].cases
      const out = await practice(code, cases)
      show(
        out.every((x, i) => JSON.stringify(x) === JSON.stringify(cases[i][1]))
          ? '✓ 2/2 tests passed · ' + JSON.stringify(out[0])
          : 'Try again · Received ' + JSON.stringify(out),
      )
    } catch (e) {
      show(code.includes('___') ? 'Replace ___ with a loop condition.' : String(e))
    }
  }
  return (
    <section id="demo" className={'demo panel ' + (full ? 'full' : '')}>
      <div className="demoHead row">
        <div className="row strong">
          <CodeXml />
          Coding Gym
        </div>
        <div className="tabs">
          {['Understand', 'Fill the gaps', 'Blank editor'].map((x, i) => (
            <button className={level === i ? 'active' : ''} key={x} onClick={() => select(i)}>
              <span>{i + 1}</span>
              {x}
            </button>
          ))}
        </div>
        <button aria-label="Expand challenge" onClick={() => toggle(!full)}>
          {full ? <Minimize2 /> : <Maximize2 />}
        </button>
      </div>
      <div className="demoBody">
        <div className="pad">
          <div className="row">
            <h2>Reverse an Array</h2>
            <small className="easy">Easy</small>
          </div>
          <p>
            {
              [
                'Swap the two outer values, then move both pointers inward. Try it below.',
                'Fill in the missing loop condition to reverse the array in place.',
                'Implement solve(nums) to return the array in reverse order.',
              ][level]
            }
          </p>
          {level === 0 ? (
            <>
              <Trace />
              <a href="/visualizer/reverse-array">
                Watch the animation <ArrowRight />
              </a>
            </>
          ) : (
            <>
              <div className="array">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </div>
              <p className="mono">Output &nbsp; [5, 4, 3, 2, 1]</p>
              {level === 1 && (
                <details>
                  <summary>
                    <Lightbulb /> Need a hint?
                  </summary>
                  Keep swapping while left is smaller than right.
                </details>
              )}
            </>
          )}
        </div>
        <div className="demoCode">
          <div className="between">
            <b className="mono">
              <span className="js">JS</span> solution.js
            </b>
            <div className="row">
              <button aria-label="Reset example" onClick={() => select(level)}>
                <RotateCcw />
              </button>
              <button className="run" onClick={run}>
                <Play fill="currentColor" /> Run code
              </button>
            </div>
          </div>
          <div className="source">
            <pre aria-hidden>
              {code.split('\n').map((line, i) => (
                <div key={i}>
                  <em>{i + 1}</em>
                  {line
                    .split(/(\b(?:function|let|while|return|solve|\d+)\b|___|\/\/.*)/g)
                    .map((x, j) => (
                      <span
                        key={j}
                        className={x === '___' ? 'gap' : x === 'solve' ? 'fn' : j % 2 ? 'kw' : ''}
                      >
                        {x}
                      </span>
                    ))}
                  {'\n'}
                </div>
              ))}
            </pre>
            <textarea
              aria-label="JavaScript challenge"
              spellCheck={false}
              wrap="off"
              value={code}
              onChange={(e) => write(e.target.value)}
              onScroll={(e) => {
                const pre = e.currentTarget.previousElementSibling!
                pre.scrollTop = e.currentTarget.scrollTop
                pre.scrollLeft = e.currentTarget.scrollLeft
              }}
            />
          </div>
          <div role="status">{result}</div>
        </div>
      </div>
    </section>
  )
}
export function Home({ s, save }: Shared) {
  const [answer, set] = useState('')
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="eyebrow">
            <svg viewBox="0 0 32 32" width="22" fill="currentColor">
              <path d="M2 2h6v3h3v3h3v3h3v3h3v3h3v-3h3v4h-3v3h3v3h4v6h-6v-4h-3v-3h-3v3h-4v-3h3v-3h-3v-3h-3v-3H8v-3H5V8H2zm22 0h6v6h-3v3h-3v3h-3v-3h-3V8h3V5h3zM5 14h3v3h3v3H8v3H5v3H2v-6h3v-2H2v-4z" />
            </svg>
            Interactive DSA training
          </div>
          <h1>
            You understand
            <br />
            the solution.
            <br />
            <span>But can you code it?</span>
          </h1>
          <p>
            Start with a short puzzle, watch the algorithm run, then build it yourself. Practice 50
            coding problems across 11 topics, from arrays to dynamic programming.
          </p>
          <div className="row ctas">
            <a className="primary" href="/onboarding">
              Start Training — Free <ArrowRight />
            </a>
            <a className="secondary" href="#demo">
              <Play />
              Try the Coding Gym
            </a>
          </div>
        </div>
      </section>
      <main className="wrap landing">
        <SprintCard s={s} />
        <Demo />
        <section id="explore">
          <div className="eyebrow">The training path</div>
          <h2>Close the gap between watching and coding.</h2>
          <div className="grid">
            {[
              [
                Crosshair,
                'Recognize the clues',
                'Choose a strategy before seeing the solution.',
                'pattern-radar',
              ],
              [Layers3, 'Build the logic', 'Order the steps and fill the missing code.', 'coding-gym'],
              [
                BrainCircuit,
                'Recall it later',
                'Revisit past mistakes in a blank editor on a personalized schedule.',
                'revision',
              ],
            ].map(([Icon, t, desc, url]) => (
              <a key={String(t)} href={'/' + url}>
                <Icon />
                <h3>{String(t)}</h3>
                <p>{String(desc)}</p>
              </a>
            ))}
          </div>
        </section>
        <section className="grid pair">
          <article className="panel pad">
            <Crosshair />
            <h2>Spot the pattern</h2>
            <p>Find a pair with a target sum in a sorted array using constant extra space.</p>
            {['Two pointers', 'Hash map'].map((x) => (
              <button key={x} className="secondary" onClick={() => set(x)}>
                {x}
              </button>
            ))}
            <p>
              {answer &&
                (answer === 'Two pointers'
                  ? 'Correct. Move the lower end up when the sum is small, or the higher end down when it’s large.'
                  : 'A map can work, but storing previous numbers takes extra space.')}
            </p>
          </article>
          <article className="panel pad">
            <Route />
            <h2>Your first training week</h2>
            <p>
              Start with arrays and progress to trees, graphs and dynamic programming across{' '}
              {catalog.length} problems. Set a daily target and return for scheduled reviews.
            </p>
            <a href="/roadmap">
              See the roadmap <ArrowRight />
            </a>
          </article>
        </section>
        <section className="grid pair">
          <article>
            <Star />
            <h2>Track recall, earn XP</h2>
            <p>
              See your streak, independent solves and seven-day re-solve rate. Interview scoring and
              simulations are planned for a later release.
            </p>
            <a href="/dashboard">
              My dashboard <ChevronRight />
            </a>
          </article>
          <article>
            <h2>Choose your theme</h2>
            <Themes s={s} save={save} />
          </article>
        </section>
        <section id="community">
          <h2>Arise Community</h2>
          <p>Practice the daily problem and compare approaches with your study group.</p>
          <a href="/daily-challenge">
            Today’s challenge <ArrowRight />
          </a>
          {process.env.NEXT_PUBLIC_WHATSAPP_URL && (
            <a className="secondary" href={process.env.NEXT_PUBLIC_WHATSAPP_URL}>
              Join on WhatsApp
            </a>
          )}
        </section>
        <section id="pricing">
          <h2>Free during beta</h2>
          <p>
            All current lessons and local practice are free. Verified Java runs depend on sandbox
            capacity. Optional Pro is planned at ₹149/month or ₹1,199/year. No billing is active.
          </p>
        </section>
        <section>
          <h2>Frequently asked questions</h2>
          {[
            [
              'Do I need an account?',
              'Guest progress stays in this browser. Sign in on a configured installation for account sync.',
            ],
            [
              'Can I start from scratch?',
              'Yes. Choose Understand, follow the guided stages, then try the Blank editor.',
            ],
            [
              'Which languages work?',
              'Practice JavaScript in your browser. Local development also supports Java 23 with the browser runtime installed. Verified Java submissions require a connected judge.',
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
          <a className="primary" href="/onboarding">
            Start Training — Free <ArrowRight />
          </a>
        </section>
      </main>
    </>
  )
}
export function Themes({ s, save }: Pick<Shared, 's' | 'save'>) {
  return (
    <div className="row wraprow">
      {['Deep Space', 'Arise Original', 'Minimal Light'].map((v, i) => (
        <button
          key={v}
          className="secondary"
          onClick={() => save({ ...s, prefs: { ...s.prefs, theme: v } })}
        >
          <i style={{ background: ['#a78bfa', '#ff9f1c', '#fff'][i] }} />
          {v}
          {(s.prefs.theme || 'Deep Space') === v && <Check />}
        </button>
      ))}
    </div>
  )
}
