import { useEffect, useState } from 'react'
import {
  ArrowRight,
  BookOpenCheck,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  Flame,
  History,
  RotateCcw,
  Target,
} from 'lucide-react'
import type { Shared } from './Arena'
import { topics, type Problem } from '../lib/catalog'
import { reflectionKey, revisionPlan, sessionLink, type Plan } from '../lib/revision'
import Gym from './Gym'

const when = (at: number) =>
  new Date(at).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })

export function Daily({ items, s, save }: Shared & { items: Problem[] }) {
  const [today] = useState(() => revisionPlan(s, items))
  const selection = today.date + '/' + today.daily.i
  useEffect(() => {
    if (s.prefs.daily !== selection) save({ ...s, prefs: { ...s.prefs, daily: selection } })
  }, [s, selection, save])
  return (
    <Gym s={s} save={save} route="daily-challenge" p={items[today.daily.i]} dailyDate={today.date} />
  )
}

export function DailyCard({ plan }: { plan: Plan }) {
  return (
    <a className="dailyCard" href="/daily-challenge">
      <div>
        <div className="eyebrow">
          <Flame />
          {plan.complete ? 'Daily challenge complete' : 'Daily challenge'}
        </div>
        <h3>{plan.daily.title}</h3>
        <small>
          {plan.daily.topic} · {plan.daily.difficulty}
        </small>
      </div>
      {plan.complete ? <CheckCircle2 /> : <ArrowRight />}
    </a>
  )
}

