import { useState, useRef, useEffect } from 'react'
import {
  ArrowRight,
  Check,
  Lightbulb,
  MountainSnow,
  Undo2,
  Flag,
  Footprints,
  Compass,
  ChevronRight,
  RotateCcw,
  CodeXml,
  Route,
  Star,
} from 'lucide-react'
import { catalog, topics } from '../lib/catalog'
import type { Shared } from './Arena'
import {
  advanceRun,
  duePuzzles,
  gradeNames,
  gradeRun,
  newRun,
  puzzle,
  readRun,
  sprintProblems,
  sprintWeek,
  sprintMemory,
  sprintReport,
  storeRun,
  type Puzzle,
  type Run,
} from '../lib/sprint'
import { dateKey } from '../lib/revision'
import type { State } from '../lib/progress'

function Climber() {
  return (
    <svg className="climber" viewBox="0 0 58 70" aria-hidden="true">
      <ellipse cx="31" cy="64" rx="22" ry="4" fill="#08061788" />
      <path d="M27 31 Q9 32 2 53 L16 49 11 59 41 52Z" fill="#8652ff" stroke="#25104f" strokeWidth="2" />
      <path d="M24 50 20 62H29L33 51 36 62H46L41 49" fill="#332357" stroke="#15112a" strokeWidth="3" />
      <path d="M23 32 17 54Q30 60 46 52L39 32Z" fill="#5339ac" stroke="#17152c" strokeWidth="2" />
      <path
        d="M15 32Q10 17 32 3Q51 9 51 31L44 39H22Z"
        fill="#a884ff"
        stroke="#281654"
        strokeWidth="2.5"
      />
      <path d="M20 31Q22 18 36 15Q48 22 48 32Q36 43 20 31" fill="#15112e" />
      <path d="M30 25v5m10-5v5" stroke="#96fff3" strokeLinecap="round" strokeWidth="3" />
      <path d="M20 35Q38 41 46 35L42 42Q25 46 20 35" fill="#ffcb5b" />
      <path d="M47 61 51 23" stroke="#ffcb5b" strokeWidth="3" strokeLinecap="round" />
      <path d="M51 13 56 21 51 27 46 21Z" fill="#81ffe3" stroke="white" />
    </svg>
  )
}
function Trail({ total, done }: { total: number; done: number }) {
  const point = (i: number) => ({ x: 9 + (i / total) * 82, y: 78 - (i / total) * 36 + (i % 2 ? -8 : 0) })
  const points = Array.from({ length: total + 1 }, (_, i) => point(i))
  const path = points.map((p) => p.x + ',' + p.y)
  return (
    <div className="summitTrail" role="img" aria-label={done + ' of ' + total + ' checkpoints reached'}>
      <svg className="summitPath" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline
          points={path.join(' ')}
          fill="none"
          stroke="#f8eeffae"
          strokeWidth="3"
          vectorEffect="non-scaling-stroke"
          strokeDasharray="5 7"
        />
        <polyline
          points={path.slice(0, done + 1).join(' ')}
          fill="none"
          stroke="#70ffdb"
          strokeWidth="4"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {points.map(({ x, y }, i) => (
        <span className={i <= done ? 'reached' : ''} key={i} style={{ left: x + '%', top: y + '%' }}>
          {i <= done ? <Check /> : i === total ? <Flag /> : i}
        </span>
      ))}
      <div className="summitWalker" style={{ left: point(done).x + '%', top: point(done).y + '%' }}>
        <Climber />
      </div>
    </div>
  )
}

export function SprintCard({ s }: { s: State }) {
  const r = readRun(s)
  const active = r && r.i < r.deck.length
  const recent = !!s.events['summit-' + dateKey(Date.now())]
  const due = duePuzzles(s, Date.now()).length
  return (
    <a className="sprintCard" href="/sprint">
      <Climber />
      <div>
        <strong>Summit Sprint</strong>
        <small>
          {active
            ? 'Continue at puzzle ' + (r.i + 1) + ' of ' + r.deck.length
            : recent && r
              ? 'Today’s climb complete · See your recap'
              : due
                ? due + ' ready for review · Start a fresh climb'
                : 'Climb with 3 or 5 hands-on DSA puzzles. No timer.'}
        </small>
      </div>
      <ArrowRight />
    </a>
  )
}

