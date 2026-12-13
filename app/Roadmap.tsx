import { useEffect, useState, useRef, type ReactNode } from 'react'
import {
  Map as WorldMap,
  List,
  LockKeyhole,
  Check,
  ArrowRight,
  ChevronRight,
  ArrowLeft,
  ShieldCheck,
  Compass,
  Layers3,
  Braces,
  Link2,
  Search,
  SquareStack,
  Star,
  Trophy,
  Flame,
  Zap,
  RotateCcw,
  X,
  Swords,
  Play,
  BookOpen,
  GitBranch,
  TreePine,
  Triangle,
  Network,
  Scale,
  Table2,
} from 'lucide-react'
import { topics, type Problem } from '../lib/catalog'
import { stats } from '../lib/progress'
import { checkpoint, checkpointXP, mastery, recommended, taskHref, type World } from '../lib/mastery'
import type { Shared } from './Arena'

const symbols = [
  Layers3,
  Braces,
  Link2,
  SquareStack,
  Search,
  GitBranch,
  TreePine,
  Triangle,
  Network,
  Scale,
  Table2,
]
const routes: [number, number, string][] = [
  [0, 1, 'M18 69 C6 52 33 53 28 33'],
  [0, 2, 'M18 69 C32 73 33 50 50 51'],
  [2, 3, 'M50 51 C58 75 68 58 77 71'],
  [1, 4, 'M28 33 C45 10 62 38 83 22'],
  [3, 4, 'M77 71 C66 47 95 46 83 22'],
  [5, 6, 'M15 65 C6 43 34 51 28 26'],
  [6, 7, 'M28 26 C45 25 30 52 47 52'],
  [6, 8, 'M28 26 Q36 10 55 16'],
  [7, 9, 'M47 52 Q55 76 73 73'],
  [8, 10, 'M55 16 Q80 14 85 32'],
  [9, 10, 'M73 73 C65 48 98 54 85 32'],
]
const two = (n: number) => String(n).padStart(2, '0')

export function Badges({ worlds }: { worlds: World[] }) {
  return (
    <section className="medals">
      <div className="between">
        <h2>Topic badges</h2>
        <small>
          {worlds.filter((w) => w.earned).length} / {worlds.length} earned
        </small>
      </div>
      <p>Pass a topic assessment and solve one of its problems in the blank editor to earn its badge.</p>
      <div className="medalShelf">
        {worlds.map((w) => {
          const Icon = symbols[w.id]
          return (
            <a
              href={'/roadmap?topic=' + w.id}
              className={'medal medal' + w.id + (w.earned ? ' won' : '')}
              key={w.id}
            >
              <div>
                <svg viewBox="0 0 82 84" aria-hidden="true">
                  <path
                    d="M23 52L13 80l16-6 9 8 5-25M59 52l10 28-16-6-9 8-5-25"
                    fill="currentColor"
                    opacity=".55"
                  />
                  <path
                    d="M41 3 69 15V39Q69 56 41 69Q13 56 13 39V15Z"
                    fill="var(--surface)"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <path
                    d="M41 10 62 19V39Q62 50 41 61Q20 50 20 39V19Z"
                    fill="currentColor"
                    opacity=".2"
                  />
                  <path
                    d="m4 14 1 5 5 1-5 1-1 5-1-5-4-1 4-1zm70 26 2 7 6 2-6 1-2 7-2-7-6-1 6-2z"
                    fill="currentColor"
                  />
                </svg>
                <Icon />
              </div>
              <b>{w.badge}</b>
              <small>
                {w.earned
                  ? 'Earned'
                  : w.passed
                    ? 'Solve independently'
                    : w.solo.length
                      ? 'Pass assessment'
                      : 'Not earned'}
              </small>
            </a>
          )
        })}
      </div>
    </section>
  )
}

