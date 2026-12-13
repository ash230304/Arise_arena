import type { Problem } from './catalog'
export const day = 86400000
export type RecordEntry = {
  at: number
  i: number
  code: string
  lang: string
  stage: number
  ok: boolean
  verified: boolean
  seconds: number
  message: string
}
export type Review = { first: number; due: number; index: number; solo: boolean; retained: boolean }
export type State = {
  prefs: Record<string, string>
  drafts: Record<string, string>
  notes: Record<string, string>
  events: Record<string, { xp: number; at: number }>
  history: RecordEntry[]
  reviews: Record<string, Review>
  stars: number[]
}
export const initial: State = {
  prefs: {},
  drafts: {},
  events: {},
  history: [],
  reviews: {},
  notes: {},
  stars: [],
}
export function credit(s: State, key: string, xp: number, at = Date.now()) {
  return s.events[key] ? s : { ...s, events: { ...s.events, [key]: { xp, at } } }
}
export function submit(s: State, p: Problem, e: RecordEntry) {
  s = { ...s, history: [e, ...s.history].slice(0, 70) }
  // Keep the latest mistake and recovery after the detailed history rolls off.
  if (!e.ok || e.stage === 6) {
    const key = (!e.ok ? 'miss-' : 'fixed-') + p.i
    s = { ...s, events: { ...s.events, [key]: { at: e.at, xp: 0 } } }
  }
  if (!e.ok) return s
  const prev = s.reviews[p.i],
    solo = e.stage === 6
  const due = prev && prev.due <= e.at
  const fails = s.history
    .slice(1)
    .filter((x) => x.i === p.i)
    .slice(0, 2)
  const hard = !solo || e.seconds > 1800 || (fails.length === 2 && fails.every((x) => !x.ok))
  const index = due ? (hard ? 0 : Math.min(5, prev.index + 1)) : (prev?.index ?? 0)
  const first = prev?.first ?? e.at
  const review = {
    first,
    index,
    due: prev && !due ? prev.due : e.at + day * [1, 2, 4, 7, 16, 30][index],
    solo: solo || !!prev?.solo,
    retained: !!prev?.retained || (solo && e.at >= first + 7 * day && e.at < first + 8 * day),
  }
  if (solo && e.at >= first + 7 * day) s = credit(s, 'recall-' + p.i, 0, e.at)
  if (due) s = credit(s, 'revision-' + p.i + '-' + prev.due, 20, e.at)
  s = credit(s, (solo ? 'solo-' : 'guided-') + p.i, solo ? p.xp : 15, e.at)
  return { ...s, reviews: { ...s.reviews, [p.i]: review } }
}
export function stats(s: State, now = Date.now()) {
  const dates = new Set(
    [...Object.values(s.events), ...s.history].map((x) => new Date(x.at).toDateString()),
  )
  let streak = 0
  for (
    let i = dates.has(new Date(now).toDateString()) ? 0 : 1;
    dates.has(new Date(now - day * i).toDateString());
    i++
  )
    streak++
  const xp = Object.values(s.events).reduce((n, x) => n + x.xp, 0)
  const mature = Object.values(s.reviews).filter((r) => now - r.first >= 8 * day)
  return {
    streak,
    xp,
    rate: mature.length
      ? Math.round((mature.filter((r) => r.retained).length * 100) / mature.length) + '%'
      : 'Awaiting day 8',
    rank:
      xp < 250 ? 'Rookie' : xp < 750 ? 'Syntax Scout' : xp < 1500 ? 'Logic Builder' : 'Pattern Hunter',
  }
}
