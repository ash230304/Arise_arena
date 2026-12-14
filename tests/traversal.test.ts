import { expect, test } from 'vitest'
import { traversal } from '../lib/traversal'
const edges = [
  [0, 2],
  [0, 1],
  [1, 3],
  [3, 0],
  [1, 1],
  [2, 3],
  [3, 4],
]
test('BFS queues shared children once and finds shortest distances', () => {
  const steps = traversal(edges, 0, 'bfs')
  expect(steps.map((s) => s.node)).toEqual([0, 1, 2, 3, 4])
  expect(steps.map((s) => s.depth)).toEqual([0, 1, 1, 2, 3])
  expect(steps.map((s) => s.memory)).toEqual([[1, 2], [2, 3], [3], [4], []])
})
test('DFS returns to the parent, skips cycles and respects direction', () => {
  const steps = traversal(edges, 0, 'dfs')
  expect(steps.map((s) => s.node)).toEqual([0, 1, 3, 4, 2])
  expect(steps.at(-1)?.memory).toEqual([0, 2])
  expect(traversal(edges, 4, 'dfs')).toHaveLength(1)
  expect(traversal(edges, 4, 'dfs', true)).toHaveLength(5)
  expect(traversal([], 0, 'bfs')[0].memory).toEqual([])
})
