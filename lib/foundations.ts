import { credit, type State } from './progress'

export const labs = [
  {
    slug: 'growth',
    name: 'Big O',
    title: 'How fast does the work grow?',
    intro:
      'Big O describes how work scales as the input size n grows. Move the slider and choose a strategy to see how its step count changes.',
    practice: ['Compare with binary search', '/visualizer/binary-search'],
  },
  {
    slug: 'math',
    name: 'Loop math',
    title: 'Count the work inside the loops',
    intro:
      'Count how often the main operation runs. A second loop can multiply the work, share it, or cut the remaining problem in half.',
    practice: ['Try a two-pointer reversal', '/visualizer/reverse-array'],
  },
  {
    slug: 'memory',
    name: 'Memory',
    title: 'What does another variable cost?',
    intro:
      'Follow two names, a and b, as you change an array. Watch which names share the same storage and which changes stay separate.',
    practice: ['Code an in-place reversal', '/coding-gym/reverse-an-array'],
  },
  {
    slug: 'recursion',
    name: 'Recursion',
    title: 'Watch a function call itself',
    intro:
      'A call pauses while a smaller call runs. Each paused call keeps its own place on the stack. The newest call finishes first.',
    practice: ['Explore recursive sorting', '/coding-gym/merge-sort'],
  },
  {
    slug: 'rush',
    name: 'Complexity Rush',
    title: 'Read the code. Predict the cost.',
    intro:
      'Choose the tightest worst-case time and auxiliary space bounds. Count the live call stack and temporary storage. Exclude the given input and returned output.',
    practice: ['Practice pattern recognition', '/pattern-radar'],
  },
] as const

export const growth = [
  {
    name: 'O(1)',
    label: 'Read one item',
    value: () => 1,
    color: '#52c5e9',
    idea: 'An index takes you directly to the item. Doubling the array still needs a single read.',
    code: 'value = a[0]',
  },
  {
    name: 'O(log n)',
    label: 'Halve the range',
    value: (n: number) => Math.ceil(Math.log2(n)),
    color: '#3bd3a0',
    idea: 'Each round removes about half the candidates. Doubling n adds only one more round to reach one candidate.',
    code: 'while n > 1:\n    n = ceil(n / 2)',
  },
  {
    name: 'O(n)',
    label: 'Scan the array',
    value: (n: number) => n,
    color: '#b398ff',
    idea: 'Touch every item once. Twice as many items require twice as many visits.',
    code: 'for x in a:\n    visit(x)',
  },
  {
    name: 'O(n log n)',
    label: 'Balanced merging',
    value: (n: number) => n * Math.ceil(Math.log2(n)),
    color: '#eda84a',
    idea: 'Model one full scan per level of balanced splitting. There are about log₂ n levels. Doubling adds a level and doubles the items per level.',
    code: 'repeat ceil(log₂ n) times:\n    scan all n items',
  },
  {
    name: 'O(n²)',
    label: 'Every ordered pair',
    value: (n: number) => n * n,
    color: '#fb7997',
    idea: 'For each item, visit all n items again, including itself. Doubling n gives four times the pairs.',
    code: 'for x in a:\n    for y in a:\n        visit(x, y)',
  },
  {
    name: 'O(2ⁿ)',
    label: 'All subsets',
    value: (n: number) => 2 ** n,
    color: '#e58afa',
    idea: 'Each item gives two choices, include or skip. One more item doubles the number of subsets. Copying each subset can cost additional work.',
    code: 'for each of the 2ⁿ choices:\n    count one result',
  },
]
export function countRows(kind: number, n: number) {
  if (kind === 0) return Array.from({ length: n }, (_, i) => n - i - 1)
  if (kind === 1)
    return Array.from({ length: n }, (_, i) => Math.min(n, i + 2) - (i === 0 ? 0 : Math.min(n, i + 1)))
  const rows = []
  for (let left = n; left > 1; left = Math.ceil(left / 2)) rows.push(left)
  return rows
}
export const loops = [
  {
    name: 'Unique pairs',
    code: 'for i = 0 … n−1:\n    for j = i+1 … n−1:\n        compare(i, j)',
    cost: 'O(n²)',
    explain: 'Each row is one choice of i. Row 0 has n − 1 later partners. The final row has none.',
    proof:
      'The work is (n − 1) + (n − 2) + … + 0. Pair this staircase with its mirror to form an n by (n − 1) rectangle. One staircase therefore has n(n − 1)/2 cells. Its leading term is quadratic.',
  },
  {
    name: 'Shared pointer',
    code: 'j = 0\nfor i = 0 … n−1:\n    while j < min(n, i + 2):\n        j += 1',
    cost: 'O(n)',
    explain:
      'Each row is a turn of the outer loop. Count only advances of j. Each highlighted slot is visited just once. The next turn resumes from the previous position.',
    proof:
      'The inner pointer starts at 0 and can never exceed n. No matter how uneven the rows are, j advances at most n times in total. The n outer checks add linear work. Resetting j to 0 in each row would change the bound.',
  },
  {
    name: 'Halving',
    code: 'while n > 1:\n    n = ceil(n / 2)',
    cost: 'O(log n)',
    explain:
      'Each row shows the candidates before a cut. The highlighted half survives. Count one cut per row, even when the row is long.',
    proof:
      'After k cuts the remaining size is ⌈n / 2ᵏ⌉. To reach one we need 2ᵏ ≥ n, so k = ⌈log₂ n⌉. This assumes the cut moves a boundary in constant time. Copying the surviving half each time would cost O(n) total.',
  },
]
export const memoryModes = [
  {
    name: 'Share',
    code: 'b = a',
    why: 'Both names point to the same array. Changing b also changes what a sees. The second reference costs constant space.',
    space: 'O(1)',
  },
  {
    name: 'Copy',
    code: 'b = a.slice()',
    why: 'A new array stores the same numbers. Updating a slot in b leaves a alone. Copying n slots takes linear time and storage.',
    space: 'O(n)',
  },
]
export function memoryFrame(copy: boolean, n: number, index: number, value: number) {
  const a = Array.from({ length: n }, (_, i) => 2 * i + 1)
  const b = copy ? a.slice() : a
  b[index] = value
  return { a, b, extra: copy ? n : 0 }
}

