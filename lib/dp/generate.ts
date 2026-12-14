import type { Args, Topic } from './course.ts'
// Only the caller knows the seed. Both the playground and server can sample valid arguments.
export function generate({ id }: Topic, random = Math.random): Args {
  const pick = (n: number) => Math.floor(random() * n)
  const array = (n: number, max = 10, low = 0) => Array.from({ length: n }, () => low + pick(max))
  const word = () =>
    array(2 + pick(7), 4)
      .map((i) => 'abcd'[i])
      .join('')
  const size = 2 + pick(4)
  switch (id) {
    case 'factorial':
    case 'fib':
    case 'stairs':
      return [pick(13)]
    case 'digit':
      return [pick(999999)]
    case 'path-cost':
    case 'paths': {
      const grid = array(size * (2 + pick(4)), 8)
      grid[1 + pick(grid.length - 2)] = -1
      return [grid, size]
    }
    case 'cherry':
      return [array(size * 3), 3]
    case 'bag':
    case 'unbounded':
      return [array(size, 5, 1), array(size), 4 + pick(9)]
    case 'coins':
    case 'ordered':
    case 'ways':
      return [[...new Set(array(size, 7, 1))], 3 + pick(13)]
    case 'edit':
    case 'lcs':
      return [word(), word()]
    case 'pal':
      return [word()]
    case 'jobs': {
      const starts = array(size, 8).sort((a, b) => a - b)
      return [starts, starts.map((s) => s + pick(4) + 1), array(size, 15)]
    }
    case 'jump':
      return [array(size + 3, 19, -9), 1 + pick(4)]
    case 'subset':
    case 'count-subsets':
      return [array(pick(9), 6), pick(16)]
    case 'partition':
      return [array(pick(7), 6)]
    case 'target-sum': {
      const values = array(pick(7), 6)
      return [values, pick(3) ? values.reduce((s, x) => s + (pick(2) ? x : -x), 0) : pick(61) - 30]
    }
    case 'cooldown':
      return [array(pick(11), 12)]
    case 'stock-k':
      return [array(pick(11), 12), pick(5)]
    case 'stock':
      return [array(size + 3, 22), pick(4)]
    case 'mask':
      return [array(size * size), size]
    case 'heads':
      return [array(size, 101), pick(size + 1)]
    case 'matrix':
      return [array(size + 1, 20, 1)]
    case 'dag': {
      const edges: number[] = []
      for (let u = 0; u < size; u++) for (let v = u + 1; v < size; v++) if (pick(2)) edges.push(u, v)
      return [edges, size]
    }
    default:
      return [array(size + 3, 18)]
  }
}

// Local submit adds unseen inputs to the examples. Bound retries even for tiny domains.
export function practiceInputs(p: Topic, random = Math.random) {
  const values = [...p.examples]
  const seen = new Set(values.map((a) => JSON.stringify(a)))
  for (let i = 0; i < 80 && values.length < p.examples.length + 6; i++) {
    const a = generate(p, random)
    const key = JSON.stringify(a)
    if (!seen.has(key)) {
      seen.add(key)
      values.push(a)
    }
  }
  return values
}
