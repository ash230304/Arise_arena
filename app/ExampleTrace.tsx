import { useEffect, useState } from 'react'
import { Play, Pause, RotateCcw, StepBack, StepForward, Crown } from 'lucide-react'
import { firstExtra, type Problem } from '../lib/catalog'
import { extra } from '../lib/advanced'

import { AdvancedPlayer } from './AdvancedPlayer'
import { advancedViz } from '../lib/advanced-traces'
export function ExampleTrace({ p }: { p: Problem }) {
  if (advancedViz.some((g) => g.modes.includes(p.i)))
    return <AdvancedPlayer key={p.i} problem={p.i} compact />
  return <FixedExample key={p.i} p={p} />
}
function FixedExample({ p }: { p: Problem }) {
  const [step, seek] = useState(0),
    [playing, play] = useState(false)
  const frames = extra[p.i - firstExtra].trace
  const [line, caption] = frames[step]
  const last = frames.length - 1
  const values = line.split('|')
  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => {
      seek(step + 1)
      if (step + 1 === last) play(false)
    }, 3000)
    return () => clearTimeout(t)
  }, [playing, step, last])
  function jump(i: number) {
    play(false)
    seek(i)
  }
  return (
    <div className="radarDemo gymExample">
      <div className="between">
        <strong>Example 1 · step by step</strong>
        <small>
          {step + 1} / {frames.length}
        </small>
      </div>
      <small>Input {JSON.stringify(p.cases[0][0])}</small>
      {p.i === 33 && (
        <div
          className="queenGrid"
          role="img"
          aria-label={'Queen columns by row ' + values.join(' ').replaceAll('*', '')}
        >
          {Array.from({ length: 16 }, (_, i) => (
            <span key={i} className={(Math.floor(i / 4) + i) % 2 ? 'dark' : ''}>
              {Number(values[Math.floor(i / 4)].replace('*', '')) === i % 4 && <Crown />}
            </span>
          ))}
        </div>
      )}
      <div className="demoCells" key={step}>
        {values.map((v, i) => (
          <b className={v.startsWith('*') ? 'lit' : ''} key={i}>
            {v.replace('*', '')}
          </b>
        ))}
      </div>
      <p aria-live="polite">{caption}</p>
      <div className="row">
        <button aria-label="Previous example step" disabled={!step} onClick={() => jump(step - 1)}>
          <StepBack />
        </button>
        <button
          onClick={() => {
            if (step === last) seek(0)
            play(!playing)
          }}
        >
          {playing ? (
            <>
              <Pause />
              Pause
            </>
          ) : step === last ? (
            <>
              <RotateCcw />
              Replay
            </>
          ) : (
            <>
              <Play />
              Play
            </>
          )}
        </button>
        <button aria-label="Next example step" disabled={step === last} onClick={() => jump(step + 1)}>
          <StepForward />
        </button>
      </div>
    </div>
  )
}