export const recursions = [
  {
    name: 'Sum',
    fn: 'sum',
    code: ['sum(n):', '  if n == 0: return 0', '  child = sum(n − 1)', '  return n + child'],
    time: 'O(n)',
    space: 'O(n)',
    why: 'Each call reduces n by one. The base case returns 0. Every waiting caller adds its own n on the way back. A loop can keep a single running total instead.',
  },
  {
    name: 'Fibonacci',
    fn: 'fib',
    code: ['fib(n):', '  if n < 2: return n', '  a = fib(n − 1)', '  b = fib(n − 2)', '  return a + b'],
    time: 'O(2ⁿ)',
    space: 'O(n)',
    why: 'Both branches repeat smaller questions. The call count grows exponentially, with tight bound Θ(φⁿ), where φ ≈ 1.618. Only one path is active at once, so peak depth stays linear.',
  },
  {
    name: 'Memoized Fibonacci',
    fn: 'fib',
    code: [
      'fib(n):',
      '  if n < 2: return n',
      '  if n in memo: return memo[n]',
      '  a = fib(n − 1)',
      '  b = fib(n − 2)',
      '  memo[n] = a + b',
      '  return memo[n]',
    ],
    time: 'O(n)',
    space: 'O(n)',
    why: 'A memo is a table of finished answers. Compute each non-base value once and reuse it. The table and the deepest chain both grow linearly. A bottom-up loop can keep just two previous values.',
  },
]
export type Call = { n: number; line: number; left?: number; right?: number }
export type Snapshot = {
  stack: Call[]
  memo: Record<number, number>
  calls: number
  peak: number
  hits: number
  note: string
  line: number
  result?: number
}
export function callTrace(kind: number, n: number) {
  if (!Number.isInteger(n) || n < 0 || n > 8 || !recursions[kind])
    throw Error('Choose an integer from 0 to 8.')
  const frames: Snapshot[] = [],
    stack: Call[] = [],
    memo: Record<number, number> = {}
  const { fn } = recursions[kind]
  let calls = 0,
    peak = 0,
    hits = 0
  function snap(note: string, result?: number) {
    frames.push({
      stack: stack.map((c) => ({ ...c })),
      memo: { ...memo },
      calls,
      peak,
      hits,
      note,
      line: stack.at(-1)?.line ?? -1,
      result,
    })
  }
  function visit(x: number): number {
    const c: Call = { n: x, line: 0 }
    stack.push(c)
    calls++
    peak = Math.max(peak, stack.length)
    snap('Push ' + fn + '(' + x + '). This call gets its own n = ' + x + '.')
    function finish(value: number, line: number, why: string) {
      c.line = line
      snap(why + ' Return ' + value + '.')
      stack.pop()
      return value
    }
    if (x < (kind ? 2 : 1)) return finish(x, 1, 'Base case reached. No smaller call is needed.')
    if (kind === 2 && x in memo) {
      hits++
      return finish(memo[x], 2, 'Reuse memo[' + x + ']. Skip both recursive calls.')
    }
    c.line = kind === 2 ? 3 : 2
    snap('Pause ' + fn + '(' + x + ') while ' + fn + '(' + (x - 1) + ') runs.')
    c.left = visit(x - 1)
    if (kind === 0)
      return finish(x + c.left, 3, 'Resume sum(' + x + '). Add ' + x + ' + ' + c.left + '.')
    c.line++
    snap('Keep ' + c.left + ' in a. Now find fib(' + (x - 2) + ').')
    c.right = visit(x - 2)
    const total = c.left + c.right
    if (kind === 2) {
      memo[x] = total
      c.line = 5
      snap('Save ' + c.left + ' + ' + c.right + ' = ' + total + ' in memo[' + x + '].')
    }
    return finish(total, kind === 2 ? 6 : 4, 'Combine ' + c.left + ' + ' + c.right + '.')
  }
  const result = visit(n)
  snap('The last call returned ' + result + '. The stack is empty.', result)
  return frames
}

