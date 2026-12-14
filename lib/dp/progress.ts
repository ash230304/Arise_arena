import { credit, day, type State } from '../progress.ts'
import { course, type Topic } from './course.ts'
export const skills = [
  'concept',
  'pattern',
  'state',
  'order',
  'dimension',
  'recurrence',
  'base',
  'prediction',
  'cache',
  'release',
  'debug',
  'memory',
  'assisted',
  'solo',
  'retained',
  'boss',
] as const
export type Skill = (typeof skills)[number]
export const key = (p: Topic, suffix: string) => 'dp:' + p.id + ':' + suffix
export function record(s: State, p: Topic, skill: Skill, now = Date.now()) {
  return credit(s, key(p, skill), skill === 'solo' || skill === 'boss' ? 30 : 10, now)
}
export function info(s: State, p: Topic, now = Date.now()) {
  const has = (skill: Skill) => !!s.events[key(p, skill)]
  const pref = (name: string) => Number(s.prefs[key(p, name)]) || 0
  const solo = has('solo'),
    solved = solo || has('assisted'),
    due = pref('due'),
    fail = pref('fail'),
    hint = pref('help'),
    confidence = pref('confidence')
  const understood = has('state') && has('recurrence') && has('base')
  const level =
    has('retained') && understood && has('pattern') && has('prediction')
      ? 5
      : solo
        ? 4
        : solved
          ? 3
          : understood
            ? 2
            : skills.some(has)
              ? 1
              : 0
  return {
    has,
    solo,
    solved,
    due,
    fail,
    hint,
    confidence,
    level,
    index: pref('interval'),
    dueNow: due > 0 && due <= now,
    attempts: pref('attempts'),
    passes: pref('passes'),
  }
}
export function grade(s: State, p: Topic, ok: boolean, assisted: boolean, now = Date.now()) {
  const prior = info(s, p, now)
  const prev = s.events[key(p, 'solo')]?.at
  const prefs = { ...s.prefs }
  const set = (name: string, v: number) => {
    prefs[key(p, name)] = String(v)
  }
  set('attempts', prior.attempts + 1)
  set('fail', Number(!ok))
  if (ok) {
    set('passes', prior.passes + 1)
    s = record(s, p, assisted ? 'assisted' : 'solo', now)
    if (!assisted && prev && now - prev >= 7 * day && prior.dueNow) s = record(s, p, 'retained', now)
  }
  if (!ok || assisted || !prior.due || prior.dueNow) {
    const index = ok && !assisted && prior.dueNow ? Math.min(4, prior.index + 1) : 0
    set('interval', index)
    set('due', now + day * [1, 3, 7, 14, 30][index])
  }
  return { ...s, prefs }
}
export function recommend(s: State, now = Date.now()) {
  const score = (p: Topic) => {
    const a = info(s, p, now)
    return (
      (a.dueNow ? 100 + Math.min(20, (now - a.due) / day) : 0) +
      a.fail * 60 +
      (a.confidence && a.confidence < 3 ? 25 : 0) +
      (!a.solo ? Math.min(8, a.hint) * 2 + 10 : 0) +
      (a.solved && !a.solo ? 10 : 0) +
      (a.level === 5 ? -5 : 0)
    )
  }
  return [...course].sort((a, b) => score(b) - score(a))[0]
}
