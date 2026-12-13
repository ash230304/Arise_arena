export const advancedViz = [
  { slug: 'binary-tree', name: 'Binary Trees', modes: [35, 34, 36] },
  { slug: 'graph-traversal', name: 'Graphs', modes: [41, 40, 42] },
  { slug: 'backtracking', name: 'Backtracking', modes: [32] },
  { slug: 'dynamic-programming', name: 'Dynamic Programming', modes: [49, 48, 47, 46] },
]
export const instructions: Record<number, string[]> = {
  32: [
    'search(i, total)',
    'at end: return total == goal ? 1 : 0',
    'skip = search(i+1, total)',
    'take = search(i+1, total+a[i])',
    'return skip + take',
  ],
  34: [
    'height(node)',
    'left = height(node.left)',
    'right = height(node.right)',
    'return 1 + max(left, right)',
  ],
  35: ['walk(node)', 'walk(node.left)', 'output.push(node.value)', 'walk(node.right)'],
  36: ['sum += node.value', 'if leaf: return sum == goal', 'search(left, sum)', 'search(right, sum)'],
  40: [
    'find next unseen vertex',
    'start group and enqueue seed',
    'u = dequeue()',
    'enqueue unseen neighbors',
    'return groups',
  ],
  41: [
    'enqueue 0 with distance 0',
    'u = dequeue()',
    'if unseen: d[v] = d[u] + 1',
    'if newly discovered: enqueue v',
    'return distance to last vertex',
  ],
  42: [
    'queue all zero-indegree vertices',
    'remove next ready vertex',
    'decrease each dependent’s indegree',
    'enqueue newly ready vertices',
    'return removed < vertex count',
  ],
  46: ['ways[0] = 1', 'ways[1] = 1', 'ways[i] = ways[i-1] + ways[i-2]'],
  47: [
    'best[0] = 0',
    'skip = best[i-1]',
    'take = reward + best[max(0,i-2)]',
    'best[i] = max(skip, take)',
  ],
  48: [
    'cost[0] = 0',
    'try each coin ≤ amount',
    'cost[a] = 1 + min(cost[a-coin])',
    'return -1 if unreachable',
  ],
  49: [
    'start with empty prefixes',
    'D[0,j] = j; D[i,0] = i',
    'if equal: copy diagonal',
    'else: 1 + min(↑, ←, ↖)',
    'trace back an optimal alignment',
  ],
}
export function fields(id: number) {
  if (id === 49) return ['From', 'To']
  if (id === 46) return ['Steps (0–16)']
  if (id >= 40 && id <= 42) return ['Matrix by row (1–7 vertices)']
  if (id === 47) return ['Rewards (up to 12)']
  if (id === 48) return ['Coins (up to 8)', 'Amount (0–16)']
  if (id === 32) return ['Values (up to 4)', 'Target']
  return ['Tree slots (up to 15, −1 for empty)', ...(id === 36 ? ['Target'] : [])]
}
export function parseAdvanced(id: number, raw: string[]) {
  if (id === 49) {
    if (raw.some((v) => !/^[ -~]{0,8}$/.test(v)))
      throw Error('Use up to eight printable ASCII characters per word.')
    return raw
  }
  const integer = (s: string, min: number, max: number) => {
    if (!/^-?\d+$/.test(s.trim()) || +s < min || +s > max)
      throw Error('Enter whole numbers from ' + min + ' to ' + max + '.')
    return +s
  }
  if (id === 46) return [integer(raw[0], 0, 16)]
  const graph = id >= 40 && id <= 42
  const a = raw[0].trim()
    ? raw[0]
        .split(',')
        .map((x) => integer(x, id === 32 ? -99 : id === 48 ? 1 : id < 40 ? -1 : 0, graph ? 1 : 99))
    : []
  if (graph) {
    const n = Math.sqrt(a.length)
    if (!Number.isInteger(n) || !n || n > 7)
      throw Error('Use a square matrix with 1 to 7 rows, flattened with commas.')
    if (id === 40 && a.some((x, i) => x !== a[(i % n) * n + Math.floor(i / n)]))
      throw Error('Groups need a symmetric matrix. Add both directions.')
  } else if (a.length > (id === 32 ? 4 : id === 47 ? 12 : id === 48 ? 8 : 15))
    throw Error('Too many values. Check the limit above.')
  if (id >= 34 && id <= 36 && a.some((v, i) => i && v !== -1 && a[(i - 1) >> 1] === -1))
    throw Error('A missing parent cannot have children.')
  return raw.length === 1 ? [a] : [a, integer(raw[1], id === 48 ? 0 : -999, id === 48 ? 16 : 999)]
}
export type NodePoint = { x: number; y: number; label: string; tag?: string }
type Frame = {
  title: string
  note: string
  line: number
  active: number
  related: number[]
  done: number[]
  state: string
  cells: string[]
  edge?: number[]
}
export function advancedTrace(id: number, args: unknown[]) {
  const nodes: NodePoint[] = [],
    edges: number[][] = [],
    frames: Frame[] = [],
    rows: string[] = [],
    cols: string[] = []
  const done: number[] = [],
    cells: string[] = []
  function emit(
    title: string,
    note: string,
    line: number,
    active = -1,
    related: number[] = [],
    state = '',
    edge?: number[],
  ) {
    frames.push({
      title,
      note,
      line,
      active,
      related: [...related],
      done: [...done],
      state,
      cells: [...cells],
      edge,
    })
  }
  const a = args[0] as number[],
    goal = args[1] as number
  let result: unknown
  const treeNode = (i: number, label: string, tag = '') => {
    const d = Math.floor(Math.log2(i + 1))
    nodes[i] = { x: (100 * (i + 1.5 - 2 ** d)) / 2 ** d, y: 30 + d * 63, label, tag }
    if (i) edges.push([(i - 1) >> 1, i])
  }
  if (id === 32) {
    const path: number[] = []
    function search(i: number, k: number, sum: number, tag: string): number {
      treeNode(i, String(sum), tag)
      path.push(i)
      const state = 'Index ' + k + '  ·  Sum ' + sum + '  ·  Target ' + goal
      if (k === a.length) {
        const hit = sum === goal
        if (hit) done.push(i)
        emit(
          hit ? 'One matching subset' : 'No match',
          sum +
            (hit ? ' equals ' : ' differs from ') +
            goal +
            '. Return ' +
            Number(hit) +
            ' to the parent.',
          1,
          i,
          path,
          state,
        )
        path.pop()
        return Number(hit)
      }
      emit(
        'Skip ' + a[k],
        'Leave position ' + k + ' out. The sum stays at ' + sum + '.',
        2,
        i,
        path,
        state,
      )
      const skip = search(2 * i + 1, k + 1, sum, 'skip')
      emit(
        'Backtrack and take ' + a[k],
        'The skip branch found ' + skip + '. Restore ' + sum + ' and add ' + a[k] + ' for this branch.',
        3,
        i,
        path,
        state,
      )
      const take = search(2 * i + 2, k + 1, sum + a[k], 'take')
      emit(
        'Combine both branches',
        skip + ' skipped + ' + take + ' taken = ' + (skip + take) + ' matching subsets.',
        4,
        i,
        path,
        state,
      )
      path.pop()
      return skip + take
    }
    result = search(0, 0, 0, '')
  } else if (id < 40) {
    const present = (i: number) => i < a.length && a[i] !== -1
    a.forEach((v, i) => {
      if (present(i)) treeNode(i, String(v))
    })
    const path: number[] = [],
      out: number[] = []
    function walk(i: number, sum: number): number {
      if (!present(i)) return 0
      path.push(i)
      const l = 2 * i + 1,
        r = l + 1
      sum += a[i]
      const state = () =>
        'Stack ' +
        path.map((k) => a[k]).join(' → ') +
        (id === 35
          ? '  ·  Output [' + out.join(', ') + ']'
          : id === 36
            ? '  ·  Sum ' + sum + ' / ' + goal
            : '')
      const leaf = !present(l) && !present(r)
      emit(
        'Enter ' + a[i],
        id === 36
          ? 'Add ' + a[i] + '. Only a leaf can complete the path.'
          : 'Start with the left subtree. An empty branch ' +
              (id === 34 ? 'has height zero.' : 'adds nothing.'),
        0,
        i,
        path,
        state(),
      )
      if (id === 36 && leaf) {
        emit(
          'Check the leaf',
          sum + ' ' + (sum === goal ? 'equals' : 'does not equal') + ' ' + goal + '.',
          1,
          i,
          path,
          state(),
        )
        if (sum === goal) {
          done.push(...path)
          return 1
        }
      } else {
        if (present(l))
          emit(
            'Go left',
            'Keep this call on the stack while exploring its child.',
            id === 36 ? 2 : 1,
            i,
            path,
            state(),
          )
        const left = walk(l, sum)
        if (id === 36 && left) return 1
        if (id === 35) {
          out.push(a[i])
          done.push(i)
          emit(
            'Visit ' + a[i],
            'The left side is complete. Append this value before exploring the right.',
            2,
            i,
            path,
            state(),
          )
        }
        if (present(r))
          emit(
            'Go right',
            id === 34
              ? 'Left height is ' + left + '. Now compute the right height.'
              : 'Resume the parent call and explore its right child.',
            id === 34 ? 2 : 3,
            i,
            path,
            state(),
          )
        const right = walk(r, sum)
        if (id === 36 && right) return 1
        if (id === 34) {
          const height = 1 + Math.max(left, right)
          done.push(i)
          emit(
            'Return height ' + height,
            '1 + max(' + left + ', ' + right + ') counts this node and its tallest branch.',
            3,
            i,
            path,
            state(),
          )
          path.pop()
          return height
        }
      }
      path.pop()
      return 0
    }
    const value = walk(0, 0)
    result = id === 34 ? value : id === 35 ? out : Boolean(value)
  } else if (id <= 42) {
    const n = Math.sqrt(a.length),
      q: number[] = [],
      seen = new Set<number>(),
      degree = Array(n).fill(0),
      dist = Array(n).fill(-1)
    for (let i = 0; i < n; i++) {
      const angle = (2 * Math.PI * i) / n
      nodes.push({ x: 50 - 37 * Math.cos(angle), y: 165 - 106 * Math.sin(angle), label: String(i) })
      for (let j = 0; j < n; j++)
        if (a[i * n + j]) {
          degree[j]++
          if (id !== 40 || i <= j) edges.push([i, j])
        }
    }
    let groups = 0
    const enqueue = (i: number) => {
      q.push(i)
      seen.add(i)
    }
    const state = () =>
      'Queue [' +
      q.join(', ') +
      ']  ·  ' +
      (id === 42
        ? 'Indegree [' + degree.join(', ') + ']'
        : id === 40
          ? 'Groups ' + groups
          : 'Distance [' + dist.map((d) => (d < 0 ? '∞' : d)).join(', ') + ']')
    if (id === 42)
      degree.forEach((d, i) => {
        if (!d) enqueue(i)
      })
    if (id === 41) {
      enqueue(0)
      dist[0] = 0
    }
    emit(
      id === 42 ? 'Find ready vertices' : id === 41 ? 'Start BFS at 0' : 'Scan the vertices',
      id === 42
        ? 'Only vertices without prerequisites can leave first.'
        : id === 41
          ? 'Each edge costs one hop. The queue explores one layer at a time.'
          : 'Each unseen seed starts a new group, even if isolated.',
      0,
      -1,
      q,
      state(),
    )
    for (let seed = 0; seed < n; seed++) {
      if (id === 40 && !seen.has(seed)) {
        groups++
        enqueue(seed)
        emit(
          'Start group ' + groups,
          'Vertex ' + seed + ' was unreachable from earlier groups.',
          1,
          seed,
          q,
          state(),
        )
      }
      while (q.length) {
        const u = q.shift()!
        done.push(u)
        emit(
          'Remove ' + u + ' from the queue',
          'Read row ' + u + ' to find its outgoing edges.',
          id === 40 ? 2 : 1,
          u,
          q,
          state(),
        )
        for (let v = 0; v < n; v++)
          if (a[u * n + v]) {
            if (id === 42) degree[v]--
            const add = id === 42 ? degree[v] === 0 : !seen.has(v)
            if (add && id === 41) dist[v] = dist[u] + 1
            if (add) enqueue(v)
            emit(
              u + ' → ' + v,
              id === 42
                ? 'Remaining prerequisites for ' +
                    v +
                    ' = ' +
                    degree[v] +
                    (add ? '. Enqueue it.' : '. Wait for the others.')
                : add
                  ? id === 41
                    ? 'First discovery gives the shortest distance, ' +
                      dist[u] +
                      ' + 1 = ' +
                      dist[v] +
                      '.'
                    : 'This neighbor belongs to group ' + groups + '. Enqueue it.'
                  : 'Already discovered. Skip this edge to avoid repeated visits.',
              id === 40 || add ? 3 : 2,
              v,
              q,
              state(),
              [u, v],
            )
          }
      }
    }
    result = id === 42 ? done.length < n : id === 40 ? groups : dist[n - 1]
    emit(
      'Return ' + result,
      id === 42
        ? done.length +
            ' of ' +
            n +
            ' vertices removed. ' +
            (result ? 'A cycle blocks the rest.' : 'A full ordering exists.')
        : id === 40
          ? 'Every vertex belongs to exactly one of the ' + groups + ' groups.'
          : result === -1
            ? 'The last vertex was never discovered.'
            : 'Vertex ' + (n - 1) + ' is ' + result + ' hops from 0.',
      4,
      -1,
      [],
      state(),
    )
  } else {
    const table: number[] = [],
      prev: number[] = []
    function write(i: number, v: number, deps: number[], note: string, line: number) {
      table[i] = v
      cells[i] = Number.isFinite(v) ? String(v) : '∞'
      done.push(i)
      emit(
        'Fill ' +
          (id === 49
            ? 'D[' + Math.floor(i / cols.length) + ', ' + (i % cols.length) + ']'
            : 'index ' + i),
        note,
        line,
        i,
        deps,
        id === 49
          ? JSON.stringify((args[0] as string).slice(0, Math.floor(i / cols.length))) +
              ' → ' +
              JSON.stringify((args[1] as string).slice(0, i % cols.length)) +
              ' · ' +
              cells[i] +
              (v === 1 ? ' edit' : ' edits')
          : 'Value ' + cells[i],
      )
    }
    if (id === 49) {
      const [s, t] = args as string[]
      rows.push('∅', ...s)
      cols.push('∅', ...t)
      const w = cols.length
      for (let i = 0; i < rows.length; i++)
        for (let j = 0; j < w; j++) {
          const k = i * w + j,
            up = k - w,
            left = k - 1,
            diag = up - 1
          if (!i || !j) {
            prev[k] = i ? up : left
            write(
              k,
              i + j,
              [],
              !k
                ? 'Two empty strings need no edits.'
                : (i ? 'Delete ' : 'Insert ') +
                    (i + j) +
                    (i + j === 1 ? ' character' : ' characters') +
                    (i ? ' to reach the empty string.' : ' starting from the empty string.'),
              k ? 1 : 0,
            )
          } else if (s[i - 1] === t[j - 1]) {
            prev[k] = diag
            write(
              k,
              table[diag],
              [diag],
              'Both prefixes end in “' + s[i - 1] + '”. Copy the diagonal at no extra cost.',
              2,
            )
          } else {
            const deps = [up, left, diag],
              best = Math.min(...deps.map((d) => table[d]))
            prev[k] = [diag, up, left].find((d) => table[d] === best)!
            write(
              k,
              best + 1,
              deps,
              '“' +
                s[i - 1] +
                '” differs from “' +
                t[j - 1] +
                '”. Add 1 to the cheapest of delete ↑ ' +
                table[up] +
                ', insert ← ' +
                table[left] +
                ', replace ↖ ' +
                table[diag] +
                '.',
              3,
            )
          }
        }
      const path: number[] = []
      for (let k = table.length - 1; k > 0; k = prev[k]) {
        path.push(k)
        const d = k - prev[k],
          action =
            d === 1 && w > 1
              ? 'Insert'
              : d === w
                ? 'Delete'
                : table[k] === table[prev[k]]
                  ? 'Keep'
                  : 'Replace'
        const from = JSON.stringify(s[Math.floor(k / w) - 1]),
          to = JSON.stringify(t[(k % w) - 1])
        const edit = action === 'Insert' ? to : action === 'Replace' ? from + ' with ' + to : from
        emit(
          'Trace back · ' + action,
          action +
            ' ' +
            edit +
            '. Move to the smaller prefixes at D[' +
            Math.floor(prev[k] / w) +
            ', ' +
            (prev[k] % w) +
            '].',
          4,
          k,
          [...path, prev[k]],
          'Remaining cost ' + table[prev[k]],
        )
      }
      result = table.at(-1)
    } else {
      const n = id === 46 ? Number(args[0]) : id === 47 ? a.length : goal
      rows.push('dp')
      for (let i = 0; i <= n; i++) {
        cols.push(String(i))
        if (!i) {
          write(
            0,
            id === 46 ? 1 : 0,
            [],
            id === 46 ? 'There is one way to stay put.' : 'With nothing to cover, the total is zero.',
            0,
          )
          continue
        }
        if (id === 46)
          write(
            i,
            i === 1 ? 1 : table[i - 1] + table[i - 2],
            i === 1 ? [0] : [i - 1, i - 2],
            i === 1
              ? 'Only a single step fits.'
              : 'Last move of one or two steps gives ' + table[i - 1] + ' + ' + table[i - 2] + ' ways.',
            i === 1 ? 1 : 2,
          )
        if (id === 47) {
          const k = Math.max(0, i - 2),
            take = table[k] + a[i - 1]
          write(
            i,
            Math.max(table[i - 1], take),
            [i - 1, k],
            'Skip for ' +
              table[i - 1] +
              ' or take ' +
              a[i - 1] +
              ' plus ' +
              table[k] +
              ' from before its neighbor.',
            3,
          )
        }
        if (id === 48) {
          const deps = a.filter((c) => c <= i).map((c) => i - c),
            v = 1 + Math.min(...deps.map((k) => table[k]))
          write(
            i,
            v,
            deps,
            isFinite(v)
              ? 'Try each possible last coin. Add one to the cheapest reachable remainder, ' +
                  (v - 1) +
                  '.'
              : 'No coin leaves a reachable remainder. Mark this amount unreachable.',
            2,
          )
        }
      }
      result = Number.isFinite(table[n]) ? table[n] : -1
    }
  }
  if (id < 40 || id >= 46)
    emit(
      'Return ' + JSON.stringify(result),
      id === 32
        ? 'Every position had two choices. Green leaves mark matching subsets.'
        : id < 40
          ? nodes.length
            ? 'The traversal has finished.'
            : 'An empty tree has no nodes to visit.'
          : result === -1
            ? 'The target amount is unreachable.'
            : 'The last cell holds the answer.',
      instructions[id].length - 1,
    )
  return { nodes, edges, frames, rows, cols, result }
}
