import { useState } from 'react'
import type { Shared } from './Arena'
import { Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { clearAccount } from '../lib/sync'
import { auth, api, localAccounts } from '../lib/client'
import { topics, Problem } from '../lib/catalog'
import { Themes } from './Home'
export default function Account({
  s,
  flush,
  signOut,
  save,
  uid,
  admin,
  route,
  items,
}: Shared & {
  flush: () => Promise<boolean>
  signOut: () => Promise<void>
  uid: string
  admin: boolean
  route: string
  items: Problem[]
}) {
  const [message, msg] = useState(''),
    [i, pick] = useState(0)
  const [busy, wait] = useState(false),
    [visible, reveal] = useState(false)
  const p = items[i]
  if (route === 'admin')
    return admin ? (
      <>
        <h1>Manage lessons</h1>
        <select onChange={(e) => pick(+e.target.value)}>
          {items.map((x) => (
            <option key={x.i} value={x.i}>
              {x.title}
            </option>
          ))}
        </select>
        <form
          key={i}
          onSubmit={async (e) => {
            e.preventDefault()
            try {
              await api('admin', { slug: p.slug, ...Object.fromEntries(new FormData(e.currentTarget)) })
              msg('Saved. Reload to see changes.')
            } catch (e) {
              msg(String(e))
            }
          }}
        >
          {(['task', 'why', 'trap'] as const).map((k) => (
            <label key={k}>
              {k}
              <textarea name={k} defaultValue={p[k]} required />
            </label>
          ))}
          <button className="primary">Publish lesson changes</button>
        </form>
        <p>{message}</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            try {
              await api('admin', Object.fromEntries(new FormData(e.currentTarget)))
              msg('Email approved.')
            } catch (e) {
              msg(String(e))
            }
          }}
        >
          <label>
            Beta address
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </label>
          <button>Approve email</button>
        </form>
      </>
    ) : (
      <h1>Administrator access required</h1>
    )
  const onboarding = route === 'onboarding'
  if (['settings', 'themes', 'profile', 'onboarding'].includes(route))
    return (
      <div className="narrow">
        <div className="eyebrow">Arise Arena</div>
        <h1>{onboarding ? 'Build your roadmap' : 'Training preferences'}</h1>
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            save({
              ...s,
              prefs: {
                ...s.prefs,
                ...(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>),
              },
            })
            if (await flush()) location.assign(new URL('/dashboard', location.origin))
            else msg('Your changes are pending. Retry sync to finish saving.')
          }}
        >
          <div className="grid pair">
            {Object.entries({
              name: 'Preferred name',
              year: 'College year',
              companies: 'Target companies',
              strengths: 'Strengths',
            }).map(([k, t]) => (
              <label key={k}>
                {t}
                <input name={k} defaultValue={s.prefs[k]} maxLength={80} required={k === 'name'} />
              </label>
            ))}
            {Object.entries({
              experience: ['Beginner', 'Intermediate', 'Advanced'],
              language: ['Java', 'JavaScript'],
              timeline: ['30', '7', '60', '90', '180'],
              minutes: ['30', '15', '45', '60', '90'],
              weakness: ['Default sequence', ...topics],
              style: ['Guided', 'Independent'],
              goal: ['1', '2', '3', '5'],
            }).map(([k, list]) => (
              <label key={k}>
                {(
                  {
                    timeline: 'Preparation days',
                    minutes: 'Minutes per day',
                    weakness: 'Focus topic',
                    goal: 'Daily problem goal',
                  } as Record<string, string>
                )[k] || k}
                <select name={k} defaultValue={s.prefs[k]}>
                  {list.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <h3>Theme</h3>
          <div onClick={(e) => e.preventDefault()}>
            <Themes s={s} save={save} />
          </div>
          <button className="primary">{onboarding ? 'Start training' : 'Save preferences'}</button>
        </form>
        {!onboarding && (
          <>
            <a
              className="secondary"
              href={'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(s))}
              download="arena.json"
            >
              Export practice data
            </a>
            {admin && <a href="/admin">Manage lessons</a>}
            {uid ? (
              <>
                <button className="secondary" onClick={signOut}>
                  Sign out
                </button>
                <button
                  onClick={async () => {
                    if (confirm('Permanently delete your account and progress?')) {
                      try {
                        await api('account', undefined, 'DELETE', uid)
                        clearAccount(uid)
                        await auth?.signOut({ scope: 'local' })
                        location.replace(new URL('/login', location.origin))
                      } catch (e) {
                        msg(String(e))
                      }
                    }
                  }}
                >
                  Delete account
                </button>
              </>
            ) : (
              <a href="/login">Log in to sync</a>
            )}
          </>
        )}
        <p>{message}</p>
      </div>
    )
  const signup = route === 'register',
    forgot = route === 'forgot-password',
    reset = route === 'reset-password'
  const title = signup
    ? 'Create account'
    : forgot
      ? 'Send reset link'
      : reset
        ? 'Update password'
        : 'Log in'
  if (uid && !reset)
    return (
      <article className="panel pad auth">
        <h1>Already signed in</h1>
        <a className="primary" href="/dashboard">
          Continue training
        </a>
        <button className="secondary" onClick={signOut}>
          Sign out
        </button>
      </article>
    )
  return (
    <article className="panel pad auth">
      <div className="authScene" aria-hidden="true" />
      <div className="eyebrow">
        <ShieldCheck />
        {localAccounts ? 'Local account' : 'Arise Arena'}
      </div>
      <h1>{title}</h1>
      {auth && (
        <p>
          {forgot
            ? localAccounts
              ? 'Recovery links stay in the private mail folder on this Mac. No email is sent.'
              : 'Enter your account email to receive a reset link.'
            : reset
              ? 'Choose a new password with at least eight characters.'
              : localAccounts
                ? 'Your practice syncs between browsers on this Mac. Use a unique practice password.'
                : 'Keep your roadmap, notes and drafts in sync across devices.'}
        </p>
      )}
      {!auth && (
        <p>
          Account services are not configured on this installation. You can train as a guest and save
          progress in this browser.
        </p>
      )}
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (!auth || busy) return
          wait(true)
          const f = new FormData(e.currentTarget),
            email = String(f.get('email')).trim(),
            password = String(f.get('password'))
          msg('Connecting…')
          try {
            const { error } = signup
              ? await auth.signUp({
                  email,
                  password,
                  options: { emailRedirectTo: location.origin + '/onboarding' },
                })
              : forgot
                ? await auth.resetPasswordForEmail(email, {
                    redirectTo: location.origin + '/reset-password',
                  })
                : reset
                  ? await auth.updateUser({ password })
                  : await auth.signInWithPassword({ email, password })
            if (error) msg(error.message)
            else if (forgot)
              msg(
                localAccounts
                  ? 'If that account exists, the recovery link is in .arena-auth/mail on this Mac.'
                  : 'Check your email for a reset link.',
              )
            else if (signup && !(await auth.getSession()).data.session)
              msg('Check your email to confirm your account.')
            else if (reset) {
              await auth.signOut({ scope: 'local' })
              location.replace(new URL('/login', location.origin))
            } else location.href = signup ? '/onboarding' : '/dashboard'
          } catch (e) {
            msg(String(e))
          } finally {
            wait(false)
          }
        }}
      >
        {!reset && (
          <label>
            Email
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </label>
        )}
        {!forgot && (
          <label>
            Password
            <span className="passwordField">
              <input
                type={visible ? 'text' : 'password'}
                name="password"
                placeholder="At least 8 characters"
                autoComplete={signup || reset ? 'new-password' : 'current-password'}
                minLength={8}
                required
              />
              <button
                type="button"
                aria-label={visible ? 'Hide password' : 'Show password'}
                onClick={() => reveal(!visible)}
              >
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </span>
          </label>
        )}
        <button className="primary" disabled={!auth || busy}>
          {busy ? 'Connecting…' : title}
        </button>
      </form>
      <p role="status">{message}</p>
      {!forgot &&
        !reset &&
        auth &&
        !localAccounts &&
        (['google', 'github'] as const).map((provider) => (
          <button
            key={provider}
            className="secondary"
            onClick={async () => {
              const result = await auth!.signInWithOAuth({
                provider,
                options: { redirectTo: location.origin + '/dashboard' },
              })
              if (result.error) msg(result.error.message)
            }}
          >
            Continue with {provider}
          </button>
        ))}
      <p>
        <a href={signup || forgot ? '/login' : '/register'}>
          {signup || forgot ? 'Log in' : 'Create account'}
        </a>{' '}
        {!forgot && (
          <>
            {' '}
            · <a href="/forgot-password">Forgot password?</a>
          </>
        )}
      </p>
      {process.env.NEXT_PUBLIC_PRIVATE_BETA !== 'true' && <a href="/onboarding">Continue as guest →</a>}
    </article>
  )
}
