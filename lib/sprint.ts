import { catalog, topics } from './catalog'
import { credit, type State } from './progress'
import { practiceStatus } from './predictions'
import { dateKey } from './revision'

export const sprintProblems = [6, 14, 15, 20, 25, 32, 35, 37, 41, 45, 48]
const codeRounds = [
  [
    'Two Sum',
    'Build the body of a single pass. The map starts empty.',
    'for i, x in enumerate(a):',
    '  need = target - x',
    '  if need in seen: return [seen[need], i]',
    '  seen[x] = i',
    'return []',
  ],
  [
    'Unique window',
    'Rebuild the loop. Start with left = best = 0 and an empty map.',
    'for i, ch in enumerate(text):',
    '  if ch in last: left = max(left, last[ch] + 1)',
    '  last[ch] = i',
    '  best = max(best, i - left + 1)',
    'return best',
  ],
  [
    'Reverse links',
    'Reverse the chain starting at node.',
    'prev = null',
    'while node != null:',
    '  after = node.next',
    '  node.next = prev',
    '  prev, node = node, after',
    'return prev',
  ],
  [
    'Matching brackets',
    'The stack starts empty. The map close gives each opener’s partner.',
    'for ch in text:',
    '  if ch in close: stack.push(close[ch])',
    '  else if stack.empty() or stack.pop() != ch:',
    '    return false',
    'return stack.empty()',
  ],
  [
    'Binary search',
    'Search sorted a using inclusive bounds.',
    'lo, hi = 0, len(a) - 1',
    'while lo <= hi:',
    '  mid = (lo + hi) // 2',
    '  if a[mid] == k: return mid',
    '  if a[mid] < k: lo = mid + 1',
    '  else: hi = mid - 1',
    'return -1',
  ],
  [
    'Count subsets',
    'Build the recursive helper. Try skipping before taking.',
    'count(i, goal):',
    '  if i == len(a): return int(goal == 0)',
    '  skip = count(i + 1, goal)',
    '  take = count(i + 1, goal - a[i])',
    '  return skip + take',
  ],
  [
    'Inorder traversal',
    'Build the recursive traversal of a binary tree.',
    'walk(node):',
    '  if node == null: return',
    '  walk(node.left)',
    '  output.append(node.value)',
    '  walk(node.right)',
  ],
  [
    'Top k scores',
    'Keep at most k scores in an initially empty min heap.',
    'for score in scores:',
    '  heap.push(score)',
    '  if heap.size() > k:',
    '    heap.popMin()',
    'return heap.min()',
  ],
  [
    'Breadth-first search',
    'Distances start at −1. The queue initially contains vertex 0.',
    'dist[0] = 0',
    'while queue:',
    '  u = queue.popFront()',
    '  for v in edges[u]:',
    '    if dist[v] == -1:',
    '      dist[v] = dist[u] + 1',
    '      queue.pushBack(v)',
  ],
  [
    'Meeting scheduler',
    'Start with finish = −∞ and an empty selection.',
    'sort meetings by end time',
    'for start, end in meetings:',
    '  if start >= finish:',
    '    chosen.append((start, end))',
    '    finish = end',
    'return len(chosen)',
  ],
  [
    'Minimum coins',
    'Build the table. All entries initially hold infinity.',
    'cost[0] = 0',
    'for amount in 1..target:',
    '  for c in coins:',
    '    if c <= amount:',
    '      cost[amount] = min(cost[amount], 1 + cost[amount-c])',
    'return -1 if cost[target] == ∞ else cost[target]',
  ],
]
export type Puzzle = {
  title: string
  task: string
  labels: string[]
  answer: number[]
  hint: string
  why: string
  layout?: 'tree' | 'code' | 'graph' | 'chain' | 'interval'
  edges?: number[][]
  alternatives?: number[][]
}
function rng(seed: number) {
  let state = seed >>> 0
  return (n: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return Math.floor((state / 4294967296) * n)
  }
}
function shuffled(n: number, rand: (n: number) => number) {
  const values = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = rand(i + 1)
    ;[values[i], values[j]] = [values[j], values[i]]
  }
  return values
}
export function puzzle(id: number, seed: number): Puzzle {
  const topic = id % topics.length,
    rand = rng(seed + id * 7919),
    p = catalog[sprintProblems[topic]]
  if (id >= topics.length) {
    const [title, task, ...lines] = codeRounds[topic]
    const order = shuffled(lines.length, rand)
    if (order.every((v, i) => i === v)) order.reverse()
    const answer = lines.map((_, i) => order.indexOf(i))
    // Either order of independent statements is valid, unless the task specifies an order.
    const alternatives: number[][] = []
    if (topic === 1 || topic === 8 || topic === 9) {
      const swap = topic === 1 ? 2 : topic === 8 ? 5 : 3
      const alt = [...answer]
      ;[alt[swap], alt[swap + 1]] = [alt[swap + 1], alt[swap]]
      alternatives.push(alt)
    }
    return {
      title,
      task: task + ' Select the pseudocode lines in order.',
      layout: 'code',
      labels: order.map((i) => lines[i]),
      answer,
      alternatives,
      hint: p.trap,
      why: p.why,
    }
  }
  const numbers = shuffled(9, rand).map((v) => v + 1)
  const labels = numbers.slice(0, 6).map(String)
  switch (topic) {
    case 0: {
      const a = numbers.slice(0, 6)
      const pairs = a.flatMap((_, i) => a.slice(i + 1).map((_, j) => [i, i + 1 + j]))
      const unique = pairs.filter(
        ([i, j]) => pairs.filter(([x, y]) => a[x] + a[y] === a[i] + a[j]).length === 1,
      )
      const answer = unique[rand(unique.length)],
        sum = a[answer[0]] + a[answer[1]]
      return {
        title: 'Find the pair',
        task: 'Pick two tiles that add up to ' + sum + '. Either order works.',
        labels,
        answer,
        alternatives: [[...answer].reverse()],
        hint: 'Subtract each tile from ' + sum + ' and look for the missing partner.',
        why:
          a[answer[0]] +
          ' + ' +
          a[answer[1]] +
          ' = ' +
          sum +
          '. Store earlier values in a map to find each partner in one lookup.',
      }
    }
    case 1: {
      const letters = numbers.map((n) => String.fromCharCode(64 + n))
      const chars = (rand(2) ? [0, 1, 1, 2, 3, 4, 4] : [0, 0, 1, 2, 3, 3, 2]).map((i) => letters[i])
      let answer: number[] = [],
        left = 0
      for (let r = 0; r < chars.length; r++) {
        while (chars.slice(left, r).includes(chars[r])) left++
        if (r - left + 1 > answer.length)
          answer = Array.from({ length: r - left + 1 }, (_, k) => left + k)
      }
      return {
        title: 'Stretch the window',
        task: 'Select the longest consecutive run without a repeated letter, from left to right.',
        labels: chars,
        answer,
        hint: 'Slide the left boundary past a duplicate. The tiles must touch.',
        why:
          answer.map((i) => chars[i]).join('') +
          ' contains ' +
          answer.length +
          ' different letters. Extending either side repeats a boundary letter.',
      }
    }
    case 2:
      return {
        title: 'Reverse the chain',
        task: 'Follow the links after reversal. Choose every node from the new head to the new tail.',
        labels: labels.slice(0, 5),
        answer: [4, 3, 2, 1, 0],
        layout: 'chain',
        hint: 'Start at the old tail. Each link will point to the previous node.',
        why:
          'The old tail ' +
          labels[4] +
          ' becomes the head. Before changing each link, save the original successor.',
      }
    case 3: {
      const open = shuffled(3, rand)
        .map((i) => '([{'[i])
        .join('')
      const closes = shuffled(3, rand).map((i) => ')]}'[i])
      const answer = [...open].reverse().map((c) => closes.indexOf(')]}'['([{'.indexOf(c)]))
      return {
        title: 'Close the stack',
        task: 'The input starts with ' + open + ' — choose the closing brackets in order.',
        labels: closes,
        answer,
        hint: 'The last opener must close first.',
        why:
          open +
          answer.map((i) => closes[i]).join('') +
          ' is balanced. Each closer removes the most recent unmatched opener.',
      }
    }
    case 4: {
      const a = numbers.slice(0, 7).sort((x, y) => x - y)
      const k = [0, 2, 4, 6][rand(4)]
      const mid = k < 3 ? 1 : 5
      return {
        title: 'Halve the range',
        task:
          'Find ' + a[k] + ' by binary search. Select each midpoint you inspect, including the match.',
        labels: a.map(String),
        answer: [3, mid, k],
        hint: 'Start in the middle. Discard that midpoint and the half that cannot contain the target.',
        why:
          'Compare ' +
          a[3] +
          ', then ' +
          a[mid] +
          ', then ' +
          a[k] +
          '. Each comparison leaves one smaller search interval.',
      }
    }
    case 5: {
      const a = [1, 2, 4, 8, 16],
        order = shuffled(5, rand),
        mask = [7, 11, 13, 14, 19, 21, 22, 25, 26, 28][rand(10)]
      const answer = order.flatMap((v, i) => (mask & (1 << v) ? [i] : []))
      const vals = order.map((i) => String(a[i]))
      return {
        title: 'Build the subset',
        task: 'Choose a subset totaling ' + mask + '. Select the positions from left to right.',
        labels: vals,
        answer,
        hint: 'At each tile, try including it or skipping it. Each value can appear once.',
        why:
          answer.map((i) => vals[i]).join(' + ') +
          ' = ' +
          mask +
          '. These powers of two have a unique subset for each sum.',
      }
    }
    case 6:
      return {
        title: 'Walk the tree',
        task: 'Visit all nodes in inorder. Select the values in the order you would append them.',
        layout: 'tree',
        labels: labels.slice(0, 5),
        edges: [
          [0, 1],
          [0, 2],
          [1, 3],
          [1, 4],
        ],
        answer: [3, 1, 4, 0, 2],
        hint: 'Visit the entire left subtree before the parent. Repeat that rule at every node.',
        why:
          'The subtree rooted at ' +
          labels[1] +
          ' finishes before ' +
          labels[0] +
          '. The right subtree comes last. Node values need not be sorted.',
      }
    case 7: {
      const answer = shuffled(6, rand)
        .sort((i, j) => numbers[j] - numbers[i])
        .slice(0, 3)
      return {
        title: 'Keep the top three',
        task: 'A size-three min heap has processed these scores. Empty it by repeatedly removing the minimum. Pick the three results in order.',
        labels,
        answer: answer.reverse(),
        hint: 'Find the three largest scores. The smallest of those three leaves first.',
        why:
          'Keep only the three best scores by removing the minimum whenever size reaches four. The root is now the third largest, ' +
          numbers[answer[0]] +
          '.',
      }
    }
    case 8: {
      const names = ['A', ...shuffled(4, rand).map((i) => 'BCDE'[i])]
      const answer = [0, ...[1, 2].sort((a, b) => names[a].localeCompare(names[b]))]
      answer.push(answer[1] + 2, answer[2] + 2)
      return {
        title: 'Explore in layers',
        task: 'Start BFS at A. Select vertices in dequeue order. Enqueue each vertex’s unseen neighbors alphabetically.',
        layout: 'graph',
        labels: names,
        edges: [
          [0, 1],
          [0, 2],
          [1, 3],
          [2, 4],
          [3, 4],
        ],
        answer,
        hint: 'Both immediate neighbors of A leave the queue before any vertex two hops away.',
        why:
          'Visit ' +
          names[answer[1]] +
          ' before ' +
          names[answer[2]] +
          '. Their children enter the queue in that same parent order.',
      }
    }
    case 9: {
      const t = rand(4),
        a = [
          [t, t + 7],
          [t + 1, t + 3],
          [t + 3, t + 5],
          [t + 5, t + 8],
          [t + 2, t + 6],
        ],
        order = shuffled(5, rand)
      return {
        title: 'Fit the meetings',
        task: 'Choose the most meetings for one room, in time order. A meeting may start when another ends.',
        layout: 'interval',
        labels: order.map((i) => a[i].join(' – ')),
        answer: [1, 2, 3].map((i) => order.indexOf(i)),
        hint: 'Choose the compatible meeting that ends first. Repeat from its finish time.',
        why:
          'The short meetings touch at ' +
          (t + 3) +
          ' and ' +
          (t + 5) +
          '. Taking the long early meeting blocks all three.',
      }
    }
    default: {
      const c = 3 + rand(4),
        order = shuffled(5, rand),
        coins = [1, c, c + 1],
        cost = [0]
      for (let i = 1; i <= 2 * c; i++)
        cost[i] = 1 + Math.min(...coins.filter((v) => v <= i).map((v) => cost[i - v]))
      return {
        title: 'Fill the final cell',
        task:
          'Coins are ' +
          coins.join(', ') +
          '. What is the fewest coins for ' +
          2 * c +
          '? Choose the value of dp[' +
          2 * c +
          '].',
        labels: order.map((i) => String(i + 1)),
        answer: [order.indexOf(cost[2 * c] - 1)],
        hint: 'Try each possible last coin. Add one to the best cost of the remainder.',
        why:
          'For last coins ' +
          coins.join(', ') +
          ', the candidate costs are ' +
          coins.map((v) => cost[2 * c - v] + 1).join(', ') +
          '. Two ' +
          c +
          's beat taking ' +
          (c + 1) +
          ' first.',
      }
    }
  }
}
export function mismatch(q: Puzzle, picks: number[]) {
  return Math.max(
    ...[q.answer, ...(q.alternatives ?? [])].map((order) => {
      const i = order.findIndex((v, k) => picks[k] !== v)
      return i === -1 ? order.length : i
    }),
  )
}