function Week({ s, save }: Shared) {
  const days = sprintWeek(s, Date.now()),
    n = days.filter((d) => d.done).length
  const goal = Number(s.prefs.summitGoal) || 3
  return (
    <section className="sprintWeek panel">
      <div className="between">
        <strong>Last 7 days</strong>
        <label>
          Goal{' '}
          <select
            aria-label="Sprint days per week"
            value={goal}
            onChange={(e) => save({ ...s, prefs: { ...s.prefs, summitGoal: e.target.value } })}
          >
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'day' : 'days'}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="sprintDays">
        {days.map((d, i) => (
          <span
            key={d.key}
            className={d.done ? 'done' : ''}
            aria-label={d.label + (d.done ? ' complete' : ' no sprint')}
          >
            <span>{d.done ? <Check /> : i === 6 ? <Star /> : '·'}</span>
            {d.label}
          </span>
        ))}
      </div>
      <p>
        {n >= goal ? 'Goal reached. ' : ''}
        {n} of {goal} sprint days · Any days count.
      </p>
    </section>
  )
}

function Tiles({ q, r, update }: { q: Puzzle; r: Run; update: (r: Run) => void }) {
  const graded = r.grades.length > r.i
  const xy =
    q.layout === 'tree'
      ? [
          [55, 13],
          [31, 50],
          [79, 50],
          [13, 87],
          [49, 87],
        ]
      : [
          [50, 13],
          [20, 49],
          [80, 49],
          [20, 87],
          [80, 87],
        ]
  const [cursor, seek] = useState<number | null>(null)
  useEffect(() => {
    if (cursor === null) return
    const timer = setTimeout(() => seek(cursor + 1 < r.picks.length ? cursor + 1 : null), 850)
    return () => clearTimeout(timer)
  }, [cursor, r.picks.length])
  const lines = q.layout === 'code'
  const full = r.picks.length === q.answer.length
  return (
    <>
      <div className={'sprintTiles ' + (q.layout || '')}>
        {q.edges && (
          <>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {q.edges.map(([a, b]) => (
                <line
                  key={a + ':' + b}
                  x1={xy[a][0]}
                  y1={xy[a][1]}
                  x2={xy[b][0]}
                  y2={xy[b][1]}
                  stroke="var(--sub)"
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
            <span className="sprintReader">
              {q.edges
                .map(
                  ([a, b]) =>
                    q.labels[a] +
                    (q.layout === 'tree'
                      ? b % 2
                        ? ' left child '
                        : ' right child '
                      : ' connects to ') +
                    q.labels[b],
                )
                .join('. ')}
            </span>
          </>
        )}
        {q.labels.map((v, i) => {
          const pos = r.picks.indexOf(i)
          return (
            <button
              key={i}
              aria-label={'Tile ' + (i + 1) + ', ' + v + (pos < 0 ? '' : ', choice ' + (pos + 1))}
              aria-pressed={pos >= 0}
              data-playing={cursor === pos || undefined}
              disabled={graded || (full && pos === -1)}
              style={q.edges ? { left: xy[i][0] + '%', top: xy[i][1] + '%' } : undefined}
              onClick={() =>
                update({ ...r, picks: pos < 0 ? [...r.picks, i] : r.picks.filter((x) => x !== i) })
              }
            >
              {lines ? <code>{v}</code> : v}
              {pos >= 0 && <b>{pos + 1}</b>}
            </button>
          )
        })}
      </div>
      <div className="sprintAnswer">
        <div className="between">
          <small>
            {graded ? 'Solution' : 'Your moves'} · {r.picks.length} / {q.answer.length}
          </small>
          {graded && (
            <button onClick={() => seek(cursor === null ? 0 : null)}>
              <RotateCcw />
              {cursor === null ? 'Replay moves' : 'Stop replay'}
            </button>
          )}
          {!graded && (
            <button
              disabled={!r.picks.length}
              onClick={() => update({ ...r, picks: r.picks.slice(0, -1) })}
            >
              <Undo2 /> Undo
            </button>
          )}
        </div>
        <div className={lines ? 'orderedCode' : 'orderedTiles'} aria-live="polite">
          {q.answer.map((_, i) => {
            const value = q.labels[r.picks[i]]
            return (
              <code
                key={i + ':' + value}
                className={value === undefined ? 'empty' : ''}
                data-playing={cursor === i || undefined}
              >
                {value ?? (lines ? '…' : i + 1)}
              </code>
            )
          })}
        </div>
      </div>
    </>
  )
}

function Lobby({ s, save, start }: { start: (r: Run) => void } & Shared) {
  const [size, setSize] = useState<3 | 5>(3),
    [focus, choose] = useState(-1)
  const due = duePuzzles(s, Date.now()).length
  const [code, setCode] = useState(false)
  return (
    <div className="sprintGrid">
      <section className="panel sprintIntro">
        <div className="eyebrow">
          <Compass />
          Choose your climb
        </div>
        <h2 data-stop tabIndex={-1}>
          How far today?
        </h2>
        <p>
          Make moves on a live board and piece together algorithms. Take a hint or pause at any time.
        </p>
        <div className="sprintSizes">
          {([3, 5] as const).map((n) => (
            <button key={n} aria-pressed={size === n} onClick={() => setSize(n)}>
              <Footprints />
              {n} puzzles<small>{n === 3 ? 'Short trail' : 'Long trail'}</small>
            </button>
          ))}
        </div>
        <label>
          Start with
          <select aria-label="Opening topic" value={focus} onChange={(e) => choose(+e.target.value)}>
            <option value={-1}>Personalized mix</option>
            {topics.map((t, i) => (
              <option value={i} key={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        {focus >= 0 && (
          <label className="sprintFormat">
            <input type="checkbox" checked={code} onChange={(e) => setCode(e.target.checked)} />
            Start with shuffled pseudocode
          </label>
        )}
        <p>
          {due ? due + ' puzzles ready for recall. ' : ''}The remaining stops mix topics, prioritizing
          reviews and previous mistakes.
        </p>
        <button
          className="primary"
          onClick={() =>
            start(newRun(s, size, focus >= 0 && code ? focus + topics.length : focus, Date.now()))
          }
        >
          Start sprint <ArrowRight />
        </button>
      </section>
      <aside>
        <Week s={s} save={save} />
        <section className="panel sprintInfo">
          <h3>How scoring works</h3>
          <p>
            Earn 10 practice XP once per day by finishing a sprint and solving at least one puzzle
            without revealing the answer. Hints are welcome.
          </p>
          <p>Assisted puzzles return for review sooner. Coding progress stays separate.</p>
        </section>
      </aside>
    </div>
  )
}

export default function Sprint({ s, save }: Shared) {
  const run = readRun(s),
    [fresh, plan] = useState(false)
  const today = dateKey(Date.now())
  const r = fresh || (run && run.i === run.deck.length && !s.events['summit-' + today]) ? null : run
  const id = r?.deck[r.i],
    complete = !!r && r.i === r.deck.length
  const q = id === undefined || !r ? null : puzzle(id, r.seed)
  const graded = !!r && r.grades.length > r.i
  const [confirm, ask] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const feedback = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (graded || r?.help) feedback.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [graded, r?.help, r?.wrongAt])
  const prev = useRef(r?.i)
  useEffect(() => {
    if (prev.current !== r?.i) {
      const h = root.current?.querySelector<HTMLElement>('[data-stop]')
      h?.focus({ preventScroll: true })
      root.current?.scrollIntoView({ behavior: 'instant', block: 'start' })
      prev.current = r?.i
    }
  }, [r?.i])
  const update = (next: Run) => save(storeRun(s, next))
  return (
    <div ref={root} className="summit">
      <div className="between">
        <div className="eyebrow">
          <MountainSnow />
          Interactive practice
        </div>
        <a href="/dashboard">
          {q ? 'Save & exit' : 'Dashboard'} <ArrowRight />
        </a>
      </div>
      <h1>Summit Sprint</h1>
      {!r ? (
        <Lobby
          s={s}
          save={save}
          start={(next) => {
            update(next)
            plan(false)
          }}
        />
      ) : (
        <>
          <Trail total={r.deck.length} done={r.grades.length} />
          {complete ? (
            <section className="panel summitRecap">
              <div className="eyebrow">
                <Flag />
                Trail complete
              </div>
              <h2 data-stop tabIndex={-1}>
                {r.grades.split('I').length - 1} of {r.deck.length} solved independently
              </h2>
              <p>
                {s.events['reward-summit-' + today]?.xp
                  ? 'Today’s sprint reward earned · +10 practice XP. '
                  : ''}
                You can stop here. Select a topic below to put it into code.
              </p>
              {r.deck.map((slot, i) => {
                const topic = slot % topics.length,
                  problem = catalog[sprintProblems[topic]]
                return (
                  <a key={slot} href={'/coding-gym/' + problem.slug}>
                    <span>
                      {puzzle(slot, r.seed).title}
                      <small>
                        {topics[topic]} · {reviewLabel(sprintMemory(s, slot).due)}
                      </small>
                    </span>
                    <span>
                      {gradeNames[r.grades[i]]}
                      <ChevronRight />
                    </span>
                  </a>
                )
              })}
              <div className="row wraprow">
                <a className="primary" href="/dashboard">
                  Finish <Check />
                </a>
                <button className="secondary" onClick={() => plan(true)}>
                  Plan another sprint
                </button>
              </div>
              <Week s={s} save={save} />
            </section>
          ) : (
            q &&
            id !== undefined && (
              <div className="sprintGrid">
                <section className="panel sprintGame">
                  <div className="eyebrow">
                    {q.layout === 'code' ? <CodeXml /> : <Route />}Stop {r.i + 1} of {r.deck.length} ·{' '}
                    {topics[id % topics.length]}
                  </div>
                  <h2 tabIndex={-1} data-stop>
                    {q.title}
                  </h2>
                  <p>{q.task}</p>
                  <Tiles key={id} q={q} r={r} update={update} />
                  {graded ? (
                    <div ref={feedback} className="sprintFeedback" role="status">
                      <strong>
                        <Check />
                        {gradeNames[r.grades[r.i]]}
                      </strong>
                      <p>{q.why}</p>
                      <button className="primary" onClick={() => save(advanceRun(s, r, Date.now()))}>
                        {r.i === r.deck.length - 1 ? 'Finish sprint' : 'Next puzzle'} <ArrowRight />
                      </button>
                    </div>
                  ) : (
                    <>
                      {r.help > 0 && (
                        <div ref={feedback} role="status" className="sprintFeedback">
                          {r.help === 2 && (
                            <strong>
                              Check move {(r.wrongAt ?? 0) + 1}.{' '}
                              {r.wrongAt
                                ? 'Your earlier moves were correct.'
                                : 'Start with a different tile.'}
                            </strong>
                          )}
                          <p>{q.hint}</p>
                        </div>
                      )}
                      <div className="row wraprow">
                        <button
                          className="primary"
                          disabled={r.picks.length !== q.answer.length}
                          onClick={() => save(gradeRun(s, r, false, Date.now()))}
                        >
                          Check moves <Check />
                        </button>
                        {!r.help ? (
                          <button className="secondary" onClick={() => update({ ...r, help: 1 })}>
                            <Lightbulb />
                            Hint
                          </button>
                        ) : (
                          <button
                            className="secondary"
                            onClick={() => save(gradeRun(s, r, true, Date.now()))}
                          >
                            Show solution
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </section>
                <aside>
                  <section className="panel sprintStops">
                    <h3>Trail guide</h3>
                    {r.deck.map((slot, i) => (
                      <div key={slot} aria-current={r.i === i ? 'step' : undefined}>
                        <b>{r.grades[i] ? <Check /> : i + 1}</b>
                        <span>
                          {topics[slot % topics.length]}
                          <small>
                            {gradeNames[r.grades[i]] ??
                              (slot >= topics.length ? 'Order the code' : 'Move the tiles')}
                          </small>
                        </span>
                      </div>
                    ))}
                    <p>Your place saves automatically.</p>
                    {confirm ? (
                      <div className="row wraprow">
                        <button
                          onClick={() => {
                            save({ ...s, prefs: { ...s.prefs, summitRun: '' } })
                            ask(false)
                          }}
                        >
                          Leave this trail
                        </button>
                        <button onClick={() => ask(false)}>Stay</button>
                      </div>
                    ) : (
                      <button onClick={() => ask(true)}>
                        <RotateCcw />
                        Change trail
                      </button>
                    )}
                  </section>
                </aside>
              </div>
            )
          )}
        </>
      )}
    </div>
  )
}

function reviewLabel(due: number) {
  return due <= Date.now()
    ? 'Ready now'
    : 'Review ' + new Date(due).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}
export function SprintRecall({ s }: { s: State }) {
  const report = sprintReport(s, Date.now())
  return (
    <section className="panel pad sprintRecall">
      <div className="eyebrow">
        <MountainSnow />
        Summit Sprint
      </div>
      <h2>Recall after a break</h2>
      <div className="recallCounts">
        <div>
          <strong>
            {report.rows.length} / {topics.length * 2}
          </strong>
          <small>Puzzles practiced</small>
        </div>
        <div>
          <strong>{report.due}</strong>
          <small>Ready for review</small>
        </div>
        <div>
          <strong>{report.attempts ? report.successes + ' / ' + report.attempts : '—'}</strong>
          <small>Independent reviews</small>
        </div>
      </div>
      <p>
        Only scheduled returns count toward recall. Each puzzle keeps its last eight review results.
        Early practice and first attempts stay out of this score.
      </p>
      {report.rows.length > 0 && (
        <details>
          <summary>Review dates and results</summary>
          {report.rows.map(({ id, due, recall }) => (
            <div className="recallItem" key={id}>
              <div>
                <b>{puzzle(id, 0).title}</b>
                <small>
                  {id >= topics.length ? 'Order the code' : 'Move the tiles'} · {reviewLabel(due)}
                </small>
              </div>
              <span>
                {recall
                  ? Array.from(recall).map((g, i) => (
                      <b title={gradeNames[g]} key={i} className={g === 'I' ? 'solo' : ''}>
                        <span className="sprintReader">{gradeNames[g]}</span>
                        {g === 'I' ? <Check /> : <Lightbulb />}
                      </b>
                    ))
                  : 'First review pending'}
              </span>
            </div>
          ))}
          <p>
            Oldest to newest. A check means independent. A bulb means a hint, correction or worked
            example.
          </p>
        </details>
      )}
      <a href="/sprint">
        Open Summit Sprint <ArrowRight />
      </a>
    </section>
  )
}
