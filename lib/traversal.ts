export type Method = 'bfs' | 'dfs'
export function traversal(edges: number[][], start: number, method: Method, undirected = false) {
  const adjacent = new Map<number, number[]>()
  function connect(u: number, v: number) {
    const list = adjacent.get(u) ?? []
    list.push(v)
    adjacent.set(u, list)
  }
  for (const [u, v] of edges) {
    connect(u, v)
    if (undirected && u !== v) connect(v, u)
  }
  for (const list of adjacent.values()) list.sort((a, b) => a - b)
  const steps: { node: number; parent: number | null; memory: number[]; depth: number }[] = []
  const seen = new Set<number>()
  if (method === 'bfs') {
    const queue: [number, number | null, number][] = [[start, null, 0]]
    seen.add(start)
    while (queue.length) {
      const [node, parent, depth] = queue.shift()!
      for (const v of adjacent.get(node) ?? []) {
        if (seen.has(v)) continue
        seen.add(v)
        queue.push([v, node, depth + 1])
      }
      steps.push({ node, parent, depth, memory: queue.map(([v]) => v) })
    }
  } else {
    const path: number[] = []
    function walk(node: number, parent: number | null) {
      if (seen.has(node)) return
      seen.add(node)
      path.push(node)
      steps.push({ node, parent, memory: [...path], depth: path.length - 1 })
      for (const child of adjacent.get(node) ?? []) walk(child, node)
      path.pop()
    }
    walk(start, null)
  }
  return steps
}
