import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Code2,
  Crosshair,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Target,
  X,
  Zap,
} from 'lucide-react'
import {
  patterns,
  groups,
  checks,
  transfer,
  needsReview,
  variations,
  questionOrder,
  patternId,
  optionsFor,
  done,
  missed,
  recordAnswer,
  type Pattern,
} from '../lib/patterns'
import { PatternGraph } from './PatternGraph'
import { credit } from '../lib/progress'
import { catalog } from '../lib/catalog'
import type { Shared } from './Arena'

function Walkthrough({ lesson }: { lesson: Pattern }) {
  const [index, move] = useState(0)
  const [playing, play] = useState(false)
  const id = patterns.indexOf(lesson)
  const last = lesson.frames.length - 1
  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => {
      if (index === last) play(false)
      else move(index + 1)
    }, 2600)
    return () => clearTimeout(t)
  }, [playing, index, last])
  const [cells, caption] = lesson.frames[index]
  return (
    <div className="radarDemo">
      <div className="between">
        <strong>Worked example</strong>
        <small>
          Step {index + 1} of {last + 1}
        </small>
      </div>
      <p>{lesson.example}</p>
      {id >= 13 && id <= 16 ? (
        <PatternGraph id={id} index={index} cells={cells} />
      ) : (
        <div className="demoCells" key={index}>
          {cells.split('|').map((v, i) => (
            <b key={i} className={v.startsWith('*') ? 'lit' : ''}>
              {v.replace(/^\*/, '')}
            </b>
          ))}
        </div>
      )}
      <p aria-live="polite">{caption}</p>
      <div className="row">
        <button
          aria-label="Previous step"
          disabled={!index}
          onClick={() => {
            play(false)
            move(index - 1)
          }}
        >
          <ArrowLeft />
        </button>
        <button
          onClick={() => {
            if (index === last) {
              move(0)
              play(true)
            } else play(!playing)
          }}
        >
          {index === last ? (
            <>
              <RotateCcw />
              Replay
            </>
          ) : playing ? (
            <>
              <Pause />
              Pause
            </>
          ) : (
            <>
              <Play />
              Play
            </>
          )}
        </button>
        <button
          aria-label="Next step"
          disabled={index === last}
          onClick={() => {
            play(false)
            move(index + 1)
          }}
        >
          <ArrowRight />
        </button>
      </div>
    </div>
  )
}

function Reasoning({ id }: { id: number }) {
  const lesson = patterns[id]
  const p = lesson.practice === undefined ? null : catalog[lesson.practice]
  return (
    <>
      <Walkthrough lesson={lesson} />
      <div className="radarDetails">
        <details>
          <summary>Why it works · interview explanation</summary>
          <p>{lesson.proof}</p>
          <p>{lesson.baseline}</p>
          <b>{lesson.cost}</b>
        </details>
        <details>
          <summary>When it breaks & common mistakes</summary>
          <p>{lesson.trap}</p>
        </details>
        <details>
          <summary>Compare the other approaches</summary>
          {lesson.others.map(([k, reason]) => (
            <div key={k}>
              <h4>{patterns[k].name}</h4>
              <p>{reason}</p>
            </div>
          ))}
        </details>
        <details>
          <summary>JavaScript template</summary>
          <p>Adapt this example to the input and output required by your problem.</p>
          <pre tabIndex={0}>{lesson.template}</pre>
        </details>
      </div>
      {p && (
        <a className="radarLink" href={'/pattern-radar/' + p.slug}>
          Related Gym exercise · {p.title}
          <ChevronRight />
        </a>
      )}
    </>
  )
}

