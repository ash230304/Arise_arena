import { Primer } from './Primer'
import { Compare } from './Compare'
import { Equation } from './Challenges'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Code2,
  Compass,
  FlaskConical,
  GraduationCap,
  History,
  Map,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import dynamic from 'next/dynamic'
import { course, modules, prerequisites, type Args, type Topic } from '../../lib/dp/course'
import { key, info, recommend, skills } from '../../lib/dp/progress'
import { stats } from '../../lib/progress'
import type { Shared } from '../Arena'
import { Quiz, Reference, Review } from './Practice'
import { Lab } from './Lab'
import './course.css'
const Code = dynamic(() => import('./Code'), { ssr: false, loading: () => <p>Preparing workspace…</p> })
const pages = [
  'Roadmap',
  'Lesson',
  'Playground',
  'Code',
  'Practice',
  'Revision',
  'Reference',
  'Interview',
  'Diagnostic',
  'Boss',
] as const
type Page = (typeof pages)[number]
export type Go = (page: Page, p?: Topic, args?: Args) => void
export type Props = Shared & { p: Topic; go: Go }
const base = '/learn/dynamic-programming'
function locationState() {
  const url = new URL(location.href)
  const page = url.pathname.endsWith('/playground')
    ? 'Playground'
    : (pages.find((v) => v === url.searchParams.get('view')) ?? 'Roadmap')
  return {
    page,
    id: url.searchParams.get('problem'),
    input: url.searchParams.get('input'),
    method: url.searchParams.get('method'),
  }
}
const ranks = [
  'DP Explorer',
  'Recursion Apprentice',
  'State Builder',
  'Transition Specialist',
  'Memoization Master',
  'Tabulation Expert',
  'Optimization Specialist',
  'Pattern Architect',
  'Advanced DP Engineer',
  'DP Grandmaster',
]
export default function Course({ s, save }: Shared) {
  const [route, set] = useState(locationState)
  const latest = useRef({ s, save })
  useEffect(() => {
    latest.current = { s, save }
  })
  useEffect(() => {
    const back = () => set(locationState())
    window.addEventListener('popstate', back)
    let active = Date.now()
    function track() {
      active = Date.now()
    }
    document.addEventListener('pointerdown', track)
    document.addEventListener('keydown', track)
    const timer = setInterval(() => {
      if (document.hidden || Date.now() - active > 120000) return
      const { s, save } = latest.current
      save({ ...s, prefs: { ...s.prefs, dpSeconds: String((Number(s.prefs.dpSeconds) || 0) + 30) } })
    }, 30000)
    return () => {
      clearInterval(timer)
      window.removeEventListener('popstate', back)
      document.removeEventListener('pointerdown', track)
      document.removeEventListener('keydown', track)
    }
  }, [])
  const { page } = route
  const next = recommend(s)
  const p = course.find((t) => t.id === (route.id || s.prefs.dpLast)) ?? next
  const go: Go = (view, t = p, args) => {
    const params = new URLSearchParams({ problem: t.id })
    if (args) params.set('input', JSON.stringify(args))
    if (view !== 'Playground') params.set('view', view)
    history.pushState(null, '', base + (view === 'Playground' ? '/playground' : '') + '?' + params)
    set(locationState())
    if (['Lesson', 'Code', 'Playground'].includes(view))
      save({ ...s, prefs: { ...s.prefs, dpLast: t.id } })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const props = { p, s, save, go }
  const icons = [Map, BookOpen, FlaskConical, Code2, BrainCircuit, History, Compass, GraduationCap]
  const hidden = ['Interview', 'Diagnostic', 'Practice', 'Boss'].includes(page)
  return (
    <div className="dp" data-still={s.prefs.dpStill === 'yes'}>
      <nav aria-label="DP workspace">
        {pages.slice(0, 8).map((v, i) => {
          const Icon = icons[i]
          return (
            <button
              key={v}
              aria-current={page === v ? 'page' : undefined}
              onClick={() =>
                go(v, v === 'Interview' ? (course.find((t) => !info(s, t).attempts) ?? next) : p)
              }
            >
              <Icon />
              {v}
            </button>
          )
        })}
      </nav>
      {['Lesson', 'Code', 'Playground'].includes(page) && (
        <div className="dpRow dpTitle">
          <div>
            <small>
              MODULE {String(p.module).padStart(2, '0')} / {modules[p.module]}
            </small>
            <h1>{p.title}</h1>
          </div>
          <select
            aria-label="Problem"
            value={p.id}
            onChange={(e) =>
              go(
                page,
                course.find((t) => t.id === e.target.value),
              )
            }
          >
            {course.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>
      )}
      <div key={page + p.id}>
        {page === 'Roadmap' ? (
          <Home {...props} next={next} />
        ) : page === 'Lesson' ? (
          <Lesson {...props} />
        ) : page === 'Playground' ? (
          <Lab
            key={JSON.stringify([route.input, route.method])}
            {...props}
            initial={route.input}
            method={route.method}
          />
        ) : page === 'Code' || page === 'Interview' ? (
          <Code {...props} interview={page === 'Interview'} />
        ) : page === 'Revision' ? (
          <Review {...props} />
        ) : page === 'Reference' ? (
          <Reference {...props} />
        ) : hidden ? (
          <Quiz {...props} mode={page} />
        ) : null}
      </div>
    </div>
  )
}
function Home({ s, save, go, p, next }: Props & { next: Topic }) {
  const [list, toggle] = useState(false),
    [zoom, scale] = useState(1),
    [open, expand] = useState<number | null>(next.module)
  const all = course.map((t) => info(s, t)),
    solved = all.filter((a) => a.solved).length,
    solo = all.filter((a) => a.solo).length
  const percent = Math.round((100 * all.reduce((n, a) => n + a.level, 0)) / (5 * all.length))
  const xp = Object.entries(s.events).reduce(
    (sum, [id, v]) => sum + (id.startsWith('dp:') ? v.xp : 0),
    0,
  )
  const levels = modules.map((_, i) => course.filter((t) => t.module === i).map((t) => info(s, t)))
  const mastered = levels.filter((a) => a.every((t) => t.level === 5)).length
  const drag = useRef<{ left: number; top: number; x: number; y: number } | null>(null)
  const rank = Math.min(9, Math.floor(percent / 10))
  return (
    <>
      <section className="dpHero">
        <div>
          <small>ARISE / ALGORITHM LAB · {ranks[rank]}</small>
          <h1>Master Dynamic Programming</h1>
          <p>Turn impossible problems into smaller decisions.</p>
          <div className="dpRow">
            <button className="dpHot" onClick={() => go('Lesson', p)}>
              Continue learning <ArrowRight />
            </button>
            <button onClick={() => go('Lesson', course[0])}>Start from scratch</button>
            <button onClick={() => go('Diagnostic')}>Take diagnostic test</button>
          </div>
        </div>
        <div
          className="dpDial"
          style={{ background: 'conic-gradient(var(--gold) ' + percent + '%,var(--line) 0)' }}
        >
          <div>
            <b>{percent}%</b>Mastery
          </div>
        </div>
      </section>
      <div className="dpStats">
        {[
          ['Problems solved', solved + ' / ' + all.length],
          ['Patterns mastered', mastered + ' / 21'],
          ['Arena streak', stats(s).streak + ' days'],
          ['Independent', solved ? Math.round((100 * solo) / solved) + '%' : '—'],
          ['Revision due', all.filter((a) => a.dueNow).length],
          ['Active study', Math.floor((+s.prefs.dpSeconds || 0) / 60) + ' min'],
          ['Practice XP', xp],
        ].map(([l, v]) => (
          <div key={l}>
            <strong>{v}</strong>
            {l}
          </div>
        ))}
      </div>
      <div className="dpRow dpQuick">
        <button onClick={() => go('Reference')}>Explore all patterns</button>
        <button onClick={() => go('Playground')}>Open DP playground</button>
        <button onClick={() => go('Interview', course.find((t) => !info(s, t).attempts) ?? next)}>
          Start interview mode
        </button>
      </div>
      <div className="dpSplit">
        <section className="dpBox">
          <div className="dpRow">
            <h2>Learning roadmap</h2>
            <button onClick={() => toggle(!list)}>{list ? 'Map view' : 'Compact list'}</button>
            {!list && (
              <>
                <button aria-label="Zoom out" onClick={() => scale(Math.max(0.75, zoom - 0.25))}>
                  <ZoomOut />
                </button>
                <button aria-label="Zoom in" onClick={() => scale(Math.min(2, zoom + 0.25))}>
                  <ZoomIn />
                </button>
              </>
            )}
          </div>
          <div
            className="dpPan"
            tabIndex={0}
            onPointerDown={(e) => {
              if (list || e.pointerType !== 'mouse' || (e.target as Element).closest('button')) return
              const el = e.currentTarget
              drag.current = { left: el.scrollLeft, top: el.scrollTop, x: e.clientX, y: e.clientY }
              el.setPointerCapture(e.pointerId)
            }}
            onPointerMove={(e) => {
              const d = drag.current
              if (d && e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.scrollLeft = d.left + d.x - e.clientX
                e.currentTarget.scrollTop = d.top + d.y - e.clientY
              }
            }}
            onLostPointerCapture={() => {
              drag.current = null
            }}
          >
            <div className={list ? 'dpList' : 'dpMap'} style={{ zoom: list ? 1 : zoom }}>
              {modules.map((m, i) => {
                const topics = course.filter((t) => t.module === i),
                  data = levels[i],
                  prereq = prerequisites[i],
                  level = Math.min(...data.map((t) => t.level))
                const state = data.some((t) => t.dueNow)
                  ? 'Revision required'
                  : level === 5
                    ? 'Mastered'
                    : level >= 4
                      ? 'Completed'
                      : next.module === i
                        ? 'Recommended'
                        : data.some((t) => t.level)
                          ? 'In progress'
                          : prereq.some((j) => levels[j].every((t) => t.level < 2))
                            ? 'Prerequisites recommended'
                            : 'Available'
                return (
                  <div key={m} className="dpStation" data-recommended={next.module === i}>
                    <button aria-expanded={open === i} onClick={() => expand(open === i ? null : i)}>
                      <b>{String(i).padStart(2, '0')}</b>
                      <span>
                        {m}
                        <small>
                          {state} ·{' '}
                          {Math.round((data.reduce((sum, t) => sum + t.level, 0) * 20) / data.length)}%
                        </small>
                      </span>
                      <ArrowRight />
                    </button>
                    {open === i && (
                      <div>
                        <p>
                          {topics[0].difficulty} · {topics.length} problem
                          {topics.length === 1 ? '' : 's'} · ~{topics.length * (i < 3 ? 20 : 35)} min ·
                          Level {level}/5
                        </p>
                        <p>Builds on {prereq.map((j) => modules[j]).join(', ') || 'basic functions'}</p>
                        {topics.map((t) => (
                          <button
                            key={t.id}
                            onClick={() => go(info(s, t).dueNow ? 'Code' : 'Lesson', t)}
                          >
                            {info(s, t).dueNow ? 'Revise' : 'Study'} · {t.title}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
        <aside>
          <section className="dpBox">
            <small>SUGGESTED NEXT</small>
            <h2>{next.title}</h2>
            <p>
              {info(s, next).dueNow
                ? 'Time for a fresh attempt from memory.'
                : info(s, next).fail
                  ? 'Revisit your last failed practice check.'
                  : next.task}
            </p>
            <button className="dpHot" onClick={() => go(info(s, next).dueNow ? 'Code' : 'Lesson', next)}>
              Open {next.title} <ArrowRight />
            </button>
          </section>
          <section className="dpBox">
            <h3>Evidence of learning</h3>
            <p>
              Practice levels run from first correct checks to a solo solution and a delayed repeat.
              Opening a page earns nothing.
            </p>
            {[
              ['Zero hint solve', solo > 0],
              ['First grid solved', levels[3].some((t) => t.solved)],
              ['Two agents', levels[4][0].solved],
              ['Seven-day recall', all.some((t) => t.has('retained'))],
              ['Boss cleared', all.some((t) => t.has('boss'))],
            ].map(([name, ok]) => (
              <p key={String(name)}>
                {ok ? '✓' : '○'} {name}
              </p>
            ))}
            <label>
              <input
                type="checkbox"
                checked={s.prefs.dpStill === 'yes'}
                onChange={(e) =>
                  save({ ...s, prefs: { ...s.prefs, dpStill: e.target.checked ? 'yes' : 'no' } })
                }
              />{' '}
              Reduce effects
            </label>
          </section>
        </aside>
      </div>
    </>
  )
}
function Lesson(props: Props) {
  const { p, s, save, go } = props
  const [step, set] = useState(
    Math.max(0, Math.min(10, Math.floor(Number(s.prefs[key(p, 'step')]) || 0))),
  )
  function move(i: number) {
    set(i)
    save({ ...s, prefs: { ...s.prefs, [key(p, 'step')]: String(i), dpLast: p.id } })
  }
  const a = info(s, p)
  const words = [
    'Understand',
    'Decisions',
    'Parameters',
    'State',
    'Recurrence',
    'Bases',
    'Overlap',
    'Memoize',
    'Tabulate',
    'Compress',
    'Reconstruct',
  ]
  const guide = [
    p.task,
    p.idea,
    'Inputs · ' + p.names.join(', ') + '. Which information changes between smaller instances?',
    p.state,
    p.formula,
    p.base,
    p.id === 'factorial'
      ? 'Every call has a different argument. Caching would add overhead.'
      : 'Draw two branches. If both request the same state, the answer can be reused because the state captures every remaining constraint.',
    'Look up a state before branching. Store its answer only after every needed child returns. Include the call stack in your space budget.',
    p.order,
    p.cost +
      '. Keep only values still read by later states. Discarding parents can make reconstruction harder.',
    'Save the winning predecessor at each choice. Follow these links from the answer. For a count, following one valid route gives an example, not the full count.',
  ]
  return (
    <>
      <div className="dpSplit">
        <section className="dpBox">
          <small>THINK IT THROUGH · {step + 1} / 11</small>
          <h2>{words[step]}</h2>
          <p>{guide[step]}</p>
          <div className="dpRow">
            {words.map((word, i) => (
              <button key={word} aria-pressed={i === step} onClick={() => move(i)}>
                {word}
              </button>
            ))}
          </div>
          <div className="dpRow">
            <button disabled={!step} onClick={() => move(step - 1)}>
              Back
            </button>
            <button className="dpHot" onClick={() => (step === 10 ? go('Code') : move(step + 1))}>
              {step === 10 ? 'Implement' : 'Next'} <ArrowRight />
            </button>
          </div>
        </section>
        <aside className="dpBox">
          <small>PROGRESS · {a.level}/5</small>
          <h3>{modules[p.module]}</h3>
          <p>{p.trap}</p>
          <label>
            Confidence{' '}
            <select
              value={a.confidence}
              onChange={(e) =>
                save({ ...s, prefs: { ...s.prefs, [key(p, 'confidence')]: e.target.value } })
              }
            >
              {['Unrated', 'Lost', 'Unsure', 'Getting there', 'Confident', 'Can teach'].map((v, i) => (
                <option key={v} value={i}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <p>{skills.filter(a.has).join(' · ') || 'No checks passed yet'}</p>
          <button onClick={() => go('Boss')}>Module boss</button>
        </aside>
      </div>
      <Primer p={p} />
      <Lab {...props} />
      <Equation {...props} />
      <Compare {...props} />
      <Quiz {...props} mode="Lesson" />
      <section className="dpBox">
        <h2>Transfer challenge</h2>
        <p>{p.transfer}</p>
        <div className="dpRow">
          <button className="dpHot" onClick={() => go('Code')}>
            Code from scratch
          </button>
          <button onClick={() => go('Lesson', course[(course.indexOf(p) + 1) % course.length])}>
            Next problem
          </button>
        </div>
      </section>
    </>
  )
}
