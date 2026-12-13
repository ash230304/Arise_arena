import { useId } from 'react'
type Diagram = {
  points: [number, number][]
  links: [from: number, to: number, active: number, weight?: number][]
  directed: boolean
}
const diagrams: Record<number, Diagram> = {
  13: {
    points: [
      [40, 95],
      [185, 34],
      [185, 156],
      [330, 95],
    ],
    links: [
      [0, 1, 1],
      [0, 2, 1],
      [1, 3, 2],
      [2, 3, 2],
    ],
    directed: false,
  },
  14: {
    points: [
      [40, 42],
      [330, 42],
      [185, 151],
    ],
    links: [
      [0, 1, 1, 9],
      [0, 2, 1, 2],
      [2, 1, 2, 2],
    ],
    directed: true,
  },
  15: {
    points: [
      [56, 36],
      [56, 154],
      [308, 95],
    ],
    links: [
      [0, 2, 1],
      [1, 2, 2],
    ],
    directed: true,
  },
  16: {
    points: [
      [40, 95],
      [136, 95],
      [234, 95],
      [330, 95],
    ],
    links: [
      [0, 1, 0],
      [2, 3, 1],
      [1, 2, 2],
    ],
    directed: false,
  },
}
export function PatternGraph({ id, index, cells }: { id: number; index: number; cells: string }) {
  const marker = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { points, links, directed } = diagrams[id]
  const labels = cells.split('|')
  return (
    <svg
      className="patternGraph"
      viewBox="0 0 370 190"
      role="img"
      aria-label={labels.join(', ').replaceAll('*', 'active ')}
    >
      <defs>
        <marker id={marker} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
          <path d="M0 0L6 3L0 6Z" fill="var(--sub)" />
        </marker>
      </defs>
      {links.map(([a, b, step, weight]) => {
        const [x, y] = points[a],
          [u, v] = points[b]
        const d = Math.hypot(u - x, v - y)
        const dx = (32 * (u - x)) / d,
          dy = (32 * (v - y)) / d
        const stale = id === 14 && weight === 9 && index >= 2
        return (
          <g key={a + '-' + b}>
            <line
              x1={x + dx}
              y1={y + dy}
              x2={u - dx}
              y2={v - dy}
              stroke={index >= step && !stale ? 'var(--green)' : 'var(--sub)'}
              strokeWidth="2.5"
              strokeDasharray={stale || (id === 16 && index < step) ? '5 6' : undefined}
              opacity={id === 16 && index < step ? 0 : stale ? 0.35 : 1}
              markerEnd={directed ? 'url(#' + marker + ')' : undefined}
            />
            {weight && (
              <text x={(x + u) / 2} y={(y + v) / 2 - 11}>
                {weight}
              </text>
            )}
          </g>
        )
      })}
      {points.map(([x, y], i) => {
        const active = labels[i].startsWith('*')
        return (
          <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
            <circle
              r="29"
              fill={active ? 'var(--button)' : 'var(--alt)'}
              stroke={active ? 'var(--accent)' : 'var(--border)'}
              strokeWidth="2"
            />
            <text y="5" style={{ fill: active ? 'var(--ink)' : 'var(--text)' }}>
              {labels[i].replace('*', '')}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