function Assessment({
  world: w,
  s,
  save,
  close,
  select,
}: { world: World; close: () => void; select: (i: number) => void } & Shared) {
  const ref = useRef<HTMLDialogElement>(null)
  const [answers, answer] = useState<number[]>([])
  const [done, finish] = useState(false)
  const [index, move] = useState(0)
  const [unlocked, setUnlocked] = useState<string[]>([])
  const [reward, award] = useState(false)
  const [prompt, choices] = w.quiz[index]
  const score = w.quiz.filter((q, i) => answers[i] === q[2]).length
  const passed = score === w.quiz.length
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog ref={ref} className="assessment" aria-labelledby="assessmentTitle" onCancel={close}>
      <div className="between">
        <div className="eyebrow">
          <Swords />
          Topic assessment
        </div>
        <button onClick={close} aria-label="Close assessment">
          <X />
        </button>
      </div>
      <h2 id="assessmentTitle">{w.title}</h2>
      {done ? (
        <div>
          <div role="status" className={'score ' + (passed ? 'success' : '')}>
            <strong>
              {score} / {w.quiz.length}
            </strong>
            <div>
              {passed ? 'Assessment passed' : 'Keep practicing'}
              <small>
                {reward
                  ? '+' + checkpointXP + ' practice XP'
                  : passed
                    ? 'Previously rewarded'
                    : 'Answer all three correctly to pass.'}
              </small>
            </div>
          </div>
          {unlocked.length > 0 && (
            <p>
              <strong>Unlocked {unlocked.join(' and ')}</strong>
            </p>
          )}
          {passed && reward && (
            <p>
              {w.earned
                ? 'You earned the ' + w.badge + ' badge.'
                : 'You cleared this checkpoint. Solve one problem independently to earn the ' +
                  w.badge +
                  ' badge.'}
            </p>
          )}
          {w.quiz.map(([question, options, correct, reason, exercise], i) => (
            <div className="feedback" key={question}>
              <b>
                {answers[i] === correct ? <Check /> : <X />} {question}
              </b>
              <p>
                {options[correct]} · {reason}
              </p>
              {answers[i] !== correct && (
                <a href={'/coding-gym/' + w.tasks.find((p) => p.i === exercise)!.slug}>
                  Practice this skill <ChevronRight />
                </a>
              )}
            </div>
          ))}
          {passed ? (
            <button
              className="primary"
              onClick={() => {
                select(w.id)
                close()
              }}
            >
              Back to map <WorldMap />
            </button>
          ) : (
            <button
              className="primary"
              onClick={() => {
                answer([])
                move(0)
                finish(false)
              }}
            >
              <RotateCcw />
              Try again
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="between">
            <small>
              Question {index + 1} of {w.quiz.length}
            </small>
            <small>{w.passed ? 'Practice only' : '+' + checkpointXP + ' XP for a perfect score'}</small>
          </div>
          <progress value={index + 1} max={w.quiz.length} />
          <fieldset>
            <legend>{prompt}</legend>
            {choices.map((value, i) => (
              <label key={value}>
                <input
                  type="radio"
                  name="answer"
                  checked={answers[index] === i}
                  onChange={() => {
                    const values = answers.slice()
                    values[index] = i
                    answer(values)
                  }}
                />
                {value}
              </label>
            ))}
          </fieldset>
          <div className="between">
            <button disabled={index === 0} onClick={() => move(index - 1)}>
              <ArrowLeft />
              Back
            </button>
            <button
              disabled={answers[index] === undefined}
              className="primary"
              onClick={() => {
                if (index < w.quiz.length - 1) {
                  move(index + 1)
                  return
                }
                const next = checkpoint(s, w.id, answers)
                if (next !== s) {
                  const before = mastery(s)
                  setUnlocked(
                    mastery(next)
                      .filter((x) => x.open && !before[x.id].open)
                      .map((x) => x.title),
                  )
                  save(next)
                  award(true)
                }
                finish(true)
              }}
            >
              {index === w.quiz.length - 1 ? 'Check answers' : 'Next question'}
              <ArrowRight />
            </button>
          </div>
        </>
      )}
    </dialog>
  )
}

function Landscape({
  worlds,
  active,
  select,
}: {
  worlds: World[]
  active: number
  select: (i: number) => void
}) {
  return (
    <div className="valley" role="group" aria-label="Skill tree">
      <svg className="trails" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {routes
          .filter(([from]) => from >= 5 === active >= 5)
          .map(([from, to, d]) => (
            <g key={from + '-' + to} className={worlds[from].cleared ? 'travelled' : ''}>
              <path d={d} />
              <path d={d} />
            </g>
          ))}
      </svg>
      {worlds
        .filter((w) => w.id >= 5 === active >= 5)
        .map((w) => {
          const Icon = w.mastered ? Trophy : w.cleared ? Check : !w.open ? LockKeyhole : symbols[w.id]
          return (
            <button
              key={w.id}
              className={'mapPoint ' + (w.cleared ? 'cleared' : w.open ? 'available' : 'sealed')}
              aria-label={w.title + ', ' + w.level}
              aria-pressed={w.id === active}
              onClick={() => select(w.id)}
              style={{ left: w.x + '%', top: w.y + '%' }}
            >
              <span>
                <Icon />
              </span>
              <b>
                {
                  [
                    'Arrays',
                    'Strings',
                    'Linked Lists',
                    'Stacks & Queues',
                    'Search & Sort',
                    'Recursion',
                    'Trees',
                    'Heaps',
                    'Graphs',
                    'Greedy',
                    'DP',
                  ][w.id]
                }
              </b>
            </button>
          )
        })}
    </div>
  )
}

export default function Roadmap({
  s,
  save,
  items,
  children,
}: { items: Problem[]; children: ReactNode } & Shared) {
  const worlds = mastery(s, items)
  const focus = recommended(worlds, s)
  const [selected, choose] = useState(() => {
    const raw = new URLSearchParams(location.search).get('topic')
    return raw && /^\d+$/.test(raw) && worlds[Number(raw)] ? Number(raw) : focus.id
  })
  const [list, toggle] = useState(false)
  const [quiz, assess] = useState<number | null>(null)
  const { xp, streak, rank } = stats(s)
  const w = worlds[selected]
  const Icon = symbols[selected]
  const tasks = w.tasks
  function select(i: number) {
    choose(i)
    const url = new URL(location.href)
    url.searchParams.set('topic', String(i))
    history.replaceState(history.state, '', url)
  }
  const total = worlds.reduce((sum, world) => sum + world.solved.length, 0)
  const challenge = (id: number) => assess(id)
  return (
    <div className="journey">
      <div className="between wraprow">
        <div>
          <div className="eyebrow">
            <Compass /> {s.prefs.timeline || 30}-day plan · {s.prefs.minutes || 30} min a day
          </div>
          <h1>Mastery Roadmap</h1>
        </div>
        <div className="roadToggle">
          <button aria-pressed={!list} onClick={() => toggle(false)}>
            <WorldMap />
            Skill map
          </button>
          <button aria-pressed={list} onClick={() => toggle(true)}>
            <List />
            Study plan
          </button>
        </div>
      </div>
      {list ? (
        children
      ) : (
        <>
          <div className="tripStats">
            <span>
              <Zap />
              {xp} practice XP · {rank}
            </span>
            <span>
              <Flame />
              {streak} day streak
            </span>
            <span>
              <ShieldCheck />
              {worlds.filter((x) => x.mastered).length} / {worlds.length} mastered
            </span>
            <span>
              {total} / {items.length} solved
            </span>
            <progress max={items.length} value={total} />
          </div>
          <a className="foundationLink" href="/foundations">
            New to DSA? Start with the Foundations Lab <ArrowRight />
          </a>
          <div className="mapChapters">
            {['Core topics', 'Advanced topics'].map((title, i) => {
              const group = worlds.filter((w) => Number(w.id >= 5) === i)
              const target =
                group.find((w) => w.open && !w.cleared) ?? group.find((w) => !w.mastered) ?? group[0]
              return (
                <button
                  key={title}
                  aria-pressed={Number(selected >= 5) === i}
                  onClick={() => select(target.id)}
                >
                  {title} · {group.filter((w) => w.cleared).length}/{group.length}
                </button>
              )
            })}
          </div>
          <div className="worldGrid">
            <Landscape worlds={worlds} active={selected} select={select} />
            <aside className="panel regionInfo" key={selected}>
              <div className="between">
                <div className="eyebrow">
                  <Icon />
                  {w.name}
                </div>
                <small className={'worldStatus ' + (w.open ? 'open' : '')}>{w.level}</small>
              </div>
              <h2>{w.title}</h2>
              <p>{w.goal}</p>
              {w.open ? (
                <>
                  <div className="between">
                    <b>
                      {w.solved.length} / {tasks.length} solved
                    </b>
                    <small>{w.solo.length} independent</small>
                  </div>
                  <div className="segments" aria-hidden="true">
                    {tasks.map((p) => (
                      <span
                        key={p.i}
                        className={s.reviews[p.i]?.solo ? 'solo' : s.reviews[p.i] ? 'guided' : ''}
                      />
                    ))}
                  </div>
                  <div className="nextTask">
                    <small>
                      {w.due.length
                        ? 'Revision due'
                        : w.solved.length === tasks.length
                          ? 'Blank editor challenge'
                          : 'Next exercise'}
                    </small>
                    <b>{w.next.title}</b>
                  </div>
                  <a className="primary" href={taskHref(w.next, s)}>
                    {w.due.length
                      ? 'Start review'
                      : w.solved.length || w.started
                        ? 'Continue training'
                        : 'Start training'}
                    <ArrowRight />
                  </a>
                  <button className="secondary" onClick={() => challenge(selected)}>
                    <Swords />
                    {w.passed ? 'Retake assessment' : 'Take assessment'}
                    {!w.passed && <small>+{checkpointXP} XP</small>}
                  </button>
                  <small className="unlockRule">
                    {w.cleared ? (
                      <>
                        <Check />
                        Checkpoint cleared
                      </>
                    ) : (
                      'Clear this checkpoint by solving two problems, at least one independently, or scoring 3/3 on the assessment.'
                    )}
                  </small>
                </>
              ) : (
                <>
                  <div className="nextTask">
                    <small>
                      <LockKeyhole />
                      Clear these checkpoints first
                    </small>
                    {w.missing.map((id) => (
                      <button key={id} onClick={() => select(id)}>
                        {topics[id]}
                        <ArrowRight />
                      </button>
                    ))}
                  </div>
                  <button className="primary" onClick={() => select(w.missing[0])}>
                    Go to {topics[w.missing[0]]}
                    <ArrowRight />
                  </button>
                  {worlds[w.missing[0]].open && (
                    <button className="secondary" onClick={() => challenge(w.missing[0])}>
                      Test out of {topics[w.missing[0]]}
                    </button>
                  )}
                  <small className="unlockRule">
                    You can practice any problem directly, including topics ahead of your path.
                  </small>
                </>
              )}
            </aside>
          </div>
          <details className="rules">
            <summary>How progression works</summary>
            <p>
              Arrays opens two branches. Follow Linked Lists to Stacks and Queues. Clear both Strings and
              Stacks and Queues to reach Searching and Sorting. That opens Recursion and Backtracking.
              Continue through Trees to Heaps and Graphs. Heaps leads to Greedy. Clear Graphs and Greedy
              for Dynamic Programming. Solve two problems with at least one blank-editor pass, or score
              3/3 on an assessment to clear a checkpoint. A focus topic or a previous solve also gives
              you direct access to that topic.
            </p>
            <p>
              Pass the assessment and solve one problem independently to earn a badge. For mastery, solve
              every problem independently and repeat at least one in the blank editor seven or more days
              after its first solve. Practice results use public examples unless you choose a verified
              judge.
            </p>
          </details>
          <section className="chapter">
            <div className="between wraprow">
              <h2>{w.title} training</h2>
              {w.id !== focus.id && (
                <button onClick={() => select(focus.id)}>
                  <Compass />
                  Return to {focus.title}
                </button>
              )}
            </div>
            <div className="milestones">
              {[
                [w.passed, 'Pass the assessment'],
                [w.solo.length === tasks.length, 'Solve all independently'],
                [w.recall, 'Re-solve after 7 days'],
              ].map(([ok, text]) => (
                <small key={String(text)} className={ok ? 'complete' : ''}>
                  {ok ? <Check /> : <Star />}
                  {String(text)}
                </small>
              ))}
            </div>
            <div className="panel roadTasks">
              {tasks.map((p, i) => {
                const r = s.reviews[p.i],
                  due = w.due.includes(p)
                return (
                  <a key={p.i} href={taskHref(p, s)}>
                    <span className="taskNo">{r ? <Check /> : two(i + 1)}</span>
                    <strong>{p.title}</strong>
                    <small className={p.difficulty.toLowerCase()}>{p.difficulty}</small>
                    <small>
                      {due ? (
                        <>
                          <RotateCcw />
                          Review due
                        </>
                      ) : r?.solo ? (
                        <>
                          <ShieldCheck />
                          Independent
                        </>
                      ) : r ? (
                        <>
                          <Play />
                          Try solo
                        </>
                      ) : (
                        <>
                          <BookOpen />
                          {p.xp} XP solo
                        </>
                      )}
                    </small>
                    <ChevronRight />
                  </a>
                )
              })}
            </div>
          </section>
          <Badges worlds={worlds} />
        </>
      )}
      {quiz !== null && (
        <Assessment s={s} save={save} world={worlds[quiz]} close={() => assess(null)} select={select} />
      )}
    </div>
  )
}
