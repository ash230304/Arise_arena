import { SprintRecall } from './Sprint'
import { useLayoutEffect, useRef, useState } from 'react'
import {
  ChartColumn,
  ArrowRight,
  Medal,
  Check,
  Flame,
  Target,
  Brain,
  CalendarCheck,
  CodeXml,
  LockKeyhole,
} from 'lucide-react'
import type { State } from '../lib/progress'
import type { Problem } from '../lib/catalog'
import { activity, longestStreak } from '../lib/insights'
import { mastery } from '../lib/mastery'
import { revisionPlan } from '../lib/revision'
import { rules, predictLink } from '../lib/predictions'
import { Badges } from './Roadmap'
import { PracticeSummary } from './Prediction'

type Props = { s: State; items: Problem[] }
export function Insights({ s, items }: Props) {
  const [length, choose] = useState(7),
    [selected, select] = useState('')
  const now = Date.now(),
    report = activity(s, length, now),
    worlds = mastery(s, items, now)
  const chart = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (chart.current) chart.current.scrollLeft = chart.current.scrollWidth
  }, [length])
  const day = report.days.find((d) => d.key === selected)
  const maximum = Math.max(1, ...report.days.map((d) => d.attempts.length))
  const plan = revisionPlan(s, items, now)
  const focus = plan.ready[0]
  return (
    <div className="insights">
      <div className="eyebrow">
        <ChartColumn />
        Practice analytics
      </div>
      <div className="between wraprow">
        <h1>Training activity</h1>
        <div className="roadToggle">
          {[7, 14, 30].map((n) => (
            <button
              key={n}
              aria-pressed={length === n}
              onClick={() => {
                choose(n)
                select('')
              }}
            >
              {n} days
            </button>
          ))}
        </div>
      </div>
      <div className="grid metrics">
        {[
          [report.active + ' / ' + length, 'Days with submissions'],
          [report.attempts.length, 'Submissions'],
          [report.rate, 'Pass rate'],
          [report.independent + ' / ' + report.unique, 'Independent / total solves'],
        ].map(([n, label]) => (
          <article key={label}>
            <strong>{n}</strong>
            <p>{label}</p>
          </article>
        ))}
      </div>
      <article className="panel pad">
        <div className="between wraprow">
          <h2>Daily submissions</h2>
          <div className="chartLegend">
            <span>Blank pass</span>
            <span>Guided pass</span>
            <span>Miss</span>
          </div>
        </div>
        <p>
          Select a day to inspect submissions. The chart uses up to your last 70 submissions in local
          time.
        </p>
        <div className="chartScroll" ref={chart}>
          <div className="dayBars" style={{ minWidth: Math.max(245, 28 * length) }}>
            {report.days.map((d) => {
              const count = d.attempts.length
              return (
                <button
                  type="button"
                  aria-pressed={day === d}
                  key={d.key}
                  aria-label={d.label + ', ' + count + ' submissions, ' + d.passed + ' passed'}
                  onClick={() => select(day === d ? '' : d.key)}
                >
                  <span>{count}</span>
                  <div>
                    {[d.solo, d.passed - d.solo, count - d.passed].map((v, i) => (
                      <i key={i} style={{ height: (100 * v) / maximum + '%' }} />
                    ))}
                  </div>
                  <small>{d.key.split('-').pop()}</small>
                </button>
              )
            })}
          </div>
        </div>
        <div className="between">
          <small>{report.days[0].label}</small>
          <small>Today</small>
        </div>
        {day ? (
          <div className="dayList">
            <h3>
              {day.label} · {day.passed} of {day.attempts.length} passed
            </h3>
            {day.attempts.map((e, i) => (
              <a key={i} href={(e.stage === 6 ? '/problems/' : '/coding-gym/') + items[e.i].slug}>
                {items[e.i].title}
                <small>
                  {e.lang} · {e.stage === 6 ? 'Blank' : 'Guided'} · {e.ok ? 'Passed' : 'Retry'}
                </small>
              </a>
            ))}
            {!day.attempts.length && <p>No submissions recorded for this day.</p>}
          </div>
        ) : (
          !report.attempts.length && (
            <a href="/coding-gym">
              Submit your first solution in Coding Gym <ArrowRight />
            </a>
          )
        )}
      </article>
      {focus && (
        <a className="panel pad focusLink" href={'/revision/' + focus.p.slug}>
          <div>
            <div className="eyebrow">{focus.reason}</div>
            <h3>{focus.p.title}</h3>
          </div>
          <ArrowRight />
        </a>
      )}
      <h2>Topic progress</h2>
      <p>All-time solves by topic. Expand a topic to practice individual exercises.</p>
      <div className="topicRows">
        {worlds.map((w) => (
          <details key={w.id}>
            <summary>
              {w.title}
              <span>
                {w.solo.length} independent · {w.solved.length} / {w.tasks.length} solved
              </span>
              <div>
                <i style={{ width: (100 * w.solo.length) / w.tasks.length + '%' }} />
                <i style={{ width: (100 * (w.solved.length - w.solo.length)) / w.tasks.length + '%' }} />
              </div>
            </summary>
            {w.tasks.map((p) => (
              <a key={p.i} href={(s.reviews[p.i] ? '/problems/' : '/coding-gym/') + p.slug}>
                {p.title}
                <small>
                  {s.reviews[p.i]?.solo ? 'Independent' : s.reviews[p.i] ? 'Guided' : 'Unsolved'}{' '}
                  <ArrowRight />
                </small>
              </a>
            ))}
          </details>
        ))}
      </div>
      <SprintRecall s={s} />
      <PracticeSummary />
    </div>
  )
}

