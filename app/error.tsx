'use client'
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="app">
      <main className="wrap page">
        <h1>Training interrupted</h1>
        <p>Try loading this view again. Your saved drafts stay in this browser.</p>
        <button className="primary" onClick={reset}>
          Retry
        </button>{' '}
        <a href="/">Return home</a>
      </main>
    </div>
  )
}