function Drill({ s, save, n, next, last }: { n: number; next: () => void; last: boolean } & Shared) {
  const id = patternId(n)
  const lesson = patterns[id]
  const [hint, reveal] = useState(false)
  const [pick, choose] = useState<number | null>(null)
  const [judgment, judge] = useState<boolean | null>(null)
  const variation = n >= patterns.length
  const [clue, question, correct, reason] = variation
    ? transfer[id]
    : ([lesson.hint, ...checks[id]] as const)
  const [mistaken, flag] = useState(false)
  const right = pick === id
  const passed = judgment === correct
  const [already] = useState(() => done(s, n))
  return (
    <section className="panel drill">
      <div className="between wraprow">
        <div className="eyebrow">
          <Crosshair />
          {variation ? 'Mixed variation' : groups.find((g) => g.ids.includes(id))?.title}
        </div>
        <small>
          {already ? (
            'Practice again'
          ) : (
            <>
              <Zap />
              10 practice XP
            </>
          )}
        </small>
      </div>
      <h2>{variation ? 'What would you use?' : lesson.title}</h2>
      <p className="radarPrompt">{variation ? lesson.variation : lesson.prompt}</p>
      <button className="clue" aria-expanded={hint} onClick={() => reveal(!hint)}>
        <Lightbulb />
        {hint ? 'Hide clue' : 'Show a clue'}
      </button>
      {hint && <p className="radarHint">{clue}</p>}
      <h3>1. Which approach fits best?</h3>
      <div className="radarChoices">
        {optionsFor(n).map((k, i) => (
          <button
            key={k}
            disabled={right}
            aria-pressed={pick === k}
            className={pick === k ? (right ? 'good' : 'miss') : ''}
            onClick={() => {
              choose(k)
              if (k !== id) {
                flag(true)
                save(recordAnswer(s, n, false, false))
              }
            }}
          >
            <span>{pick === k ? right ? <Check /> : <X /> : 'ABC'[i]}</span>
            <div>
              <b>{patterns[k].name}</b>
              <small>{patterns[k].idea}</small>
            </div>
          </button>
        ))}
      </div>
      {pick !== null && (
        <div role="status" className={'radarResult ' + (right ? 'good' : 'miss')}>
          <b>{right ? 'That fits.' : 'Try another approach.'}</b>{' '}
          {right ? lesson.baseline : lesson.others.find(([k]) => k === pick)?.[1]}
        </div>
      )}
      {right && (
        <>
          <h3>2. Test the reasoning</h3>
          <p>{question}</p>
          <div className="radarChoices binary">
            {[true, false].map((x) => (
              <button
                key={String(x)}
                disabled={passed}
                aria-pressed={judgment === x}
                className={judgment === x ? (passed ? 'good' : 'miss') : ''}
                onClick={() => {
                  judge(x)
                  if (x !== correct) flag(true)
                  save(
                    already && !mistaken && x === correct && needsReview(s, n)
                      ? credit(s, 'radar-reviewed-' + n, 0)
                      : recordAnswer(s, n, x === correct, true),
                  )
                }}
              >
                {x ? 'Yes' : 'No'}
              </button>
            ))}
          </div>
          {judgment !== null && (
            <div role="status" className={'radarResult ' + (passed ? 'good' : 'miss')}>
              <b>
                {passed
                  ? already
                    ? 'Correct again.'
                    : 'Correct · +10 practice XP.'
                  : 'Think it through again.'}
              </b>{' '}
              {reason}
            </div>
          )}
          {variation && <p className="radarHint">Same pattern, different setting · {lesson.prompt}</p>}
          <Reasoning id={id} />
          {passed && (
            <button className="primary" onClick={next}>
              {last ? 'See results' : 'Next challenge'}
              <ArrowRight />
            </button>
          )}
        </>
      )}
    </section>
  )
}

