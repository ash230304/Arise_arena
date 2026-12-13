export const algorithms = [
  {
    slug: 'reverse-array',
    name: 'Reverse Array',
    topic: 'Two pointers',
    time: 'O(n)',
    space: 'O(1)',
    problem: 2,
    values: [4, 8, 2, 9, 5, 1],
    parameter: 0,
    goal: 'Reverse the array in place by swapping opposite ends.',
    code: [
      'left = 0, right = n − 1',
      'while left < right:',
      '  swap a[left], a[right]',
      '  left += 1',
      '  right −= 1',
      'return a',
    ],
  },
  {
    slug: 'binary-search',
    name: 'Binary Search',
    topic: 'Search interval',
    time: 'O(log n)',
    space: 'O(1)',
    problem: 25,
    values: [2, 5, 8, 11, 14, 17, 20],
    parameter: 14,
    goal: 'Locate the target by ruling out half of the sorted array at a time.',
    code: [
      'lo = 0, hi = n − 1',
      'while lo ≤ hi:',
      '  mid = floor((lo + hi) / 2)',
      '  if a[mid] == target: return mid',
      '  if a[mid] < target: lo = mid + 1',
      '  else: hi = mid − 1',
      'return −1',
    ],
  },
  {
    slug: 'two-sum',
    name: 'Two Sum',
    topic: 'Hash map',
    time: 'O(n) expected',
    space: 'O(n)',
    problem: 6,
    values: [3, 4, 2, 7, 5],
    parameter: 10,
    goal: 'Return the indices of two values that add up to the target.',
    code: [
      'seen = empty map',
      'for i from 0 to n − 1:',
      '  need = target − a[i]',
      '  if seen contains need:',
      '    return [seen[need], i]',
      '  seen[a[i]] = i',
      'return []',
    ],
  },
  {
    slug: 'bubble-sort',
    name: 'Bubble Sort',
    topic: 'Adjacent swaps',
    time: 'O(n²)',
    space: 'O(1)',
    problem: null,
    values: [6, 2, 5, 1, 4],
    parameter: 0,
    goal: 'Sort the array by moving the largest remaining value to the right on each pass.',
    code: [
      'for end from n − 1 down to 1:',
      '  changed = false',
      '  for j from 0 to end − 1:',
      '    if a[j] > a[j + 1]:',
      '      swap a[j], a[j + 1]',
      '      changed = true',
      '  if not changed: break',
      'return a',
    ],
  },
  {
    slug: 'sliding-window',
    name: 'Sliding Window',
    topic: 'Monotonic deque',
    time: 'O(n)',
    space: 'O(k)',
    problem: 24,
    values: [1, 3, -1, -3, 5, 3, 6, 7],
    parameter: 3,
    goal: 'Find the maximum in every window of k consecutive values.',
    code: [
      'q = empty deque, out = []',
      'for i from 0 to n − 1:',
      '  if q and q.front ≤ i − k: pop front',
      '  while q and a[q.back] ≤ a[i]:',
      '    pop back',
      '  push i to back',
      '  if i ≥ k − 1:',
      '    append a[q.front] to out',
      'return out',
    ],
  },
] as const
export type Algorithm = (typeof algorithms)[number]
export type Kind = Algorithm['slug']
export type Prediction = { question: string; choices: string[]; answer: string; reason: string }
export type Frame = {
  order: number[]
  line: number
  action: string
  note: string
  vars: Record<string, string | number>
  pointers: Record<string, number>
  fixed?: number[]
  range?: [number, number]
  pair?: [number, number]
  memory?: string[]
  out?: number[]
  quiz?: Prediction
  result?: number | number[]
}
const indices = (length: number) => Array.from({ length }, (_, i) => i)
export function parseInput(kind: Kind, raw: string, extra: string) {
  const parts = raw
    .trim()
    .replace(/^\[(.*)\]$/, '$1')
    .split(',')
    .map((x) => x.trim())
  if (parts.length > 10 || parts.some((x) => !/^-?\d+$/.test(x) || Math.abs(Number(x)) > 99))
    throw Error('Enter 1–10 integers from −99 to 99, separated by commas.')
  const values = parts.map(Number)
  if (kind === 'binary-search' && values.some((x, i) => i > 0 && x <= values[i - 1]))
    throw Error(
      'Binary Search needs strictly increasing values. Sort the numbers and remove duplicates.',
    )
  const parameter = Number(extra)
  if (
    kind === 'sliding-window' &&
    (!Number.isInteger(parameter) || parameter < 1 || parameter > values.length)
  )
    throw Error('Window size must be between 1 and ' + values.length + '.')
  if (
    (kind === 'two-sum' || kind === 'binary-search') &&
    (!/^-?\d+$/.test(extra.trim()) || Math.abs(parameter) > 198)
  )
    throw Error('Enter an integer target between −198 and 198.')
  return { values, parameter }
}
// Keep original element identities across frames so repeated values animate independently.
export function trace(kind: Kind, values: readonly number[], k = 0): Frame[] {
  const n = values.length,
    order = indices(n),
    frames: Frame[] = []
  const read = (i: number) => values[order[i]]
  const array = () => order.map((i) => values[i])
  const swap = (i: number, j: number) => {
    const old = order[i]
    order[i] = order[j]
    order[j] = old
  }
  const add = (
    line: number,
    action: string,
    note: string,
    vars: Frame['vars'],
    pointers: Frame['pointers'],
    extra: Partial<Frame> = {},
  ) => {
    frames.push({ order: [...order], line, action, note, vars, pointers, ...extra })
  }
  if (kind === 'reverse-array') {
    let left = 0,
      right = n - 1
    const vars = () => ({ left, right })
    const fixed = () => indices(n).filter((i) => i < left || i > right)
    add(
      0,
      'Set the pointers',
      'Start at the first and last elements. Each swap puts two values in their final positions.',
      vars(),
      vars(),
      left < right ? { pair: [left, right] } : {},
    )
    while (left < right) {
      const a = read(left),
        b = read(right)
      add(
        1,
        'Compare positions',
        left + ' < ' + right + ', so the two pointers still enclose a pair.',
        vars(),
        vars(),
        {
          pair: [left, right],
          fixed: fixed(),
          quiz: {
            question: 'Which two indices will swap next?',
            choices: [left + ' and ' + right, left + ' and ' + (left + 1), 'No swap'].filter(
              (x, i, a) => a.indexOf(x) === i,
            ),
            answer: left + ' and ' + right,
            reason: 'Swap the endpoints of the remaining interval.',
          },
        },
      )
      swap(left, right)
      add(
        2,
        'Swap the pair',
        a + ' moves to index ' + right + ' and ' + b + ' moves to index ' + left + '.',
        vars(),
        vars(),
        { fixed: [...fixed(), left, right] },
      )
      left++
      add(
        3,
        'Advance left',
        'The leftmost value is settled. Move left one position toward the center.',
        vars(),
        vars(),
        { fixed: [...fixed(), right] },
      )
      right--
      add(4, 'Move right inward', 'Shrink the interval from the right as well.', vars(), vars(), {
        fixed: fixed(),
      })
    }
    add(
      5,
      'Array reversed',
      left === right
        ? 'The middle value stays in place.'
        : 'The pointers crossed. Every pair has been swapped.',
      vars(),
      {},
      { fixed: indices(n), result: array() },
    )
  }
  if (kind === 'binary-search') {
    let lo = 0,
      hi = n - 1
    const bounds = () => ({ lo, hi })
    const vars = () => ({ target: k, lo, hi })
    add(
      0,
      'Set the bounds',
      'The target can be anywhere from index 0 to ' + hi + '.',
      vars(),
      bounds(),
      { range: [lo, hi] },
    )
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2),
        v = read(mid)
      const answer = v === k ? 'Found' : v < k ? 'Keep right' : 'Keep left'
      const reason =
        v === k
          ? 'The middle value equals the target.'
          : v < k
            ? 'All values up to the midpoint are too small.'
            : 'The midpoint and everything after it are too large.'
      add(
        2,
        'Inspect the middle',
        'Compare ' + v + ' at index ' + mid + ' with target ' + k + '.',
        { ...vars(), mid },
        { ...bounds(), mid },
        {
          range: [lo, hi],
          quiz: {
            question: 'Which part should you keep?',
            choices: ['Keep left', 'Found', 'Keep right'],
            answer,
            reason,
          },
        },
      )
      if (v === k) {
        add(
          3,
          'Target found',
          reason,
          { ...vars(), mid },
          { mid },
          { fixed: [mid], range: [mid, mid], result: mid },
        )
        return frames
      }
      if (v < k) lo = mid + 1
      else hi = mid - 1
      add(v < k ? 4 : 5, 'Narrow the search', reason, vars(), lo <= hi ? bounds() : {}, {
        range: [lo, hi],
      })
    }
    add(
      6,
      'Target absent',
      'The search interval is empty. Return −1.',
      vars(),
      {},
      { range: [lo, hi], result: -1 },
    )
  }
  if (kind === 'two-sum') {
    const seen = new Map<number, number>()
    const memory = () => [...seen].map(([v, i]) => v + ' → ' + i)
    add(
      0,
      'Create the map',
      'Store each earlier value with its index. Look up the missing partner before inserting the current value.',
      { target: k },
      {},
      { memory: [] },
    )
    for (let i = 0; i < n; i++) {
      const v = read(i),
        need = k - v,
        prior = seen.get(need),
        vars = { target: k, i, need }
      add(
        2,
        'Find the complement',
        k + ' − ' + v + ' = ' + need + '. Look for ' + need + ' among earlier values.',
        vars,
        { i },
        {
          memory: memory(),
          quiz: {
            question: 'Is the partner already in the map?',
            choices: ['Yes', 'No'],
            answer: prior !== undefined ? 'Yes' : 'No',
            reason:
              prior === undefined
                ? need + ' has not been stored yet.'
                : need + ' is at index ' + prior + '.',
          },
        },
      )
      if (prior !== undefined) {
        add(
          4,
          'Pair found',
          need + ' + ' + v + ' = ' + k + '. Return their indices.',
          vars,
          { match: prior, i },
          { memory: memory(), fixed: [prior, i], pair: [prior, i], result: [prior, i] },
        )
        return frames
      }
      seen.set(v, i)
      add(
        5,
        'Remember the value',
        'No partner yet. Store ' + v + ' at index ' + i + ' for a future lookup.',
        vars,
        { i },
        { memory: memory() },
      )
    }
    add(
      6,
      'No matching pair',
      'Every value has been checked. Return an empty array.',
      { target: k },
      {},
      { memory: memory(), result: [] },
    )
  }
  if (kind === 'bubble-sort') {
    for (let end = n - 1; end > 0; end--) {
      let changed = false
      const fixed = indices(n).slice(end + 1)
      add(
        1,
        'Start pass ' + (n - end),
        'Compare neighboring values from left to right. Index ' + end + ' is the last unsorted slot.',
        { end, changed: 'false' },
        { end },
        { fixed },
      )
      for (let j = 0; j < end; j++) {
        const a = read(j),
          b = read(j + 1),
          should = a > b
        const reason = should
          ? a + ' is greater than ' + b + '. Move the larger value right.'
          : 'These values are already in order. Equal values keep their original order.'
        const pointers = { j, 'j+1': j + 1 }
        add(
          3,
          'Compare neighbors',
          'Compare ' + a + ' with ' + b + '. Swap only when the left value is larger.',
          { end, j, changed: String(changed) },
          pointers,
          {
            fixed,
            pair: [j, j + 1],
            quiz: {
              question: 'What happens to these neighbors?',
              choices: ['Swap', 'Keep order'],
              answer: should ? 'Swap' : 'Keep order',
              reason,
            },
          },
        )
        if (should) {
          swap(j, j + 1)
          add(4, 'Swap neighbors', reason, { end, j, changed: String(changed) }, pointers, { fixed })
          if (!changed)
            add(
              5,
              'Record the swap',
              'At least one pair changed, so this pass cannot trigger an early exit.',
              { end, j, changed: 'true' },
              pointers,
              { fixed },
            )
          changed = true
        }
      }
      add(
        6,
        'Finish pass',
        changed ? read(end) + ' is now in its final position.' : 'No swaps were needed. Stop early.',
        { end, changed: String(changed) },
        { end },
        { fixed: indices(n).slice(end) },
      )
      if (!changed) break
    }
    add(
      7,
      'Sorted array',
      'All values are in nondecreasing order.',
      { n },
      {},
      { fixed: indices(n), result: array() },
    )
  }
  if (kind === 'sliding-window') {
    const q: number[] = [],
      out: number[] = []
    const snapshot = () => ({ memory: q.map((i) => read(i) + ' @ ' + i), out: [...out] })
    add(
      0,
      'Start with an empty deque',
      'Store candidate indices in decreasing order of value. The front will hold the maximum.',
      { k },
      {},
      { ...snapshot(), range: [0, -1] },
    )
    for (let i = 0; i < n; i++) {
      const start = Math.max(i - k + 1, 0)
      const step = (line: number, action: string, note: string, quiz?: Prediction) =>
        add(
          line,
          action,
          note,
          { k, i, front: q[0] ?? '—' },
          { i },
          { ...snapshot(), range: [start, i], quiz },
        )
      step(1, 'Read ' + read(i), 'Bring index ' + i + ' into the current window.')
      if (q.length && q[0] < start) {
        const removed = q.shift()!
        step(2, 'Expire the front', 'Index ' + removed + ' is outside the window. Remove it.')
      }
      while (q.length && read(q[q.length - 1]) <= read(i)) {
        const gone = q.pop()!
        step(
          4,
          'Remove a weaker candidate',
          read(i) + ' is at least as large as ' + read(gone) + ' and stays in the window longer.',
        )
      }
      q.push(i)
      const answer = String(read(q[0]))
      step(
        5,
        'Add index ' + i,
        'Append the current index to the back of the deque.',
        i + 1 >= k
          ? {
              question: 'Which value is the maximum here?',
              choices: [
                ...new Set([answer, String(read(i)), String(read(start)), String(Number(answer) + 1)]),
              ].sort((a, b) => +a - +b),
              answer,
              reason: 'The first candidate has the largest value in the window.',
            }
          : undefined,
      )
      if (i + 1 >= k) {
        out.push(read(q[0]))
        step(
          7,
          'Record the maximum',
          'The front points to index ' + q[0] + ', so append ' + answer + '.',
        )
      }
    }
    add(
      8,
      'All windows checked',
      'Each index entered the deque once and left at most once.',
      { k },
      {},
      { ...snapshot(), result: out },
    )
  }
  return frames
}
