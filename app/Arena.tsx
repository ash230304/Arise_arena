'use client'
import dynamic from 'next/dynamic'
import { useState, useEffect, useRef } from 'react'
import {
  ArrowRight,
  ChevronDown,
  Menu,
  X,
  Flame,
  Zap,
  Trophy,
  Bookmark,
  SunMoon,
  LayoutDashboard,
  Target,
  RotateCcw,
} from 'lucide-react'
import { catalog, topics, Problem } from '../lib/catalog'
import { initial, State, stats } from '../lib/progress'
import { Sync, SyncStatus } from '../lib/sync'
import { combineGuest } from '../lib/merge'
import { auth, api, localAccounts } from '../lib/client'
import Foundations from './Foundations'
import Radar from './Radar'
import { Insights, Achievements } from './Insights'
import { longestStreak, matchesExercise } from '../lib/insights'
import { predictLink } from '../lib/predictions'
import { PracticeContext, PracticeSummary } from './Prediction'
import Sprint, { SprintCard } from './Sprint'
import { Visualizer } from './Visualizer'
import { Home } from './Home'
import Revision, { Daily, DailyCard } from './Revision'
import { revisionPlan } from '../lib/revision'
import Gym from './Gym'
import Roadmap, { Badges } from './Roadmap'
import { mastery, recommended, taskHref } from '../lib/mastery'
import Account from './Account'
export type Shared = { s: State; save: (s: State) => void }
const DynamicCourse = dynamic(() => import('./dp/Course'), {
  ssr: false,
  loading: () => (
    <div role="status" className="dpLoading">
      Loading DP workspace…
    </div>
  ),
})
const links = [
  ['Dashboard', 'dashboard'],
  ['Summit Sprint', 'sprint'],
  ['Roadmap', 'roadmap'],
  ['DP Lab', 'learn/dynamic-programming'],
  ['Foundations Lab', 'foundations'],
  ['Analytics', 'analytics'],
  ['Achievements', 'achievements'],
  ['Problems', 'problems'],
  ['Pattern Radar', 'pattern-radar'],
  ['Visualizer', 'visualizer'],
  ['Daily challenge', 'daily-challenge'],
  ['Revision', 'revision'],
  ['Bookmarks', 'bookmarks'],
  ['Notes', 'notes'],
  ['Settings', 'settings'],
]
function Nav({ signed }: { signed: boolean }) {
  const [open, set] = useState(false)
  return (
    <header>
      <div className="wrap between">
        <a className="brand" href="/">
          <svg viewBox="0 0 44 40" width="39">
            <path fill="currentColor" d="M0 37 21 1h5L11 37zm16 0 11-28 17 28H33l-5-11-4 11z" />
          </svg>
          Arise <span>Arena</span>
        </a>
        <nav className={open ? 'open' : ''}>
          <a className="mobileLogin" href={signed ? '/settings' : '/login'}>
            {signed ? 'Account' : 'Log in'}
          </a>
          <details>
            <summary>
              Explore <ChevronDown />
            </summary>
            <div className="panel">
              {links.map(([x, y]) => (
                <a href={'/' + y} key={y}>
                  {x}
                </a>
              ))}
            </div>
          </details>
          <a href="/roadmap">Roadmaps</a>
          <a href="/coding-gym">Coding Gym</a>
          <a href="/playground">Playground</a>
          <a href="/#pricing">Pricing</a>
          <a href="/#community">Community</a>
        </nav>
        <div className="row actions">
          <a href="/themes" aria-label="Themes">
            <SunMoon />
          </a>
          <a href={signed ? '/settings' : '/login'}>{signed ? 'Account' : 'Log in'}</a>
          <a className="primary" href={signed ? '/dashboard' : '/onboarding'}>
            {signed ? 'Dashboard' : 'Start Free'} <ArrowRight />
          </a>
          <button aria-label="Toggle menu" onClick={() => set(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
export default function Arena({
  route,
  slug,
  lesson,
}: {
  lesson?: string
  route: string
  slug?: string
}) {
  const [s, set] = useState(initial),
    [ready, start] = useState(false),
    [uid, user] = useState(''),
    [message, msg] = useState(''),
    [admin, allow] = useState(false),
    [items, update] = useState(catalog)
  const sync = useRef<Sync | null>(null)
  const [syncStatus, status] = useState<SyncStatus>('Saved')
  const [email, setEmail] = useState('')
  const [guest, offer] = useState<State | null>(null)
  const [verified, setVerified] = useState(0)
  const [blocked, block] = useState(false)
  const flush = () => sync.current?.flush() ?? Promise.resolve(true)
  useEffect(() => {
    let live = true
    let currentId = ''
    const resume = () => {
      void sync.current?.flush()
    }
    const hidden = () => {
      if (document.hidden) resume()
    }
    const restored = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload()
    }
    window.addEventListener('online', resume)
    window.addEventListener('pageshow', restored)
    document.addEventListener('visibilitychange', hidden)
    const subscription = auth?.onAuthStateChange((event, session) => {
      if (
        currentId &&
        (event === 'SIGNED_OUT' || (event === 'SIGNED_IN' && session?.user.id !== currentId))
      ) {
        sync.current?.close()
        set(initial)
        location.replace(new URL('/login', location.origin))
      }
    }).data.subscription
    async function load() {
      try {
        const session = (await auth?.getSession())?.data.session
        if (!live) return
        const raw = localStorage.getItem('arena')
        if (!session) {
          if (raw) set(JSON.parse(raw))
          return
        }
        const id = session.user.id
        currentId = id
        const data = await api('account', undefined, 'GET', id)
        if (!live) return
        const connection = new Sync(id, data, set, status)
        sync.current = connection
        user(id)
        setEmail(session.user.email || '')
        allow(data.admin)
        setVerified(data.xp || 0)
        set(connection.pending?.next ?? connection.base)
        if (raw && localStorage.getItem('guestSkipped') !== id) offer(JSON.parse(raw))
        if (connection.pending) await connection.flush()
      } catch (e) {
        if (live) {
          msg(String(e))
          block(!!currentId)
        }
      } finally {
        if (live) start(true)
      }
    }
    load()
    if (auth)
      api('content')
        .then((rows) => {
          if (live) update(catalog.map((p) => ({ ...p, ...rows[p.slug] })))
        })
        .catch(() => {})
    return () => {
      live = false
      subscription?.unsubscribe()
      sync.current?.close()
      window.removeEventListener('online', resume)
      window.removeEventListener('pageshow', restored)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [])
  function save(next: State) {
    if (!ready || blocked) return
    set(next)
    if (uid) sync.current?.save(next)
    else
      try {
        localStorage.setItem('arena', JSON.stringify(next))
        localStorage.removeItem('guestSkipped')
      } catch {
        msg('Storage full. Export your progress in Settings.')
      }
  }
  async function signOut() {
    if (!(await flush())) {
      msg('Sync pending. Resolve changes or retry before signing out.')
      return
    }
    const result = await auth?.signOut({ scope: 'local' })
    if (result?.error) {
      msg(result.error.message)
      return
    }
    location.replace(new URL('/login', location.origin))
  }
  const shared = { s, save },
    p = items.find((p) => p.slug === slug) ?? items[2]
  const gated =
    process.env.NEXT_PUBLIC_PRIVATE_BETA === 'true' &&
    !uid &&
    route &&
    !['register', 'login', 'forgot-password', 'reset-password', 'pricing', 'community'].includes(route)
  const gym =
    (slug && ['problems', 'coding-gym', 'learn', 'pattern-radar', 'revision'].includes(route)) ||
    route === 'playground'
  return (
    <PracticeContext.Provider value={shared}>
      <div className="app" data-theme={s.prefs.theme}>
        <Nav signed={!!uid} />
        {message && (
          <div className="notice" role="alert">
            {message}{' '}
            {blocked && (
              <>
                <button onClick={() => location.reload()}>Retry</button>
                <button onClick={signOut}>Sign out</button>
              </>
            )}
          </div>
        )}
        {uid && (
          <div className="syncbar">
            <div className="wrap between">
              <a href="/settings">{email}</a>
              <div className="row">
                <small role="status">
                  {syncStatus === 'Saved'
                    ? localAccounts
                      ? 'Synced on this Mac'
                      : 'Cloud synced'
                    : syncStatus}
                </small>
                {syncStatus === 'Retry sync' && <button onClick={flush}>Retry</button>}
              </div>
            </div>
          </div>
        )}
        {syncStatus === 'Resolve changes' && (
          <div className="notice" role="alert">
            Another session changed the same work. Choose which version to keep for overlapping edits.
            Other changes will merge.
            {(['local', 'remote'] as const).map((choice) => (
              <button
                className="secondary"
                key={choice}
                onClick={() => {
                  const c = sync.current
                  if (c?.conflict) {
                    c.reconcile(c.conflict, choice)
                    void c.flush()
                  }
                }}
              >
                {choice === 'local' ? 'Use this browser' : 'Use saved version'}
              </button>
            ))}
          </div>
        )}
        {guest && uid && (
          <div className="notice">
            Add guest practice from this browser? Existing account drafts and preferences take priority.
            <button
              className="primary"
              onClick={async () => {
                const raw = localStorage.getItem('arena')
                save(combineGuest(guest, s))
                if (await flush()) {
                  if (localStorage.getItem('arena') === raw) localStorage.removeItem('arena')
                  offer(null)
                  location.reload()
                }
              }}
            >
              Import guest progress
            </button>
            <button
              onClick={() => {
                localStorage.setItem('guestSkipped', uid)
                offer(null)
              }}
            >
              Keep separate
            </button>
          </div>
        )}
        {blocked ? (
          <main className="wrap page">
            <h1>Account unavailable</h1>
            <p>Your saved work is unchanged. Retry the connection or sign out to continue as a guest.</p>
          </main>
        ) : ['', 'pricing', 'community'].includes(route) ? (
          <Home {...shared} />
        ) : !ready ? (
          <main className="wrap page">Loading training…</main>
        ) : gated ? (
          <main className="wrap page">
            <h1>Private beta</h1>
            <p>Sign in with an approved email to continue.</p>
            <a className="primary" href="/login">
              Log in
            </a>
          </main>
        ) : route === 'daily-challenge' ? (
          <Daily {...shared} items={items} />
        ) : route === 'learn' && slug === 'dynamic-programming' ? (
          <main className="wrap page">
            <DynamicCourse {...shared} />
          </main>
        ) : gym ? (
          <Gym {...shared} p={p} route={route} />
        ) : (
          <main className="wrap page">
            {[
              'login',
              'register',
              'forgot-password',
              'reset-password',
              'admin',
              'settings',
              'themes',
              'profile',
              'onboarding',
            ].includes(route) ? (
              <Account
                flush={flush}
                signOut={signOut}
                {...shared}
                route={route}
                uid={uid}
                admin={admin}
                items={items}
              />
            ) : route === 'sprint' ? (
              <Sprint {...shared} />
            ) : route === 'analytics' ? (
              <Insights s={s} items={items} />
            ) : route === 'achievements' ? (
              <Achievements s={s} items={items} />
            ) : route === 'foundations' ? (
              <Foundations {...shared} slug={slug} />
            ) : route === 'pattern-radar' ? (
              <Radar {...shared}>
                <Study {...shared} items={items} route={route} />
              </Radar>
            ) : route === 'revision' ? (
              <Revision {...shared} items={items} />
            ) : route === 'roadmap' ? (
              <Roadmap {...shared} items={items}>
                <Study {...shared} verified={uid ? verified : undefined} items={items} route={route} />
              </Roadmap>
            ) : route === 'visualizer' ? (
              <Visualizer lesson={lesson} slug={slug} />
            ) : (
              <Study {...shared} verified={uid ? verified : undefined} items={items} route={route} />
            )}
          </main>
        )}
      </div>
    </PracticeContext.Provider>
  )
}
function Study({
  s,
  save,
  items,
  route,
  verified,
}: Shared & { items: Problem[]; route: string; verified?: number }) {
  const [query, search] = useState(''),
    [topic, select] = useState(''),
    [difficulty, filter] = useState(''),
    [progress, setProgress] = useState('')
  const { xp, streak, rate, rank } = stats(s),
    r = s.reviews,
    now = Date.now()
  const reviews = items.filter((p) => r[p.i]).sort((a, b) => r[a.i].due - r[b.i].due)
  const due = reviews.filter((p) => r[p.i].due <= now)
  const plan = [...items].sort(
    (a, b) => Number(b.topic === s.prefs.weakness) - Number(a.topic === s.prefs.weakness),
  )
  const worlds = mastery(s, items, now)
  const next = recommended(worlds, s).next
  const dashboard = route === 'dashboard'
  const pattern = route === 'pattern-radar',
    road = route === 'roadmap'
  const list = (road ? plan : items).filter(
    (p) =>
      (!topic || topic === p.topic) &&
      (!difficulty || p.difficulty === difficulty) &&
      matchesExercise(p, s, query, progress, now, route === 'notes') &&
      (route !== 'bookmarks' || s.stars.includes(p.i)) &&
      (route !== 'notes' || s.notes[p.i]),
  )
  const goal = Number(s.prefs.goal || 1)
  const today = new Set(
    s.history
      .filter((e) => e.ok && new Date(e.at).toDateString() === new Date(now).toDateString())
      .map((e) => e.i),
  ).size
  return (
    <>
      {!road && !pattern && (
        <>
          <div className="eyebrow">
            <LayoutDashboard /> {rank} · {xp} practice XP{' '}
            {verified !== undefined && <>· {verified} verified XP</>}
          </div>
          <h1>
            {dashboard
              ? 'Welcome, ' + (s.prefs.name || 'coder')
              : links.find((x) => x[1] === route)?.[0] || 'Coding Gym'}
          </h1>
        </>
      )}
      {dashboard ? (
        <>
          <div className="grid metrics">
            {[
              [reviews.length + '/' + items.length, 'Problems solved'],
              [reviews.filter((p) => r[p.i].solo).length, 'Blank editor solves'],
              [streak, 'Day streak'],
              [rate, 'Day 7 independent recall'],
            ].map(([v, l]) => (
              <article key={l}>
                <strong>{v}</strong>
                <p>{l}</p>
              </article>
            ))}
          </div>
          <SprintCard s={s} />
          <article className="panel pad mission">
            <div className="eyebrow">
              <Flame /> Today’s mission · {s.prefs.minutes || 30} min
            </div>
            <h2>{next.title}</h2>
            <p>
              {due.length} reviews due · {today} of {goal} problem{goal > 1 ? 's' : ''} today
            </p>
            <a className="primary" href={taskHref(next, s, now)}>
              Continue training <ArrowRight />
            </a>
            <a className="secondary" href="/roadmap">
              Skill map <ArrowRight />
            </a>
            <a className="secondary" href="/foundations">
              Foundations Lab <ArrowRight />
            </a>
            <a className="secondary" href="/pattern-radar">
              <Target />
              Pattern Radar
            </a>
            <a className="secondary" href="/visualizer">
              Algorithm Visualizer <ArrowRight />
            </a>
          </article>
          <div className="revGrid">
            <a href="/revision" className="dailyCard">
              <div>
                <div className="eyebrow">
                  <RotateCcw />
                  Smart Revision
                </div>
                <h3>{due.length} reviews due</h3>
                <small>Practice weak topics and revisit mistakes</small>
              </div>
              <ArrowRight />
            </a>
            <DailyCard plan={revisionPlan(s, items, now)} />
          </div>
          <PracticeSummary />
          <div className="grid pair">
            <article>
              <h2>Topic progress</h2>
              <a href="/analytics">
                Explore training activity <ArrowRight />
              </a>
              {topics.map((t) => {
                const total = items.filter((p) => p.topic === t),
                  n = total.filter((p) => r[p.i]).length
                return (
                  <div key={t}>
                    {t} · {n}/{total.length}
                    <progress value={n} max={total.length} />
                  </div>
                )
              })}
            </article>
            <article>
              <h2>Recent submissions</h2>
              {s.history.slice(0, 6).map((x, i) => (
                <p key={i}>
                  <a href={'/coding-gym/' + items[x.i].slug}>{items[x.i].title}</a> ·{' '}
                  {x.ok ? 'Passed' : 'Retry'} · {x.lang}
                </p>
              ))}
              {!s.history.length && <p>Submit a solution to start your history.</p>}
              <a href="/revision">Review queue →</a>
            </article>
          </div>
          <h2>
            <Trophy /> <a href="/achievements">Achievements</a>
          </h2>
          <p>
            {reviews.length ? 'First Accepted' : 'Submit one passing solution for First Accepted.'}{' '}
            {reviews.some((p) => r[p.i].solo) && ' · Blank Editor Champion'}{' '}
            {longestStreak(s) >= 7 && ' · Seven Days of Discipline'}
          </p>
          <Badges worlds={worlds} />
          <p>
            Practice XP includes local work. Day 7 recall counts first solves repeated in Blank editor
            7–8 days later, once that window closes. Assistance outside the app cannot be measured.
          </p>
        </>
      ) : (
        <>
          <p>
            {pattern
              ? 'Identify the most useful clue before writing code. Patterns are clues, not guarantees.'
              : road
                ? `${s.prefs.timeline || 30}-day plan · ${s.prefs.minutes || 30} minutes daily · ${reviews.length}/${items.length} solved`
                : 'Choose an exercise to start training. Work from a guided explanation to a blank editor.'}
          </p>
          <div className="row wraprow filters">
            <input
              type="search"
              aria-label="Search"
              placeholder={
                road || pattern
                  ? 'Search problems…'
                  : route === 'notes'
                    ? 'Search your notes…'
                    : 'Search title, pattern or AA-001…'
              }
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select aria-label="Topic" value={topic} onChange={(e) => select(e.target.value)}>
              {['', ...topics].map((t) => (
                <option value={t} key={t}>
                  {t || 'All topics'}
                </option>
              ))}
            </select>
            <select aria-label="Difficulty" value={difficulty} onChange={(e) => filter(e.target.value)}>
              {['', 'Easy', 'Medium', 'Hard'].map((t) => (
                <option key={t} value={t}>
                  {t || 'All difficulties'}
                </option>
              ))}
            </select>
            <select
              aria-label="Practice status"
              value={progress}
              onChange={(e) => setProgress(e.target.value)}
            >
              <option value="">All statuses</option>
              <option value="unsolved">Unsolved</option>
              <option value="guided">Guided only</option>
              <option value="independent">Independent</option>
              <option value="due">Review due</option>
              <option value="retry">Missed prediction</option>
              <option value="bookmarked">Bookmarked</option>
            </select>
          </div>
          <div className="filterCount">
            <span role="status">
              {list.length} {list.length === 1 ? 'exercise' : 'exercises'}
            </span>
            {(query || topic || difficulty || progress) && (
              <button
                onClick={() => {
                  search('')
                  select('')
                  filter('')
                  setProgress('')
                }}
              >
                Clear filters
              </button>
            )}
          </div>
          <div className="panel list">
            {list.map((p) => (
              <div key={p.i} className="row">
                <button
                  aria-label={'Bookmark ' + p.title}
                  onClick={() =>
                    save({
                      ...s,
                      stars: s.stars.includes(p.i)
                        ? s.stars.filter((n) => n !== p.i)
                        : [...s.stars, p.i],
                    })
                  }
                >
                  <Bookmark fill={s.stars.includes(p.i) ? 'currentColor' : 'none'} />
                </button>
                <a
                  href={
                    progress === 'retry'
                      ? predictLink(p.i)
                      : progress === 'due'
                        ? '/revision/' + p.slug
                        : '/' + (pattern || route === 'problems' ? route : 'coding-gym') + '/' + p.slug
                  }
                >
                  <div>
                    {road && (
                      <small>
                        Day{' '}
                        {1 +
                          Math.floor(
                            (plan.indexOf(p) * Number(s.prefs.timeline || 30)) / items.length,
                          )}{' '}
                        ·{' '}
                      </small>
                    )}
                    {p.title}
                    {route === 'notes' && <p>{s.notes[p.i]}</p>}
                  </div>
                  <small>{p.topic}</small>
                  <small className={p.difficulty.toLowerCase()}>{p.difficulty}</small>
                  <small>
                    {!r[p.i] ? (
                      <>
                        <Zap />
                        {p.xp} XP
                      </>
                    ) : due.includes(p) ? (
                      'Review due'
                    ) : r[p.i].solo ? (
                      'Independent'
                    ) : (
                      'Guided'
                    )}
                  </small>
                  <ArrowRight />
                </a>
              </div>
            ))}
            {!list.length && (
              <div className="pad">
                No matching exercises. <a href="/coding-gym">Browse Coding Gym</a>
              </div>
            )}
          </div>
        </>
      )}
    </>
  )
}
