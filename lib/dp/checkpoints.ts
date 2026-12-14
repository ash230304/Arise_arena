import { course } from './course.ts'

// Versioned checkpoints must fit the existing account limit of 160 characters per preference.
export function readInterview(raw?: string) {
  if (!raw) return
  try {
    const { v, id, start, duration } = JSON.parse(raw)
    const topic = course.find((p) => p.id === id)
    if (
      v === 1 &&
      topic &&
      Number.isSafeInteger(start) &&
      start > 0 &&
      [15, 30, 45, 60].includes(duration)
    )
      return { topic, start: Number(start), duration: Number(duration) }
  } catch {
    return
  }
}
export function readRound(raw?: string) {
  if (raw)
    try {
      const { v, round, index, score, choice, used } = JSON.parse(raw)
      if (
        v === 1 &&
        [round, index, score, choice].every(Number.isSafeInteger) &&
        round >= 0 &&
        round < 1000000 &&
        index >= 0 &&
        index <= 10 &&
        score >= 0 &&
        score <= index + Number(choice === 0) &&
        choice >= -1 &&
        choice <= 2 &&
        typeof used === 'boolean'
      )
        return {
          round: Number(round),
          index: Number(index),
          score: Number(score),
          choice: Number(choice),
          used: Boolean(used),
        }
    } catch {
      // Ignore malformed progress left by an earlier version.
    }
  return { round: 0, index: 0, score: 0, choice: -1, used: false }
}
