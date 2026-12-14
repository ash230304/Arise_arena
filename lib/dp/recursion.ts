export function calls(id: string, n: number, memo: boolean) {
  if (!Number.isInteger(n) || n < 0 || n > 12) throw Error('Use 0–12 for the recursive comparison.')
  const factorial = id === 'factorial'
  return walk(
    n,
    memo,
    String,
    (i) => (i < (factorial ? 1 : 2) ? (id === 'fib' ? i : 1) : undefined),
    (i, visit) => (factorial ? i * visit(i - 1) : visit(i - 1) + visit(i - 2)),
  )
}

// The argument is a row-major index. Only in-bounds neighbours create stack frames.
export function gridCalls(id: string, grid: number[], cols: number, memo: boolean) {
  if (
    !Number.isInteger(cols) ||
    cols < 1 ||
    cols > 6 ||
    !grid.length ||
    grid.length % cols ||
    grid.length > 6 * cols
  )
    throw Error('Use a rectangular grid up to 6 by 6.')
  const min = id === 'path-cost'
  const missing = min ? Infinity : 0
  const tree = walk(
    grid.length - 1,
    memo,
    (i) => Math.floor(i / cols) + ',' + (i % cols),
    (i) => (grid[i] === -1 ? missing : i === 0 ? (min ? grid[i] : 1) : undefined),
    (i, visit) => {
      const up = i >= cols ? visit(i - cols) : missing
      const left = i % cols ? visit(i - 1) : missing
      return min ? grid[i] + Math.min(up, left) : up + left
    },
  )
  if (!Number.isFinite(tree.result)) tree.result = -1
  return tree
}

function walk(
  n: number,
  memo: boolean,
  label: (i: number) => string,
  base: (i: number) => number | undefined,
  combine: (i: number, visit: (child: number) => number) => number,
) {
  const nodes: {
    arg: number
    parent: number
    depth: number
    result: number
    hit: boolean
    enter: number
    exit: number
  }[] = []
  const events: { node: number; action: string; stack: number[]; cache: number[]; line: number }[] = []
  const cache: number[] = [],
    stack: number[] = []
  let operations = 0,
    hits = 0
  function visit(i: number, parent = -1): number {
    const node = nodes.length
    const hit = memo && cache[i] !== undefined
    const data = { arg: i, parent, hit, depth: stack.length, result: 0, enter: events.length, exit: 0 }
    nodes.push(data)
    stack.push(i)
    function emit(action: string, line: number) {
      events.push({ node, action, line, stack: [...stack], cache: [...cache] })
    }
    emit('Enter', 0)
    if (hit) {
      hits++
      data.result = cache[i]
      emit('Cache hit', 1)
    } else {
      if (memo) emit('Cache miss', 1)
      const value = base(i)
      if (value !== undefined) {
        data.result = value
        emit('Base case', 2)
      } else {
        data.result = combine(i, (child) => visit(child, node))
        operations++
        emit('Combine', 3)
      }
      if (memo) {
        cache[i] = data.result
        emit('Store', 4)
      }
    }
    data.exit = events.length
    emit('Return', 5)
    stack.pop()
    return data.result
  }
  const result = visit(n)
  return {
    label,
    nodes,
    events,
    result,
    hits,
    operations,
    unique: new Set(nodes.map((node) => node.arg)).size,
    depth: Math.max(...nodes.map((node) => node.depth)) + 1,
  }
}
