import type { State } from './progress'
import { dateKey } from './revision'
import type { Problem } from './catalog'
import { practiceStatus } from './predictions'

export function activity(s: State, length: number, now: number) {
  const days = Array.from({ length }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - length + 1 + i)
    const key = dateKey(d.getTime())
    const attempts = s.history.filter((e) => e.at <= now && dateKey(e.at) === key)
    const passes = attempts.filter((e) => e.ok)
    return {
      key,
      label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      attempts,
      passed: passes.length,
      solo: passes.filter((e) => e.stage === 6).length,
    }
  })
  const attempts = days.flatMap((d) => d.attempts)
  const passed = attempts.filter((e) => e.ok)
  const unique = new Set(passed.map((e) => e.i)).size
  const independent = new Set(passed.filter((e) => e.stage === 6).map((e) => e.i)).size
  return {
    days,
    attempts,
    unique,
    independent,
    rate: attempts.length ? Math.round((passed.length / attempts.length) * 100) + '%' : '—',
    active: days.filter((d) => d.attempts.length).length,
  }
}
export function longestStreak(s: State) {
  const dates = [
    ...new Set(
      [...Object.values(s.events), ...s.history].map((e) => {
        const d = new Date(e.at)
        return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000
      }),
    ),
  ].sort((a, b) => a - b)
  let best = 0,
    run = 0
  dates.forEach((d, i) => {
    run = d === dates[i - 1] + 1 ? run + 1 : 1
    best = Math.max(run, best)
  })
  return best
}
export function matchesExercise(
  p: Problem,
  s: State,
  query: string,
  status: string,
  now: number,
  notes = false,
) {
  const review = s.reviews[p.i]
  const text = [
    p.title,
    p.topic,
    p.pattern,
    'AA-' + String(p.i + 1).padStart(3, '0'),
    notes ? s.notes[p.i] : '',
  ]
    .join(' ')
    .toLowerCase()
  const states: Record<string, boolean> = {
    unsolved: !review,
    guided: !!review && !review.solo,
    independent: !!review?.solo,
    due: !!review && review.due <= now,
    retry: practiceStatus(s, p.i) === 'retry',
    bookmarked: s.stars.includes(p.i),
  }
  return (
    (!status || states[status]) &&
    query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((word) => text.includes(word))
  )
}