const modes = ['Trainer', 'Pattern library', 'Gym problems']
export default function Radar({ s, save, children }: Shared & { children: ReactNode }) {
  const [mode, change] = useState(0)
  const [query, search] = useState('')
  const [selected, select] = useState<number | null>(null)
  const [deck, setDeck] = useState(() => questionOrder.filter((k) => !done(s, k)))
  const [position, move] = useState(0)
  const [round, restart] = useState(0)
  const start = useRef<HTMLDivElement>(null)
  const n = deck[position]
  const completed = questionOrder.filter((k) => done(s, k))
  const retries = questionOrder.filter((k) => needsReview(s, k))
  const clean = completed.filter((k) => !missed(s, k)).length
  function top() {
    start.current?.scrollIntoView({ block: 'start' })
  }
  function begin(ids: number[]) {
    setDeck(ids)
    move(0)
    restart((x) => x + 1)
    change(0)
    top()
  }
  const matches = patterns
    .map((p, i) => ({ ...p, i }))
    .filter((p) =>
      [
        p.name,
        p.title,
        p.idea,
        p.prompt,
        p.hint,
        p.trap,
        p.variation,
        (
          {
            5: 'floyd',
            9: 'hashmap',
            11: 'dp',
            13: 'bfs graph',
            14: 'graph shortest path',
            15: 'graph kahn',
            16: 'graph dsu union find',
            17: 'prefix tree',
            19: 'priority queue',
          } as Record<number, string>
        )[p.i],
      ]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
    )
  return (
    <div className="radar" ref={start}>
      <div className="between wraprow">
        <div>
          <div className="eyebrow">
            <Target />
            Pattern recognition
          </div>
          <h1>Pattern Radar</h1>
        </div>
        <div className="levels">
          {modes.map((m, i) => (
            <button
              key={m}
              aria-pressed={mode === i}
              className={mode === i ? 'active' : ''}
              onClick={() => {
                change(i)
                select(null)
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      {mode === 2 ? (
        children
      ) : mode === 1 ? (
        <>
          {selected === null ? (
            <>
              <div className="between wraprow radarSearch">
                <p>Start with the clues. Check the conditions before choosing a pattern.</p>
                <label>
                  <Search />
                  <input
                    aria-label="Search patterns"
                    placeholder="Try graph, sum, sorted…"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                </label>
              </div>
              <div className="patternShelf">
                {matches.map((p) => (
                  <button
                    className="panel"
                    key={p.i}
                    onClick={() => {
                      select(p.i)
                      top()
                    }}
                  >
                    <small>
                      {groups.find((g) => g.ids.includes(p.i))?.title}
                      {done(s, p.i) && <Check />}
                    </small>
                    <strong>
                      {p.name}
                      <ChevronRight />
                    </strong>
                    <p>{p.idea}</p>
                  </button>
                ))}
              </div>
              {!matches.length && <p>No matching patterns. Try a different clue.</p>}
            </>
          ) : (
            <section className="panel drill reader">
              <button onClick={() => select(null)}>
                <ArrowLeft />
                All patterns
              </button>
              <h2>{patterns[selected].name}</h2>
              <p>{patterns[selected].idea}</p>
              <p className="radarHint">{patterns[selected].prompt}</p>
              <p>{patterns[selected].hint}</p>
              <Reasoning key={selected} id={selected} />
              <button className="primary" onClick={() => begin([selected])}>
                Try this challenge <ArrowRight />
              </button>
            </section>
          )}
        </>
      ) : (
        <div className="radarLayout">
          {n === undefined ? (
            <section className="panel drill">
              <div className="eyebrow">
                <ShieldCheck />
                Set complete
              </div>
              <h2>
                {completed.length} of {questionOrder.length} challenges solved
              </h2>
              <p>
                You answered both questions without a miss on {clean} challenges. Try a new scenario to
                check whether the idea transfers.
              </p>
              {completed.length < questionOrder.length && (
                <button
                  className="primary"
                  onClick={() => begin(questionOrder.filter((k) => !done(s, k)))}
                >
                  Continue training <ArrowRight />
                </button>
              )}
              <button className="secondary" onClick={() => begin(questionOrder)}>
                Practice all again
              </button>
            </section>
          ) : (
            <Drill
              key={round + '-' + position}
              s={s}
              save={save}
              n={n}
              last={position === deck.length - 1}
              next={() => {
                move(position + 1)
                top()
              }}
            />
          )}
          <aside>
            <section className="panel radarProgress">
              <div className="between">
                <strong>Your progress</strong>
                <small>
                  {completed.length} / {questionOrder.length}
                </small>
              </div>
              <progress value={completed.length} max={questionOrder.length} />
              <small>
                {clean} solved without a miss · {retries.length} to revisit
              </small>
              <h3>Choose a practice set</h3>
              {[...groups, { title: 'Mixed variations', ids: variations }].map((g) => (
                <button
                  key={g.title}
                  aria-pressed={g.ids.includes(n)}
                  onClick={() => {
                    const todo = g.ids.filter((k) => !done(s, k))
                    begin(todo.length ? todo : g.ids)
                  }}
                >
                  {g.title}
                  <small>
                    {g.ids.filter((k) => done(s, k)).length} / {g.ids.length} <ChevronRight />
                  </small>
                </button>
              ))}
              <button disabled={!retries.length} onClick={() => begin(retries)}>
                <RotateCcw />
                Review mistakes <small>{retries.length}</small>
              </button>
              {!!retries.length && (
                <small>Retry both questions correctly in one visit to clear a mistake.</small>
              )}
            </section>
            <section className="radarCoach">
              <div className="eyebrow">
                <BookOpen />
                How to reason
              </div>
              <ol>
                <li>What does the answer need to contain?</li>
                <li>What input rule lets you skip work?</li>
                <li>What example would break that rule?</li>
              </ol>
              <button onClick={() => change(2)}>
                <Code2 />
                Practice in the Gym <ArrowRight />
              </button>
            </section>
          </aside>
        </div>
      )}
    </div>
  )
}
