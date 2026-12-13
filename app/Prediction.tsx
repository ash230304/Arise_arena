import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { ArrowRight, Brain, Check, RotateCcw, X } from 'lucide-react'
import type { Shared } from './Arena'
import { catalog } from '../lib/catalog'
import {
  rules,
  practiceStatus,
  recordPractice,
  predictLink,
  examplePrompt,
  type Prompt,
} from '../lib/predictions'

export const PracticeContext = createContext<Shared | null>(null)
function mix(values: string[]) {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function Prediction({
  id,
  prepare,
  lock,
  compact = false,
}: {
  id: number
  prepare?: (turn: number) => Prompt
  lock?: (step: number | null) => void
  compact?: boolean
}) {
  const { s, save } = useContext(PracticeContext)!
  const status = practiceStatus(s, id)
  const [round, setRound] = useState<{ prompt: Prompt; changes: string[]; turn: number } | null>(null)
  const [answers, answer] = useState<string[]>([]),
    [phase, move] = useState(0),
    [text, write] = useState('')
  const [bonus, award] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const [broken, safe, reason] = rules[id]
  const problem = catalog[id]
  const score = Number(!!round && answers[0] === round.prompt.answer) + Number(answers[1] === broken)
  function start() {
    const turn = (round?.turn ?? -1) + 1
    const prompt = prepare?.(turn) ?? examplePrompt(id)
    setRound({ turn, prompt: { ...prompt, choices: mix(prompt.choices) }, changes: mix([broken, safe]) })
    move(0)
    answer([])
    write('')
    award(false)
    lock?.(prompt.step)
  }
  function close() {
    setRound(null)
    lock?.(null)
  }
  function finish() {
    const passed = score === 2
    award(passed && !s.events['prediction-xp-' + id])
    save(recordPractice(s, id, passed))
    move(3)
  }
  useEffect(() => {
    if (answers.length)
      root.current
        ?.querySelector('.predictReason')
        ?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [answers])
  const opened = !!round
  const fromLink = useRef(false)
  useEffect(() => {
    if (location.hash === '#predict' && !fromLink.current) {
      fromLink.current = true
      root.current?.scrollIntoView({ block: 'center', behavior: 'instant' })
      root.current?.querySelector('button')?.focus({ preventScroll: true })
    }
  }, [])
  useEffect(() => {
    if (!opened) return
    const el = root.current
    el?.querySelector<HTMLElement>('[data-question]')?.focus({ preventScroll: true })
    el?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [opened, phase, round])
  return (
    <div className="predictPanel" id="predict" ref={root}>
      {!round ? (
        <button className="predictStart" onClick={start}>
          <Brain />
          <span>
            <strong>Predict before you code</strong>
            <small>
              {status === 'retry'
                ? 'Retry a missed check'
                : status === 'passed'
                  ? 'Passed · Practice again'
                  : 'Predict · Spot the bug · Explain'}
            </small>
          </span>
          {status === 'passed' ? <Check /> : <ArrowRight />}
        </button>
      ) : (
        <>
          <div className="predictHead">
            <span>
              {
                ['01 / 03 · Predict', '02 / 03 · Spot the bug', '03 / 03 · Explain', 'Practice recap'][
                  phase
                ]
              }
            </span>
            <button aria-label="Close prediction" onClick={close}>
              <X />
            </button>
          </div>
          <div className="predictProgress">
            {[0, 1, 2].map((i) => (
              <i key={i} className={phase >= i ? 'filled' : ''} />
            ))}
          </div>
          {phase < 2 ? (
            <>
              <strong data-question tabIndex={-1}>
                {phase === 0 ? round.prompt.question : 'Which change can break the algorithm?'}
              </strong>
              <div className="predictChoices">
                {(phase === 0 ? round.prompt.choices : round.changes).map((v, i) => {
                  const correct = v === (phase === 0 ? round.prompt.answer : broken)
                  return (
                    <button
                      key={v}
                      disabled={!!answers[phase]}
                      className={
                        answers[phase] ? (correct ? 'right' : answers[phase] === v ? 'wrong' : '') : ''
                      }
                      onClick={() => {
                        answer([...answers, v])
                        if (phase === 0 && round.prompt.reveal !== undefined) lock?.(round.prompt.reveal)
                      }}
                    >
                      <b>{String.fromCharCode(65 + i)}</b>
                      {v}
                      {answers[phase] && correct && <Check />}
                    </button>
                  )
                })}
              </div>
              {answers[phase] && (
                <div role="status" className="predictReason">
                  <b>
                    {answers[phase] === (phase === 0 ? round.prompt.answer : broken)
                      ? 'Correct. '
                      : phase === 0
                        ? 'Expected ' + round.prompt.answer + '. '
                        : 'That change is safe. '}
                  </b>
                  {phase === 0 ? round.prompt.reason : reason}
                  <button className="predictAction" onClick={() => move(phase + 1)}>
                    {phase === 0 ? 'Spot the bug' : 'Explain your reasoning'} <ArrowRight />
                  </button>
                </div>
              )}
            </>
          ) : phase === 2 ? (
            <>
              <strong data-question tabIndex={-1}>
                Why does the safe approach work?
              </strong>
              <p>{safe}. Explain what this protects or give a counterexample.</p>
              <textarea
                aria-label="Your reasoning"
                placeholder="This works because…"
                value={text}
                onChange={(e) => write(e.target.value)}
                rows={3}
                maxLength={600}
              />
              <small>Self-check only. Your writing stays in this round.</small>
              <button className="predictAction" disabled={!text.trim()} onClick={finish}>
                Compare explanations <ArrowRight />
              </button>
            </>
          ) : (
            <>
              <strong data-question tabIndex={-1}>
                {score} / 2 correct {bonus ? '· +5 practice XP' : ''}
              </strong>
              <p>
                {score === 2
                  ? 'Both checks passed.'
                  : (answers[0] !== round.prompt.answer ? 'Review the prediction. ' : '') +
                    (answers[1] !== broken ? 'Review the buggy change.' : '')}
              </p>
              <small>Your reasoning</small>
              <p>{text}</p>
              <small>Model explanation</small>
              <p>
                {problem?.why ??
                  'Each pass bubbles the largest remaining value to the end. A full pass without swaps proves all adjacent pairs are ordered.'}{' '}
                {reason}
              </p>
              <div className="predictChoices">
                <button onClick={start}>
                  <RotateCcw />
                  Try again
                </button>
                <button className="predictAction" onClick={close}>
                  {prepare ? 'Resume walkthrough' : 'Back to lesson'}
                </button>
                {!compact && problem && (
                  <a href={'/coding-gym/' + problem.slug}>
                    Practice {problem.title} <ArrowRight />
                  </a>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}

export function PracticeSummary() {
  const { s } = useContext(PracticeContext)!
  const ids = rules.map((_, id) => id)
  const retries = ids.filter((i) => practiceStatus(s, i) === 'retry')
  const passed = ids.filter((i) => practiceStatus(s, i) === 'passed').length
  const next = retries[0] ?? ids.find((i) => practiceStatus(s, i) === 'new') ?? 0
  const name = (i: number) => catalog[i]?.title ?? 'Bubble Sort'
  return (
    <article className="panel pad practiceSummary">
      <div className="eyebrow">
        <Brain />
        Predict before you code
      </div>
      <h3>
        {passed} / {ids.length} passed · {retries.length} to retry
      </h3>
      <progress max={ids.length} value={passed} aria-label="Prediction checks passed" />
      <p>
        Predict a result, find a bug and explain the fix. Practice checks are separate from coding
        solves.
      </p>
      <a href={predictLink(next)}>
        {retries.length ? 'Retry' : passed === ids.length ? 'Revisit' : 'Start'} {name(next)}{' '}
        <ArrowRight />
      </a>
      {retries.length > 1 && (
        <details>
          <summary>All missed checks</summary>
          {retries.map((i) => (
            <a key={i} href={predictLink(i)}>
              {name(i)} <ArrowRight />
            </a>
          ))}
        </details>
      )}
    </article>
  )
}