export default function Revision({ s, save, items }: Shared & { items: Problem[] }) {
  const [now, time] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => time(Date.now()), 30000)
    return () => clearInterval(id)
  }, [])
  const plan = revisionPlan(s, items, now)
  const { session, estimate, ready, queue, signals, weakness, mistakes, forecast } = plan
  const [tab, view] = useState(() =>
    location.hash === '#mistakes' ? 'Mistake notebook' : 'Review queue',
  )
  const [query, search] = useState('')
  const [topic, filter] = useState('')
  const [difficulty, level] = useState('')
  const notebook = tab === 'Mistake notebook'
  const rows = (notebook ? mistakes : queue).filter(
    ({ p }) =>
      (!topic || topic === p.topic) &&
      (!difficulty || difficulty === p.difficulty) &&
      p.title.toLowerCase().includes(query.trim().toLowerCase()),
  )
  const due = queue.filter((x) => x.due).length
  const open = mistakes.filter((x) => x.retry).length
  const max = Math.max(1, ...forecast.map((f) => f.count))
  return (
    <div className="revisionHub">
      <div className="eyebrow">
        <History /> Recall & practice
      </div>
      <div className="between wraprow">
        <h1>Smart Revision</h1>
        <a href="/roadmap">
          Skill map <ArrowRight />
        </a>
      </div>
      <div className="revGrid">
        <section className="revHero panel">
          <div className="eyebrow">
            <RotateCcw /> Today’s session
          </div>
          <h2>
            {session.length
              ? session.length +
                ' exercise' +
                (session.length === 1 ? '' : 's') +
                ' · ~' +
                estimate +
                ' min'
              : queue.length
                ? 'You’re caught up'
                : 'Build your review queue'}
          </h2>
          <p>
            {session.length
              ? due +
                ' due · ' +
                open +
                (open === 1 ? ' unresolved mistake · ' : ' unresolved mistakes · ') +
                ready.length +
                ' ready to practice'
              : queue.length
                ? 'Next review on ' +
                  when(queue[0].review.due) +
                  '. Try a daily challenge while you wait.'
                : 'Submit a solution to build your personal review queue.'}
          </p>
          {session.length ? (
            <a
              className="primary"
              href={sessionLink(
                session[0],
                session.map((p) => p.i),
                now,
              )}
            >
              Start revision <ArrowRight />
            </a>
          ) : (
            <a className="primary" href="/coding-gym">
              Browse Coding Gym <ArrowRight />
            </a>
          )}
        </section>
        <DailyCard plan={plan} />
      </div>
      <div className="revGrid">
        <section className="panel revBox">
          <h3>
            <Target /> Focus topics
          </h3>
          <p>
            {weakness
              ? 'Select a topic to filter the list below.'
              : 'Failed submissions and guided solves will highlight where to practice.'}
          </p>
          {signals
            .filter((t) => t.score > 0)
            .map((t) => (
              <button
                className="signal"
                aria-pressed={topic === t.topic}
                key={t.topic}
                onClick={() => {
                  filter(topic === t.topic ? '' : t.topic)
                  search('')
                  level('')
                }}
              >
                <b>{t.topic}</b>
                <small>
                  {t.unresolved} open · {t.assisted} guided · {t.misses}/{t.attempts} recent misses
                </small>
              </button>
            ))}
        </section>
        <section className="panel revBox">
          <h3>
            <CalendarDays /> Next seven days
          </h3>
          <p>Upcoming reviews, excluding those already due.</p>
          <div className="week">
            {forecast.map((f) => (
              <div key={f.label}>
                <b>{f.count}</b>
                <div>
                  <span style={{ height: (100 * f.count) / max + '%' }} />
                </div>
                <small>{f.label}</small>
              </div>
            ))}
          </div>
        </section>
      </div>
      <details className="revExplain">
        <summary>How your plan adapts</summary>
        <p>
          Overdue exercises come first, then unresolved mistakes and guided solves. Your session follows
          your {s.prefs.minutes || 30}-minute budget with at least one exercise when available. Filters
          only affect the list below.
        </p>
        <p>
          Successful scheduled reviews progress through 1, 2, 4, 7, 16 and 30 days. A guided pass, a
          solve over 30 minutes or two consecutive misses resets the interval to one day on a due review.
          Early practice keeps the existing due date.
        </p>
        <p>
          Focus topics use open mistakes, guided solves and the last five submissions per exercise over
          30 days. Daily challenges prioritize the queue, then new material in your focus area. Open one
          to keep it for the local calendar day.
        </p>
      </details>
      <div className="levels">
        {['Review queue', 'Mistake notebook'].map((name) => (
          <button
            key={name}
            aria-pressed={tab === name}
            className={tab === name ? 'active' : ''}
            onClick={() => {
              view(name)
              history.replaceState(
                history.state,
                '',
                name === 'Mistake notebook' ? '#mistakes' : '#queue',
              )
            }}
          >
            {name} · {name === 'Review queue' ? queue.length : mistakes.length}
          </button>
        ))}
      </div>
      <div className="row wraprow filters">
        <input
          type="search"
          placeholder="Search problems…"
          aria-label="Search"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select aria-label="Topic" value={topic} onChange={(e) => filter(e.target.value)}>
          {['', ...topics].map((t) => (
            <option value={t} key={t}>
              {t || 'All topics'}
            </option>
          ))}
        </select>
        <select aria-label="Difficulty" value={difficulty} onChange={(e) => level(e.target.value)}>
          {['', 'Easy', 'Medium', 'Hard'].map((t) => (
            <option value={t} key={t}>
              {t || 'All difficulties'}
            </option>
          ))}
        </select>
      </div>
      {notebook && (
        <p>
          Failed submissions appear here. Pass independently to resolve a mistake. Your reflections stay
          saved.
        </p>
      )}
      <div className="panel revRows">
        {rows.map(({ p, review, reason, retry, missed, failure, due }) => {
          const key = reflectionKey(p.i)
          return (
            <div key={p.i}>
              <div className="revEntry">
                <button
                  aria-label={'Bookmark ' + p.title}
                  aria-pressed={s.stars.includes(p.i)}
                  onClick={() =>
                    save({
                      ...s,
                      stars: s.stars.includes(p.i)
                        ? s.stars.filter((id) => id !== p.i)
                        : [...s.stars, p.i],
                    })
                  }
                >
                  <Bookmark fill={s.stars.includes(p.i) ? 'currentColor' : 'none'} />
                </button>
                <a href={'/revision/' + p.slug}>
                  <div>
                    <strong>{p.title}</strong>
                    <small>
                      {p.topic} · {p.difficulty}
                    </small>
                  </div>
                  <div>
                    <b className={retry || due ? 'attention' : ''}>
                      {notebook ? (retry ? 'Open' : 'Resolved') : reason}
                    </b>
                    <small>
                      {notebook
                        ? 'Missed ' + when(missed)
                        : review
                          ? when(review.due)
                          : 'First solve pending'}
                    </small>
                  </div>
                  <ArrowRight />
                </a>
              </div>
              {notebook && (
                <>
                  {failure && failure.at === missed && (
                    <details>
                      <summary>Last failed submission · {failure.lang}</summary>
                      <pre>{failure.message}</pre>
                      <pre>{failure.code}</pre>
                    </details>
                  )}
                  <label>
                    <BookOpenCheck /> What went wrong?{' '}
                    <textarea
                      aria-label={'Reflection for ' + p.title}
                      maxLength={10000}
                      placeholder="Write the edge case, cause and fix…"
                      value={s.notes[key] || ''}
                      onChange={(e) => save({ ...s, notes: { ...s.notes, [key]: e.target.value } })}
                    />
                  </label>
                </>
              )}
            </div>
          )
        })}
        {!rows.length && (
          <p>
            {query || topic || difficulty
              ? 'No matching exercises.'
              : notebook
                ? 'No failed submissions yet.'
                : 'No exercises scheduled yet.'}
          </p>
        )}
      </div>
    </div>
  )
}
