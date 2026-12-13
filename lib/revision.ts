import { catalog, topics, type Problem } from './catalog'
import { mastery } from './mastery'
import { day, type State } from './progress'

export function dateKey(at: number) {
  const d = new Date(at)
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-')
}
export const reflectionKey = (id: number) => 'reflection-' + id
export function revisionPlan(s: State, items: Problem[] = catalog, now = Date.now()) {
  const date = dateKey(now)
  const entries = items.map((p) => {
    const history = s.history.filter((e) => e.i === p.i)
    const failure = history.find((e) => !e.ok)
    const missed = Math.max(failure?.at ?? -1, s.events['miss-' + p.i]?.at ?? -1)
    const lastSolo = Math.max(
      history.find((e) => e.ok && e.stage === 6)?.at ?? -1,
      s.events['fixed-' + p.i]?.at ?? -1,
    )
    const mistake = missed >= 0
    const retry = mistake && lastSolo < missed
    const review = s.reviews[p.i]
    const guided = !!review && !review.solo
    const due = !!review && review.due <= now
    const recent = history.filter((e) => e.at >= now - 30 * day).slice(0, 5)
    const misses = recent.filter((e) => !e.ok).length
    const priority = due ? 0 : retry ? 1 : guided ? 2 : 3
    const reason = due
      ? 'Review due'
      : retry
        ? 'Retry mistake'
        : guided
          ? 'Try independently'
          : 'Upcoming'
    return { p, review, priority, reason, due, retry, guided, misses, recent, missed, mistake, failure }
  })
  const signals = topics
    .map((topic) => {
      const rows = entries.filter((x) => x.p.topic === topic)
      const unresolved = rows.filter((x) => x.retry).length
      const assisted = rows.filter((x) => x.guided && !x.retry).length
      const attempts = rows.reduce((n, x) => n + x.recent.length, 0)
      const misses = rows.reduce((n, x) => n + x.misses, 0)
      const score = unresolved * 3 + assisted * 2 + misses / (attempts + 1)
      return { topic, unresolved, assisted, misses, attempts, score }
    })
    .sort((a, b) => b.score - a.score)
  const weakness = signals.find((t) => t.score > 0)
  const queue = entries
    .filter((x) => x.review || x.retry)
    .sort(
      (a, b) =>
        a.priority - b.priority ||
        (a.due ? a.review.due - b.review.due : 0) ||
        (a.priority === 1 || a.priority === 2
          ? signals.findIndex((t) => t.topic === a.p.topic) -
            signals.findIndex((t) => t.topic === b.p.topic)
          : 0) ||
        b.misses - a.misses ||
        b.missed - a.missed ||
        (a.review?.due ?? 0) - (b.review?.due ?? 0) ||
        a.p.i - b.p.i,
    )
  const ready = queue.filter((x) => x.priority < 3)
  const mistakes = entries
    .filter((x) => x.mistake)
    .sort((a, b) => Number(b.retry) - Number(a.retry) || b.missed - a.missed)
  const minutes = Number(s.prefs.minutes) || 30
  const session = []
  let estimate = 0
  for (const x of ready) {
    const cost = x.p.xp === 30 ? 15 : x.p.xp === 60 ? 25 : 40
    if (session.length && estimate + cost > minutes) break
    session.push(x.p)
    estimate += cost
  }
  const worlds = mastery(s, items, now)
  const focus = weakness?.topic || s.prefs.weakness
  const fresh = entries.filter((x) => !x.review && worlds[topics.indexOf(x.p.topic)].open)
  const preferred = fresh.filter((x) => x.p.topic === focus)
  const pool = preferred.length ? preferred : fresh
  const easy = pool.filter((x) => x.p.difficulty === 'Easy')
  const choices = easy.length ? easy : pool
  // Rotate equally suitable new exercises at local midnight, even after an idle day.
  const d = new Date(now)
  const ordinal = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / day
  const candidate = ready[0]?.p ?? choices[ordinal % choices.length]?.p ?? queue[0]?.p ?? items[0]
  const pinned = items.find((p) => s.prefs.daily === date + '/' + p.i)
  const daily = pinned ?? candidate
  const complete = !!s.events['daily-' + date + '-' + daily.i]
  const forecast = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() + i)
    const count = queue.filter(
      (x) => x.review && !x.due && dateKey(x.review.due) === dateKey(d.getTime()),
    ).length
    return { label: i ? d.toLocaleDateString(undefined, { weekday: 'short' }) : 'Today', count }
  })
  return {
    date,
    signals,
    weakness,
    queue,
    ready,
    mistakes,
    session,
    estimate,
    daily,
    complete,
    forecast,
  }
}
export type Plan = ReturnType<typeof revisionPlan>
export function sessionLink(p: Problem, ids: number[], started: number) {
  return '/revision/' + p.slug + '?session=' + ids.join(',') + '&start=' + started
}
export function sessionProgress(s: State, p: Problem, search: string) {
  const params = new URLSearchParams(search)
  const start = Number(params.get('start'))
  const ids = (params.get('session') || '').split(',').map(Number)
  if (
    !Number.isSafeInteger(start) ||
    start <= 0 ||
    !params.get('session') ||
    ids.length > catalog.length ||
    !ids.includes(p.i) ||
    ids.some((i) => !catalog[i]) ||
    new Set(ids).size !== ids.length
  )
    return null
  const done = ids.filter((i) =>
    s.history.some((e) => e.at >= start && e.i === i && e.stage === 6 && e.ok),
  )
  const next = ids.find((i) => !done.includes(i))
  return {
    start,
    count: ids.length,
    solved: done.includes(p.i),
    finished: done.length,
    next: next === undefined ? null : sessionLink(catalog[next], ids, start),
  }
}