// A run stays small enough for the account preference limit, including a partial answer.
export type Run = {
  seed: number
  deck: number[]
  i: number
  grades: string
  picks: number[]
  help: number
  wrongAt?: number
}
export const gradeNames: Record<string, string> = {
  I: 'Independent',
  H: 'With hint',
  R: 'Corrected',
  W: 'Worked example',
}
const count = topics.length
export function sprintMemory(s: State, id: number) {
  const [level, due, recall = ''] = (s.prefs['summit-' + id] || '').split('/')
  if (
    !Number.isInteger(+level) ||
    +level < 0 ||
    +level > 4 ||
    !Number.isFinite(+due) ||
    +due < 0 ||
    +due > 8640000000000000 ||
    !/^[IHRW]{0,8}$/.test(recall)
  )
    return { level: 0, due: 0, recall: '' }
  return { level: +level, due: +due, recall }
}
export function duePuzzles(s: State, now: number) {
  return Array.from({ length: count * 2 }, (_, id) => id).filter((id) => {
    const { due } = sprintMemory(s, id)
    return due > 0 && due <= now
  })
}
export function newRun(s: State, size: 3 | 5, focus: number, now: number): Run {
  const rand = rng(now),
    due = duePuzzles(s, now)
  const started = sprintProblems.filter((i) => s.reviews[i]).length
  function rank(id: number) {
    const topic = id % count,
      i = sprintProblems[topic],
      m = sprintMemory(s, id)
    if (due.includes(id)) return m.level === 0 ? 0 : 1
    if (m.due) return 9
    if (
      practiceStatus(s, i) === 'retry' ||
      (s.events['miss-' + i]?.at ?? 0) > (s.events['fixed-' + i]?.at ?? 0)
    )
      return 2
    if (s.reviews[i]?.due <= now) return 3
    if (topics[topic] === s.prefs.weakness) return 4
    if (started === 0 && topic < 5) return id < count ? 5 : 6
    return id < count ? 6 : 7
  }
  const ids = shuffled(count * 2, rand).sort((a, b) => rank(a) - rank(b))
  const deck: number[] = []
  if (Number.isInteger(focus) && focus >= 0 && focus < count * 2) deck.push(focus)
  // Alternate action puzzles with pseudocode and vary topics within the run.
  while (deck.length < size) {
    const available = ids.filter((id) => !deck.some((prev) => prev % count === id % count))
    const wantCode = deck.length % 2 === 1
    const top = rank(available[0])
    const chosen = available.find(
      (id) => id >= count === wantCode && rank(id) <= (top < 5 ? top : top + 2),
    )
    deck.push(chosen ?? available[0])
  }
  return { seed: now, deck, i: 0, grades: '', picks: [], help: 0 }
}
export function readRun(s: State): Run | null {
  try {
    const r = JSON.parse(s.prefs.summitRun) as Run
    if (
      !r ||
      !Number.isSafeInteger(r.seed) ||
      ![3, 5].includes(r.deck.length) ||
      !Array.isArray(r.deck) ||
      !r.deck.every((id) => Number.isInteger(id) && id >= 0 && id < count * 2) ||
      new Set(r.deck).size !== r.deck.length ||
      !Number.isInteger(r.i) ||
      r.i < 0 ||
      r.i > r.deck.length ||
      typeof r.grades !== 'string' ||
      !/^[IHRW]*$/.test(r.grades) ||
      r.grades.length < r.i ||
      r.grades.length > Math.min(r.i + 1, r.deck.length) ||
      !Array.isArray(r.picks) ||
      new Set(r.picks).size !== r.picks.length ||
      ![0, 1, 2].includes(r.help)
    )
      return null
    if (r.i < r.deck.length) {
      const q = puzzle(r.deck[r.i], r.seed)
      if (
        r.picks.length > q.answer.length ||
        r.picks.some((i) => !Number.isInteger(i) || i < 0 || i >= q.labels.length)
      )
        return null
    }
    return r
  } catch {
    return null
  }
}
export const storeRun = (s: State, r: Run): State => ({
  ...s,
  prefs: { ...s.prefs, summitRun: JSON.stringify(r) },
})
export function gradeRun(s: State, r: Run, reveal: boolean, now: number) {
  if (r.i >= r.deck.length || r.grades.length !== r.i) return s
  const id = r.deck[r.i],
    q = puzzle(id, r.seed)
  const correct = mismatch(q, r.picks) === q.answer.length
  if (!correct && !reveal) {
    const wrongAt = mismatch(q, r.picks)
    return storeRun(s, { ...r, help: 2, wrongAt, picks: r.picks.slice(0, wrongAt) })
  }
  const grade = reveal ? 'W' : r.help === 2 ? 'R' : r.help === 1 ? 'H' : 'I'
  const level = grade === 'I' ? Math.min(4, sprintMemory(s, id).level + 1) : 0
  const due = new Date(now)
  due.setDate(due.getDate() + [1, 2, 4, 7, 14][level])
  due.setHours(0, 0, 0, 0)
  const next = storeRun(s, { ...r, grades: r.grades + grade, picks: reveal ? q.answer : r.picks })
  const previous = sprintMemory(s, id)
  if (grade !== 'I' || previous.due <= now) {
    const recalled = previous.due > 0 && previous.due <= now
    const history = (previous.recall + (recalled ? grade : '')).slice(-8)
    next.prefs['summit-' + id] = [level, due.getTime(), history].join('/')
  }
  return next
}
export function advanceRun(s: State, r: Run, now: number) {
  if (r.grades.length !== r.i + 1 || r.i >= r.deck.length) return s
  const next = storeRun(s, { ...r, i: r.i + 1, picks: [], help: 0, wrongAt: undefined })
  if (r.i + 1 !== r.deck.length) return next
  // The daily reward is capped and requires solving at least one puzzle without revealing it.
  const key = 'summit-' + dateKey(now)
  const completed = credit(next, key, 0, now)
  return /[^W]/.test(r.grades) ? credit(completed, 'reward-' + key, 10, now) : completed
}
export function sprintWeek(s: State, now: number) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - 6 + i)
    return {
      label: d.toLocaleDateString(undefined, { weekday: 'short' }),
      key: dateKey(d.getTime()),
      done: !!s.events['summit-' + dateKey(d.getTime())],
    }
  })
}

export function sprintReport(s: State, now: number) {
  const rows = Array.from({ length: count * 2 }, (_, id) => ({ id, ...sprintMemory(s, id) }))
    .filter((row) => row.due > 0)
    .sort((a, b) => a.due - b.due)
  const results = rows.map((row) => row.recall).join('')
  return {
    rows,
    attempts: results.length,
    successes: results.split('I').length - 1,
    due: rows.filter((row) => row.due <= now).length,
  }
}