export function Achievements({ s, items }: Props) {
  const reviews = Object.values(s.reviews),
    worlds = mastery(s, items)
  const passed = rules.filter((_, id) => s.events['prediction-xp-' + id]).length
  const next = rules.findIndex((_, id) => !s.events['prediction-xp-' + id])
  const goals = [
    {
      icon: Target,
      title: 'First Accepted',
      goal: 1,
      n: reviews.length,
      task: 'Pass a coding exercise at any level.',
      link: '/coding-gym',
    },
    {
      icon: CodeXml,
      title: 'Blank Editor Champion',
      goal: 1,
      n: reviews.filter((r) => r.solo).length,
      task: 'Solve a problem in the blank editor.',
      link: '/problems',
    },
    {
      icon: Brain,
      title: 'Prediction practice',
      goal: 5,
      n: passed,
      task: 'Pass both checks in five different lessons.',
      link: predictLink(Math.max(0, next)),
    },
    {
      icon: CalendarCheck,
      title: 'Long-term recall',
      goal: 1,
      n: worlds.filter((w) => w.recall).length,
      task: 'Solve a problem independently at least seven days after first passing it.',
      link: '/revision',
    },
    {
      icon: Flame,
      title: 'Seven Days of Discipline',
      goal: 7,
      n: longestStreak(s),
      task: 'Record practice on seven consecutive days.',
      link: '/daily-challenge',
    },
    {
      icon: Medal,
      title: 'Topic mastery',
      goal: 1,
      n: worlds.filter((w) => w.mastered).length,
      task: 'Earn a badge, solve the topic independently and demonstrate recall.',
      link: '/roadmap',
    },
  ]
  return (
    <div className="insights">
      <div className="eyebrow">
        <Medal />
        Your collection
      </div>
      <h1>Achievements</h1>
      <p>
        {goals.filter((g) => g.n >= g.goal).length} of {goals.length} milestones reached · Based on saved
        practice activity
      </p>
      <div className="milestoneGrid">
        {goals.map(({ icon: Icon, title, n, goal, task, link }) => (
          <a key={title} className={'panel pad ' + (n >= goal ? 'won' : '')} href={link}>
            <div className="between">
              <Icon />
              {n >= goal ? (
                <span>
                  <Check /> Earned
                </span>
              ) : (
                <span>
                  <LockKeyhole /> {n} / {goal}
                </span>
              )}
            </div>
            <h3>{title}</h3>
            <p>{task}</p>
            <progress aria-label={title} max={goal} value={Math.min(n, goal)} />
          </a>
        ))}
      </div>
      <Badges worlds={worlds} />
    </div>
  )
}
