import { initial, State } from './progress'
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
// Merge only edits made since the last acknowledged snapshot. Conflicting text
// needs a choice. Disjoint edits can safely be applied together.
export function merge(base: State, local: State, remote: State, preferLocal = false) {
  const result = structuredClone(remote)
  const conflicts: string[] = []
  for (const field of ['prefs', 'drafts', 'notes', 'reviews', 'events'] as const) {
    const target: Record<string, unknown> = result[field]
    for (const key of Object.keys(local[field])) {
      const before = base[field][key],
        mine = local[field][key],
        theirs = remote[field][key]
      if (same(mine, before) || same(mine, theirs)) continue
      if (!same(before, theirs) && theirs !== undefined) {
        if (field === 'events') {
          if (
            /^(miss|fixed|prediction-pass|prediction-miss)-/.test(key) &&
            local.events[key].at > remote.events[key].at
          )
            result.events[key] = local.events[key]
          continue
        }
        if (field === 'reviews') {
          const l = local.reviews[key],
            r = remote.reviews[key]
          result.reviews[key] = {
            ...(l.due >= r.due ? l : r),
            first: Math.min(l.first, r.first),
            solo: l.solo || r.solo,
            retained: l.retained || r.retained,
          }
          continue
        }
        conflicts.push(field + ' · ' + key)
        if (!preferLocal) continue
      }
      target[key] = mine
    }
  }
  const stars = new Set(remote.stars)
  for (const i of base.stars) if (!local.stars.includes(i)) stars.delete(i)
  for (const i of local.stars) if (!base.stars.includes(i)) stars.add(i)
  result.stars = [...stars]
  result.history = [
    ...new Map(
      [...remote.history, ...local.history].map((item) => [
        [item.at, item.i, item.lang, item.stage].join('/'),
        item,
      ]),
    ).values(),
  ]
    .sort((a, b) => b.at - a.at)
    .slice(0, 70)
  return { result, conflicts }
}
export const combineGuest = (guest: State, account: State) => merge(initial, guest, account).result