type Quiz = [prompt: string, choices: string[], answer: number, reason: string]
export const checks: Quiz[] = [
  [
    'A scan takes 3n + 12 steps. What is the tightest growth class?',
    ['O(1)', 'O(n)', 'O(n²)'],
    1,
    'The 12 is fixed. Multiplying n by 3 changes the amount of work but keeps growth linear.',
  ],
  [
    'How many times must you halve 17, rounding up, to reach 1?',
    ['4', '5', '8'],
    1,
    '17 → 9 → 5 → 3 → 2 → 1. Four cuts suffice for 16, but 17 needs a fifth.',
  ],
  [
    'If b = a and b[0] changes, what does a[0] contain?',
    ['The old value', 'A copy', 'The updated value'],
    2,
    'Both references name the same array. Only a separate copy isolates writes to its slots.',
  ],
  [
    'A function calls itself once with n − 1 until n = 0. How many calls can be live at n = 4?',
    ['5', '4', '1'],
    0,
    'The calls for 4, 3, 2, 1 and 0 coexist at the base case. Each waits for the one below it to finish.',
  ],
]
export const bounds = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)']
export const rush: [title: string, code: string, time: number, space: number, why: string][] = [
  [
    'Read a slot',
    'return a[n // 2]',
    0,
    0,
    'Direct indexing takes one access. No structure grows with n.',
  ],
  [
    'Keep the maximum',
    'best = a[0]\nfor x in a:\n    best = max(best, x)\nreturn best',
    2,
    0,
    'The scan visits n entries. Only the running maximum and loop position are kept.',
  ],
  [
    'Shrink the range',
    'while n > 1:\n    n = n // 2',
    1,
    0,
    'Each iteration halves the size. Only one changing number is stored.',
  ],
  [
    'Check every pair',
    'for i = 0 … n−1:\n    for j = i+1 … n−1:\n        compare(i, j)',
    4,
    0,
    'There are n(n − 1)/2 comparisons. Two loop indices need constant space.',
  ],
  [
    'Make a scratch copy',
    'temp = copy(a)\nreverseInPlace(temp)\nreturn temp[0]',
    2,
    2,
    'Copying and reversing each take linear time. The temporary copy is live until the scalar result is read.',
  ],
  [
    'One pointer across rows',
    'j = 0\nfor i = 0 … n−1:\n    while j < i:\n        j += 1',
    2,
    0,
    'The inner loop shares j across all rows. It can only advance n − 1 times total.',
  ],
  [
    'Double the stride',
    'step = 1\nwhile step < n:\n    scan(a)\n    step *= 2',
    3,
    0,
    'A full linear scan runs once per doubling. No copy or recursive call is made.',
  ],
  [
    'Recursive halving',
    'f(n):\n    if n <= 1: return 1\n    return 1 + f(n // 2)',
    1,
    1,
    'The chain has logarithmic depth. Each caller waits to add one, so each retains a stack frame.',
  ],
  [
    'Branch twice',
    'f(n):\n    if n == 0: return 1\n    return f(n−1) + f(n−1)',
    5,
    2,
    'Two calls per level give 2ⁿ leaves. The two branches run in sequence, so only a linear chain of frames is live.',
  ],
  [
    'Merge sorted halves',
    'sort(a):\n    if length(a) <= 1: return a\n    left = sort(first half)\n    right = sort(second half)\n    return merge(left, right)',
    3,
    2,
    'Each level handles n items and there are about log₂ n levels. Live temporary arrays form a geometric sum proportional to n. The stack adds only logarithmic space.',
  ],
]
export function labPass(s: State, section: number, question = 0) {
  return credit(s, 'foundation-' + section + '-' + question, 10)
}
