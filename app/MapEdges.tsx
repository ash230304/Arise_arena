import { useId } from 'react'
import type { NodePoint } from '../lib/advanced-traces'
export function MapEdges({
  nodes,
  edges,
  width,
  height,
  id,
  frame,
  links = [],
}: {
  nodes: NodePoint[]
  edges: number[][]
  width: number
  height: number
  id: number
  frame?: { edge?: number[]; related: number[] }
  links?: number[][]
}) {
  const marker = useId(),
    graph = id >= 40 && id <= 42
  return (
    <svg
      width="100%"
      viewBox={'0 0 ' + width + ' ' + height}
      preserveAspectRatio="none"
      height={height}
      aria-hidden="true"
    >
      <defs>
        <marker
          id={marker}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10Z" fill="var(--sub)" />
        </marker>
      </defs>
      {edges.map(([u, v]) => {
        const x = (nodes[u].x * width) / 100,
          y = nodes[u].y,
          X = (nodes[v].x * width) / 100,
          Y = nodes[v].y,
          dx = X - x,
          dy = Y - y
        const bend = graph && id !== 40 && edges.some(([a, b]) => a === v && b === u) ? 0.18 : 0
        const cx = (X + x) / 2 - dy * bend,
          cy = (Y + y) / 2 + dx * bend
        const t = graph && u !== v ? 22 / Math.hypot(X - cx, Y - cy) : 0
        const d =
          u === v
            ? 'M' + (x - 13) + ' ' + (y - 15) + ' c-35 -46 61 -46 26 0'
            : 'M' +
              x +
              ' ' +
              y +
              ' Q' +
              cx +
              ' ' +
              cy +
              ' ' +
              (X - t * (X - cx)) +
              ' ' +
              (Y - t * (Y - cy))
        const lit = frame
          ? graph
            ? frame.edge?.includes(u) &&
              frame.edge.includes(v) &&
              (u !== v || frame.edge[0] === frame.edge[1]) &&
              (id === 40 || frame.edge[0] === u)
            : frame.related.includes(u) && frame.related.includes(v)
          : links.some(([a, b]) => (a === u && b === v) || (id === 40 && a === v && b === u))
        return (
          <path
            key={u + '-' + v}
            d={d}
            fill="none"
            stroke={lit ? 'var(--accent)' : 'var(--sub)'}
            opacity={lit ? 1 : 0.55}
            strokeWidth={lit ? 3 : 1.6}
            markerEnd={graph && id !== 40 ? 'url(#' + marker + ')' : undefined}
          />
        )
      })}
    </svg>
  )
}
