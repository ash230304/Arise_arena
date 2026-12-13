import { credit, type State } from './progress'

type Alternative = [id: number, reason: string]
export type Pattern = {
  name: string
  idea: string
  title: string
  prompt: string
  variation: string
  hint: string
  others: [Alternative, Alternative]
  example: string
  frames: [string, string][]
  proof: string
  trap: string
  baseline: string
  cost: string
  template: string
  practice?: number
}
// Each example is a small hand-worked trace. A leading * marks the active cells.
export const patterns: Pattern[] = [
  {
    name: 'Two pointers',
    idea: 'Start at opposite ends and move one end inward.',
    title: 'Pack two parcels',
    prompt:
      'Parcel weights are sorted from lightest to heaviest. Can two different parcels weigh exactly 10 kg together? Make one pass using constant extra space.',
    variation:
      'A sorted price list contains duplicates. Find two distinct positions that spend a gift card exactly. Keep only two positions and finish in linear time.',
    hint: 'If the lightest and heaviest together are too light, could the lightest work with anything else?',
    others: [
      [
        1,
        'A lookup table can find a pair, but storing earlier values takes extra space. The order lets you avoid it.',
      ],
      [3, 'A window sums everything between its ends. Only the two chosen positions count here.'],
    ],
    example: 'Target 10 · add only the marked ends',
    frames: [
      ['*1|3|5|7|*12', '1 + 12 = 13. Even the smallest partner makes 12 too large.'],
      ['*1|3|5|*7|12', '1 + 7 = 8. Even the largest remaining partner leaves 1 short.'],
      ['1|*3|5|*7|12', 'Move the left end. 3 + 7 = 10, so positions 1 and 3 work.'],
    ],
    proof:
      'If the sum is too small, every other partner for the left value is smaller or equal. Removing it cannot discard a solution. A sum that is too large rules out the right value by the same argument.',
    trap: 'This elimination needs sorted values. On [3, 7, 1] with target 10, discarding 3 after testing 1 loses the answer. Stop when the pointers meet to avoid using an item twice.',
    baseline:
      'Testing every pair takes O(n²). Each move here rules out one whole row of possible pairs.',
    cost: 'O(n) time · O(1) extra space',
    practice: 6,
    template: `function solve(a, target) {
  let l = 0, r = a.length - 1
  while (l < r) {
    const sum = a[l] + a[r]
    if (sum === target) return [l, r]
    if (sum < target) l++
    else r--
  }
  return []
}`,
  },
  {
    name: 'Complement map',
    idea: 'Remember earlier values and look up the missing partner.',
    title: 'Match two receipts',
    prompt:
      'Receipts arrive in arbitrary order. Return the original positions of two different receipts totaling 8. Aim for one pass and expected linear time.',
    variation:
      'Unsorted sensor readings arrive one at a time. As soon as any two readings cancel to zero, report both arrival indices. You may store past readings.',
    hint: 'For each new value x, what exact value would finish the pair?',
    others: [
      [
        0,
        'The input has no order. A small sum cannot rule out either end, and sorting would lose the one-pass guarantee.',
      ],
      [
        4,
        'Subtracting two cumulative totals gives a whole interval. The pair can skip arbitrary values.',
      ],
    ],
    example: 'Target 8 · earlier value → index',
    frames: [
      ['*4|1|4', 'Need 4. Nothing is stored yet, so save 4 → 0.'],
      ['4|*1|4', 'Need 7. Save 1 → 1.'],
      ['*4|1|*4', 'Need 4. Its earlier index is 0, so return [0, 2].'],
    ],
    proof:
      'Before index i, the map contains only positions strictly before i. Every valid pair has a later endpoint. Its earlier partner is already available when we reach that endpoint.',
    trap: 'Inserting before looking up can pair a value with itself. If you must count all pairs, store frequencies instead of a single index.',
    baseline:
      'Checking all earlier positions at every step takes O(n²). Replace the inner scan with one lookup.',
    cost: 'O(n) expected time · O(n) space',
    practice: 6,
    template: `function solve(a, target) {
  const seen = new Map()
  for (let i = 0; i < a.length; i++) {
    const need = target - a[i]
    if (seen.has(need)) return [seen.get(need), i]
    seen.set(a[i], i)
  }
  return []
}`,
  },
  {
    name: 'Fixed sliding window',
    idea: 'Move a group of fixed width and update its total.',
    title: 'Busiest three hours',
    prompt:
      'Find the largest total across exactly three consecutive hours. Keep one running total and use constant extra space.',
    variation:
      'A sensor reports positive and negative changes. Find the maximum average of exactly k consecutive readings in one pass with constant extra storage on an array.',
    hint: 'Two neighboring groups share every value except the one leaving and the one arriving.',
    others: [
      [4, 'A full table of cumulative totals also works, but uses O(n) storage for a single width.'],
      [
        3,
        'Shrinking until a condition holds changes the required width. Here exactly k elements must count.',
      ],
    ],
    example: 'Width 3 · keep the largest total',
    frames: [
      ['*2|*1|*4|5|1', 'First total = 7.'],
      ['2|*1|*4|*5|1', 'Remove 2 and add 5. The total becomes 10.'],
      ['2|1|*4|*5|*1', 'Remove 1 and add 1. The best total stays 10.'],
    ],
    proof:
      'After subtracting the outgoing value and adding the incoming one, the sum covers precisely the last k entries. Every valid group is evaluated once. Dividing by the same positive k preserves the ranking.',
    trap: 'Start the best score from a real window or negative infinity. A best score of zero fails on all-negative inputs. A maximum element cannot be updated by subtraction.',
    baseline: 'Recomputing each sum costs O(nk). Reuse the overlap between adjacent groups.',
    cost: 'O(n) time · O(1) extra space',
    template: `function solve(a, k) {
  // 1 <= k <= a.length
  let sum = 0, best = -Infinity
  for (let i = 0; i < a.length; i++) {
    sum += a[i]
    if (i >= k) sum -= a[i - k]
    if (i >= k - 1) best = Math.max(best, sum)
  }
  return best
}`,
  },
  {
    name: 'Variable sliding window',
    idea: 'Extend a continuous span and trim its left edge until valid.',
    title: 'Stay within budget',
    prompt:
      'Each day costs a nonnegative amount. Find the longest consecutive trip whose total stays at or below a nonnegative budget. Use one pass and constant space.',
    variation:
      'Find the longest stretch of a binary log with at most k failures. A 1 means failure. The stretch can have any length and you need a linear scan.',
    hint: 'Once a stretch is too expensive, can adding more days ever make that same stretch affordable?',
    others: [
      [2, 'The best length is unknown. Trying every fixed width separately repeats work.'],
      [9, 'Matching one exact difference counts exact totals. The goal allows every smaller total too.'],
    ],
    example: 'Budget 5 · keep the longest affordable stretch',
    frames: [
      ['*2|*3|1|1', '2 + 3 fits. Best length = 2.'],
      ['*2|*3|*1|1', 'Total 6 is too high. Future costs cannot lower it.'],
      ['2|*3|*1|1', 'Drop 2. The remaining total is 4.'],
      ['2|*3|*1|*1', 'Total 5 fits. Best length = 3.'],
    ],
    proof:
      'When a left endpoint is discarded, extending that same span can only maintain or increase its cost. For each right endpoint the earliest surviving left endpoint gives the longest valid suffix. Neither pointer moves backward.',
    trap: 'Negative costs break the proof. With [6, −2] and budget 5, discarding 6 immediately misses the valid length-two trip. For exact sums with negatives, compare cumulative totals.',
    baseline:
      'Trying every start and end costs O(n²). Each element enters once and leaves at most once.',
    cost: 'O(n) time · O(1) extra space',
    practice: 14,
    template: `function solve(a, budget) {
  let left = 0, sum = 0, best = 0
  for (let right = 0; right < a.length; right++) {
    sum += a[right]
    while (sum > budget) sum -= a[left++]
    best = Math.max(best, right - left + 1)
  }
  return best
}`,
  },
  {
    name: 'Prefix sums',
    idea: 'Store totals at boundaries and subtract two of them.',
    title: 'Answer many reports',
    prompt:
      'A ledger never changes. After one preprocessing pass, answer thousands of sum queries over arbitrary inclusive ranges in constant time each.',
    variation:
      'A static row of seats uses 1 for occupied and 0 for empty. Answer counts of occupied seats between any two indices in O(1) per query.',
    hint: 'What cancels when you subtract the total before a range from the total through its end?',
    others: [
      [
        2,
        'Query widths and positions change arbitrarily. Sliding from the previous query can require a full scan.',
      ],
      [
        18,
        'Recording changes at endpoints helps with range updates. Here values are fixed and you need immediate range totals.',
      ],
    ],
    example: 'Values [4, −1, 3] · total from index 1 through 2',
    frames: [
      ['*0|4|3|6', 'Start with zero before the first item. Each next cell includes one more value.'],
      ['0|*4|3|*6', 'The boundaries are before index 1 and after index 2.'],
      ['0|4|3|*6 − 4', 'Subtract to get 2, the sum of −1 and 3.'],
    ],
    proof:
      'P[i] stores the sum of the first i entries. P[r+1] and P[l] both include the same first l entries, so their difference keeps exactly the requested range.',
    trap: 'Use r + 1 for an inclusive right endpoint. Changing one original value makes every later cumulative total stale.',
    baseline:
      'Summing from scratch takes O(n) per query. A single table makes each query two reads and one subtraction.',
    cost: 'O(n + q) time · O(n) extra space for q queries',
    template: `function solve(a, queries) {
  const p = [0]
  for (const x of a) p.push(p.at(-1) + x)
  return queries.map(([l, r]) => p[r + 1] - p[l])
}`,
  },
  {
    name: 'Fast and slow pointers',
    idea: 'Follow the same links at different speeds.',
    title: 'A route that never ends',
    prompt:
      'Each stop has a single next link or ends the route. Can you tell whether a route loops using constant extra memory?',
    variation:
      'Starting at one account, repeatedly follow its sole referral link. Detect whether you revisit an account without storing a set of visited accounts.',
    hint: 'Imagine two runners moving around the same circular track at different speeds.',
    others: [
      [0, 'There is no known far end to start from and a forward link cannot move backward.'],
      [
        16,
        'Building connected groups needs storage per node and ignores link direction. You only need one walk.',
      ],
    ],
    example: 'A → B → C → D → B · slow moves one, fast moves two',
    frames: [
      ['A|*B slow|*C fast|D', 'After one move both are in the loop.'],
      ['A|*B fast|*C slow|D', 'Fast wraps from D to B.'],
      ['A|B|C|*D both', 'They share the same node. The route cycles.'],
    ],
    proof:
      'Inside a loop of length c, the faster pointer gains one position per round. Its relative position visits every remainder modulo c, including zero. Without a cycle it reaches an end.',
    trap: 'Compare node identities, not equal values. Check both fast and fast.next before taking two steps. A branching graph requires a different traversal.',
    baseline: 'A visited set costs O(n) memory. Two pointers use the links themselves.',
    cost: 'O(n) time · O(1) extra space',
    practice: 17,
    template: `function solve(head) {
  let slow = head, fast = head
  while (fast && fast.next) {
    slow = slow.next
    fast = fast.next.next
    if (slow === fast) return true
  }
  return false
}`,
  },
  {
    name: 'Stack',
    idea: 'Resolve the most recently opened item first.',
    title: 'Close the right tag',
    prompt:
      'A stream opens and closes nested tags of different types. Every closing tag must match the most recent unclosed tag. Validate the stream in one pass.',
    variation:
      'A robot records calls and returns with function names. Check whether returns match the active calls in proper nesting order.',
    hint: 'Which unfinished item must be handled before any older item can finish?',
    others: [
      [
        7,
        'Removing items because a larger value arrives would destroy unfinished calls. There is no numeric ordering rule.',
      ],
      [
        13,
        'A first-in, first-out queue handles the oldest item. Nested scopes close the newest item first.',
      ],
    ],
    example: 'Input ([)] · contents after each operation',
    frames: [
      ['*(', 'Open a round bracket.'],
      ['(|*[', 'Open a square bracket inside it.'],
      ['(|*[|*)', 'The closer needs a round bracket but the top is square. Reject.'],
    ],
    proof:
      'After each valid prefix, the stack contains exactly the unmatched openings in order. A closer has only one legal partner, the top item. At the end all openings must be gone.',
    trap: 'Equal counts alone accept ([)]. Also reject a closer when the stack is empty and leftover openings at the end.',
    baseline:
      'Repeatedly deleting adjacent matched pairs can require O(n²) work. A stack handles each token once.',
    cost: 'O(n) time · O(n) space',
    practice: 20,
    template: `function solve(text) {
  const stack = [], match = {')':'(', ']':'[', '}':'{'}
  for (const c of text) {
    if (!(c in match)) stack.push(c)
    else if (stack.pop() !== match[c]) return false
  }
  return stack.length === 0
}`,
  },
  {
    name: 'Monotonic stack',
    idea: 'Keep unanswered positions in order until a stronger value arrives.',
    title: 'Wait for warmer weather',
    prompt:
      'For every day find the first later day with a strictly higher temperature. Handle all days together in linear time.',
    variation:
      'For each building, find the nearest strictly taller building to its right. There is no fixed distance limit. Aim for linear time.',
    hint: 'When a new high arrives, how many earlier unanswered positions can it settle immediately?',
    others: [
      [
        8,
        'A deque can simulate a stack, but there is no fixed boundary to expire old positions. Only the newest unresolved end needs removal.',
      ],
      [
        0,
        'Moving two outer ends gives no way to remember all the waiting positions. The nearest larger value matters for every index.',
      ],
    ],
    example: '[5, 2, 4, 6] · pending values, newest on right',
    frames: [
      ['*5|*2', 'Both are waiting. The values decrease.'],
      ['5|*4', '4 resolves 2, then waits behind 5.'],
      ['*6', '6 resolves 4 and 5. No later value resolves 6.'],
    ],
    proof:
      'An unresolved value cannot have a larger value between its index and the current one, or it would already have been removed. The first larger arrival resolves it. A position is pushed once and popped at most once, even though the code has a nested loop.',
    trap: 'Use a strict comparison. An equal temperature does not settle a waiting day. Keep indices so equal values at different positions remain distinguishable.',
    baseline: 'A separate scan to the right for every item costs O(n²) on decreasing input.',
    cost: 'O(n) time · O(n) space',
    practice: 21,
    template: `function solve(a) {
  const pending = [], next = Array(a.length).fill(-1)
  for (let i = 0; i < a.length; i++) {
    while (pending.length && a[pending.at(-1)] < a[i])
      next[pending.pop()] = i
    pending.push(i)
  }
  return next // indices, use a[next[i]] for values
}`,
  },
  {
    name: 'Monotonic deque',
    idea: 'Expire old candidates at the front and remove weaker ones at the back.',
    title: 'Peaks on a moving chart',
    prompt:
      'Report the maximum for every consecutive group of k readings. Use linear total time and O(k) extra space.',
    variation:
      'Report the cheapest fare in every overlapping seven-day period. Keep only candidates that can still become the minimum. Use a linear scan.',
    hint: 'An older, worse reading leaves sooner than a newer, better reading. Could the old one ever win again?',
    others: [
      [
        2,
        'A running sum can subtract the departing value. A single extreme cannot tell you the next best value when it leaves.',
      ],
      [
        19,
        'A heap can retrieve extremes but typically spends logarithmic time updating them. Here the ordered expiry allows linear total work.',
      ],
    ],
    example: 'Width 3 · [5, 2, 4, 1] · deque of candidates',
    frames: [
      ['*5|2', '5 leads. Keep 2 because it expires later.'],
      ['*5|4', '4 replaces 2. The first window maximum is 5.'],
      ['*4|1', '5 expires. 4 leads the next window, with 1 behind it.'],
    ],
    proof:
      'The deque is a queue accessible at both ends. For maxima it holds increasing indices with decreasing values. A newer value at least as large dominates an older one for the rest of its lifetime. Each index enters once and leaves once, so all removals together cost O(n).',
    trap: 'Store indices for expiration. For a minimum reverse the comparison. If ties must prefer the earliest maximum, remove only strictly smaller values.',
    baseline:
      'Scanning each full window takes O(nk). Keep only candidates that might outlive the current best.',
    cost: 'O(n) time · O(k) extra space',
    practice: 24,
    template: `function solve(a, k) {
  // Circular storage, 1 <= k <= a.length
  const q = Array(k), out = []
  let h = 0, size = 0
  for (let i = 0; i < a.length; i++) {
    if (size && q[h] <= i - k) {
      h = (h + 1) % k
      size--
    }
    while (size && a[q[(h+size-1)%k]] <= a[i]) size--
    q[(h + size++) % k] = i
    if (i >= k - 1) out.push(a[q[h]])
  }
  return out
}`,
  },
  {
    name: 'Prefix sum + hash map',
    idea: 'Count earlier running totals that would give the exact difference.',
    title: 'Refunds in the ledger',
    prompt:
      'A ledger contains payments and negative refunds. Count all nonempty consecutive ranges with total exactly 3 in expected linear time.',
    variation:
      'A walk moves left or right by one each second. Count every nonempty time interval with zero displacement in expected linear time.',
    hint: 'If the total now is S, which earlier total would make the difference exactly k? More than one boundary may work.',
    others: [
      [
        3,
        'With negative changes, a total above the target can fall again. Shrinking early loses valid ranges.',
      ],
      [
        4,
        'A prefix table checks one interval quickly, but trying all boundary pairs still takes quadratic time. Count earlier totals by value.',
      ],
    ],
    example: '[4, −1, 0] · target 3 · cumulative totals',
    frames: [
      ['*0', 'Record the empty prefix once. It lets a range start at index 0.'],
      ['0|*4', 'Need 4 − 3 = 1. No match. Keep 4 even though it exceeds 3.'],
      ['*0|4|*3', 'Need 0. One match counts [4, −1].'],
      ['*0|4|3|*3', 'Need 0 again. [4, −1, 0] is a second match.'],
    ],
    proof:
      'A range from l up to but excluding r sums to P[r] − P[l]. At each right boundary, exactly the earlier boundaries with P[l] = P[r] − k work. Frequencies count distinct starting positions even when totals repeat.',
    trap: 'Query before saving the current prefix or k = 0 will count an empty range. A set also undercounts. For [0, 0] there are three nonempty zero-sum ranges.',
    baseline:
      'Enumerating every pair of boundaries takes O(n²). Group equal left-boundary totals into a frequency map.',
    cost: 'O(n) expected time · O(n) space',
    template: `function solve(a, k) {
  const freq = new Map([[0, 1]])
  let sum = 0, count = 0
  for (const x of a) {
    sum += x
    count += freq.get(sum - k) ?? 0
    freq.set(sum, (freq.get(sum) ?? 0) + 1)
  }
  return count
}`,
  },
  {
    name: 'Binary search on the answer',
    idea: 'Find the first candidate that passes a one-way feasibility test.',
    title: 'Smallest delivery van',
    prompt:
      'Packages must ship in order within D days. Find the smallest integer capacity that works. A larger capacity always works once a smaller one does. Avoid testing every capacity.',
    variation:
      'Find the minimum integer speed that finishes all piles before a deadline. You can check a speed in one scan and every faster speed also works. Speeds go up to a billion.',
    hint: 'Write yes or no under increasing guesses. How many times can the answer change?',
    others: [
      [
        0,
        'The endpoints are guesses about capacity, not two input items forming a pair. You can eliminate half the guesses with one check.',
      ],
      [
        11,
        'A table over all capacities can be enormous. The single transition from impossible to possible allows a much smaller search.',
      ],
    ],
    example: 'Weights [3, 2, 4] · two days · capacity guesses',
    frames: [
      ['4|5|*6|7|8|9', '6 fits [3, 2] then [4]. Keep 6 as a possible minimum.'],
      ['4|*5|6', '5 also fits. Lower the upper bound again.'],
      ['*4|5', '4 needs three days. Discard 4 and everything smaller.'],
      ['*5', 'The smallest feasible capacity is 5.'],
    ],
    proof:
      'Packing as many consecutive packages as fit each day gets at least as far as any other valid packing after the same number of days. This makes the check exact. If a capacity works, the same packing works at every larger capacity. Maintain a range containing the first success.',
    trap: 'A yes at mid could be the first yes, so keep mid. A no eliminates mid itself. This fails when feasibility alternates, for example when an exact divisibility constraint is added.',
    baseline:
      'Checking all R integer candidates takes O(nR). Halving the candidate interval reduces the number of scans.',
    cost: 'O(n log(R + 1)) time · O(1) extra space',
    practice: 25,
    template: `function solve(weights, days) {
  let lo = 0, hi = 0
  for (const w of weights) { lo = Math.max(lo, w); hi += w }
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2)
    let load = 0, used = 1
    for (const w of weights) {
      if (load + w > mid) { used++; load = 0 }
      load += w
    }
    if (used <= days) hi = mid
    else lo = mid + 1
  }
  return lo
}`,
  },
  {
    name: 'Dynamic programming',
    practice: 47,
    idea: 'Solve each repeated smaller question once and reuse its result.',
    title: 'Choose nonadjacent rewards',
    prompt:
      'Choose any set of nonadjacent boxes to maximize total reward. You only need the best score. Find it in linear time.',
    variation:
      'Workshops occupy one day each. Attending one forces you to skip the next day. Maximize the points from an entire calendar in one scan.',
    hint: 'At the final position, your two possibilities are take or skip. Which earlier best scores does each need?',
    others: [
      [
        12,
        'Trying every legal subset repeats the same remaining choice many times. Only the best score for each prefix matters.',
      ],
      [
        3,
        'Chosen items can be separated by gaps. A single continuous window cannot represent these choices.',
      ],
    ],
    example: 'Rewards [4, 5, 4] · best score for each prefix',
    frames: [
      ['0|*4', 'An empty prefix scores 0. With one box choose 4.'],
      ['0|4|*5', 'Skip for 4 or take 5 + 0. Keep 5.'],
      ['0|4|5|*8', 'Skip for 5 or take 4 + 4. The two outer boxes win.'],
    ],
    proof:
      'Let best(i) be the highest score from the first i boxes. Every solution either skips box i, giving best(i−1), or takes it, leaving exactly the first i−2 boxes eligible. Both choices are attainable. Keeping the last two answers is sufficient.',
    trap: 'Taking the largest reward first fails on [4, 5, 4]. Updating the older score before computing the new one can accidentally permit neighbors. To recover chosen indices, keep decisions or the full table.',
    baseline:
      'Branching recursively without saving answers repeats work exponentially. Compute each prefix once.',
    cost: 'O(n) time · O(1) extra space',
    template: `function solve(rewards) {
  let older = 0, best = 0
  for (const x of rewards) {
    const next = Math.max(best, older + x)
    older = best
    best = next
  }
  return best
}`,
  },
  {
    name: 'Backtracking',
    practice: 33,
    idea: 'Choose, explore, undo and try the next legal choice.',
    title: 'Build every team',
    prompt:
      'List every possible team of exactly k people from n distinct volunteers. Order within a team does not matter. Stop exploring an option once too few volunteers remain.',
    variation:
      'Output every possible set of k distinct toppings from a menu. Grow one selection at a time and avoid generating the same set in different orders.',
    hint: 'The output requires actual choices, not just a count. How do you restore a partial choice before trying its sibling?',
    others: [
      [
        11,
        'A table of counts can tell you how many choices exist. You still need to construct every requested result.',
      ],
      [
        19,
        'Keeping only the best k values gives one selection, while every possible selection is requested.',
      ],
    ],
    example: 'Choose two of A, B, C · current path',
    frames: [
      ['*A|*B', 'Save a copy of [A, B].'],
      ['*A|B|*C', 'Undo B and choose C. Save [A, C].'],
      ['A|*B|*C', 'Undo both. Start at B and choose C. Save [B, C].'],
    ],
    proof:
      'Choosing only later indices forces each team into exactly one increasing order. Every legal team has such an order. Undo restores the parent state so one branch cannot leak into the next.',
    trap: 'Save a copy of the current path. Saving the same mutable array makes earlier results change. No algorithm can explicitly print exponentially many teams in linear time.',
    baseline:
      'Filtering all 2ⁿ subsets wastes branches that cannot reach size k. Generate only prefixes that can finish.',
    cost: 'O((k + 1) × C(n,k)) time · O(k + 1) working space excluding output',
    template: `function solve(a, k) {
  const out = [], path = []
  function visit(start) {
    if (path.length === k) { out.push([...path]); return }
    const need = k - path.length
    for (let i = start; i <= a.length - need; i++) {
      path.push(a[i])
      visit(i + 1)
      path.pop()
    }
  }
  visit(0)
  return out
}`,
  },
  {
    name: 'Breadth-first search',
    practice: 41,
    idea: 'Visit all places one step away before places two steps away.',
    title: 'Fewest train stops',
    prompt:
      'A transit network contains cycles. Every connection costs one stop. Find the fewest stops from a station to all others in linear time in the network size.',
    variation:
      'Every legal move in a maze takes one second. Treat cells as locations connected by allowed moves. Find the minimum seconds to each reachable cell without a priority queue.',
    hint: 'Does the first route discovered at a smaller number of moves always cost less?',
    others: [
      [
        14,
        'A weighted shortest-path algorithm would work, but a priority queue adds overhead. Every edge has equal cost.',
      ],
      [
        16,
        'Groups answer whether locations connect. They cannot tell whether the shortest route takes two or twenty moves.',
      ],
    ],
    example: 'A connects to B and C · both connect to D',
    frames: [
      ['*A 0|B ?|C ?|D ?', 'Start at A with distance zero.'],
      ['A 0|*B 1|*C 1|D ?', 'Queue B then C. Both cost one move.'],
      ['A 0|B 1|C 1|*D 2', 'B discovers D. C cannot improve it, so enqueue D only once.'],
    ],
    proof:
      'The queue holds locations in order of increasing distance, with at most two consecutive distance levels present. A shorter path would have reached the previous level sooner and already discovered this location.',
    trap: 'Mark a location when it enters the queue to prevent duplicates. Unequal travel costs break the link between path length and price.',
    baseline:
      'Enumerating paths can revisit cycles indefinitely. Visit each vertex once and scan each edge once.',
    cost: 'O(V + E) time · O(V) space for V vertices and E edges',
    template: `function solve(graph, start) {
  const dist = Array(graph.length).fill(-1), q = [start]
  dist[start] = 0
  for (let h = 0; h < q.length; h++) {
    const u = q[h]
    for (const v of graph[u]) if (dist[v] === -1) {
      dist[v] = dist[u] + 1
      q.push(v)
    }
  }
  return dist
}`,
  },
  {
    name: 'Dijkstra’s algorithm',
    idea: 'Expand the location with the smallest known total cost.',
    title: 'Cheapest route',
    prompt:
      'Roads have different nonnegative tolls. Routes can contain cycles. Find the smallest total toll from one city to every city, even if a cheaper trip uses more roads.',
    variation:
      'Network links have different delays, including zero. Find the earliest arrival at every device from a single sender. Loops are allowed and delays never go below zero.',
    hint: 'Should you process the fewest hops first, or the smallest total cost seen so far?',
    others: [
      [
        13,
        'A route with one edge costing 9 loses to two edges costing 2 each. Counting edges misses this improvement.',
      ],
      [15, 'Ordering all dependencies needs an acyclic graph. Roads here can form loops.'],
    ],
    example: 'A → B costs 9 · A → C costs 2 · C → B costs 2',
    frames: [
      ['*A 0|B ∞|C ∞', 'Only A has a known cost.'],
      ['A 0|B 9|*C 2', 'After inspecting A, choose C next because 2 is smallest.'],
      ['A 0|*B 4|C 2', 'Travel through C. A cost of 4 improves B from 9.'],
      ['A 0|*B 4|C 2', 'Finalize B at 4. Ignore its older queue entry at 9.'],
    ],
    proof:
      'Suppose a cheaper route to the cheapest unsettled city exists. The first unsettled vertex on that route already has a tentative cost no larger than the cheaper route, because all remaining edges are nonnegative. That contradicts our choice of the cheapest city.',
    trap: 'Discovery is not final. Improve a distance whenever a cheaper route appears. A negative edge could later reduce an already finalized cost, invalidating the proof.',
    baseline:
      'Scanning every unvisited city to pick the next minimum costs O(V² + E). A min-heap keeps the cheapest candidate at its root.',
    cost: 'O(V + E log(E + 2)) time · O(V + E) space with stale heap entries',
    template:
      heapCode() +
      `
function solve(graph, start) {
  // graph[u] contains [destination, cost] pairs
  const dist = Array(graph.length).fill(Infinity)
  const heap = new MinHeap()
  dist[start] = 0
  heap.push([0, start])
  while (heap.a.length) {
    const [d, u] = heap.pop()
    if (d !== dist[u]) continue
    for (const [v, w] of graph[u]) {
      if (d + w >= dist[v]) continue
      dist[v] = d + w
      heap.push([dist[v], v])
    }
  }
  return dist
}`,
  },
  {
    name: 'Topological sort',
    practice: 42,
    idea: 'Release tasks only when all their prerequisites are done.',
    title: 'Plan a course order',
    prompt:
      'Each course may require several earlier courses. Give an order satisfying every dependency, or detect that no complete order exists.',
    variation:
      'A build system must run every job after all jobs that feed it. Produce a valid schedule and detect circular requirements.',
    hint: 'Count how many unfinished prerequisites each task has. Which tasks can begin now?',
    others: [
      [
        13,
        'An ordinary traversal can reach a task through one parent while other prerequisites remain. You must wait for all incoming requirements.',
      ],
      [
        16,
        'Grouping connected tasks loses the direction of each dependency. A valid order needs that direction.',
      ],
    ],
    example: 'A and B must both finish before C',
    frames: [
      ['*A 0|*B 0|C 2', 'A and B have zero unmet requirements.'],
      ['A ✓|*B 0|C 1', 'Finish A. C still needs B.'],
      ['A ✓|B ✓|*C 0', 'Finish B. Now C can run.'],
    ],
    proof:
      'Each count equals the number of incoming edges from unfinished tasks. Removing a zero-count task cannot violate a dependency. If tasks remain but none is ready, follow unfinished predecessors. A finite set forces a repeat, proving a cycle.',
    trap: 'Build each edge from prerequisite to dependent. A partial order of only the reachable tasks is insufficient. Check that the output includes every task.',
    baseline:
      'Repeatedly rescanning every prerequisite wastes work. Update only the direct dependents of each finished task.',
    cost: 'O(V + E) time · O(V) extra space beyond the graph',
    template: `function solve(graph) {
  const degree = Array(graph.length).fill(0), q = []
  for (const edges of graph) for (const v of edges) degree[v]++
  degree.forEach((n, i) => { if (!n) q.push(i) })
  for (let h = 0; h < q.length; h++)
    for (const v of graph[q[h]]) if (--degree[v] === 0) q.push(v)
  return q.length === graph.length ? q : null
}`,
  },
  {
    name: 'Disjoint set union',
    idea: 'Keep a representative for each group and join groups on demand.',
    title: 'Connect islands',
    prompt:
      'Undirected bridges are added one at a time and never removed. After each addition, answer many questions about whether two islands are connected. Avoid traversing the network per query.',
    variation:
      'Friend groups merge permanently throughout the day. Support repeated same-group checks and merges in nearly constant time per operation.',
    hint: 'You need a yes or no about membership, without finding the actual route.',
    others: [
      [
        13,
        'Searching from scratch is correct but repeats a traversal after every update. You can remember group membership instead.',
      ],
      [
        15,
        'These links have no prerequisite direction. Cycles are legal and should not invalidate a connection.',
      ],
    ],
    example: 'Letters are islands · numbers are group representatives',
    frames: [
      ['*A 0|*B 0|C 2|D 3', 'Join A and B.'],
      ['A 0|B 0|*C 2|*D 2', 'Join C and D. A and D are still separate.'],
      ['A 0|*B 0|*C 0|D 0', 'Join B and C. A and D now have the same representative.'],
    ],
    proof:
      'A root identifies one connected component. Joining two roots merges exactly their components. Shortening paths to that root preserves membership. Attaching smaller trees below larger ones controls tree height.',
    trap: 'Joining arbitrary nodes instead of their roots can detach part of a group. Simple union-find cannot split a component after edge deletion or report shortest paths.',
    baseline:
      'A fresh traversal per query costs O(V + E). Maintain root links and skip ancestors when finding them.',
    cost: 'O(n + q α(n)) time · O(n) space. α grows extremely slowly, so average operations are nearly constant.',
    template: `function solve(n, operations) {
  const parent = Array.from({length:n}, (_,i) => i)
  const size = Array(n).fill(1), out = []
  function root(x) {
    while (x !== parent[x]) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  for (const [op, a, b] of operations) {
    let x = root(a), y = root(b)
    if (op === 'same') { out.push(x === y); continue }
    if (x === y) continue
    if (size[x] < size[y]) [x, y] = [y, x]
    parent[y] = x
    size[x] += size[y]
  }
  return out
}`,
  },
  {
    name: 'Trie',
    idea: 'Share the beginning of words as a path of letters.',
    title: 'Autocomplete a dictionary',
    prompt:
      'Store many words. For each typed prefix, decide whether any stored word starts with it. Query time should depend only on the number of typed characters.',
    variation:
      'A router stores thousands of digit strings. Check if any number begins with a given nonempty sequence in time proportional to the sequence length.',
    hint: 'Words with the same first characters could share the same first few steps.',
    others: [
      [
        4,
        'Cumulative numeric totals support subtraction. A word prefix needs a chain of matching symbols.',
      ],
      [
        1,
        'A dictionary of complete words cannot answer partial matches directly. Storing every prefix as a separate string repeats characters.',
      ],
    ],
    example: 'Store car and cat · search for ca',
    frames: [
      ['*root|c|a|r / t', 'Start before the first letter.'],
      ['root|*c|a|r / t', 'Both words follow the same c edge.'],
      ['root|c|*a|r / t', 'The path exists, so ca is a valid prefix. It is not a complete word.'],
    ],
    proof:
      'Every node represents exactly the string of edge labels from the root. An inserted word creates every prefix along its path. A missing edge means no inserted word extends that prefix.',
    trap: 'For exact-word queries also mark word endings. Narrow alphabets can use arrays, while sparse child maps avoid many empty slots.',
    baseline:
      'Scanning n words can cost O(nL) per query. Build shared paths once and walk only L typed letters.',
    cost: 'O(S) build and space · O(L) expected per query for S stored characters and prefix length L',
    template: `function solve(words, prefix) {
  const root = new Map()
  for (const word of words) {
    let node = root
    for (const c of word) {
      if (!node.has(c)) node.set(c, new Map())
      node = node.get(c)
    }
  }
  let node = root
  for (const c of prefix) {
    node = node.get(c)
    if (!node) return false
  }
  return words.length > 0
}`,
  },
  {
    name: 'Difference array',
    idea: 'Mark where each change begins and where it stops.',
    title: 'Apply many bonuses',
    prompt:
      'Every seat starts at zero. Each bonus adds the same amount to all seats in an inclusive range. Only the final values are needed after all updates. Aim for O(n + q).',
    variation:
      'A calendar starts empty. Each booking adds one visitor for every day from arrival through departure inclusive. Produce daily occupancy once all bookings are known in linear total work.',
    hint: 'A change can be represented by two events, even when it affects a thousand positions.',
    others: [
      [
        4,
        'A table of original prefix totals gets stale after changes. First record where each addition starts and stops, then accumulate once.',
      ],
      [
        2,
        'Updates overlap at arbitrary positions with different widths. One moving group cannot represent all pending additions.',
      ],
    ],
    example: 'Four seats · add 3 to [1, 2], then 2 to [2, 3]',
    frames: [
      ['0|*+3|0|*−3|0', 'Begin the first bonus at 1 and cancel it at 3.'],
      ['0|3|*+2|−3|*−2', 'Begin the second at 2 and cancel just beyond the last seat.'],
      ['0|*3|*5|*2', 'Running totals give the four final values. Ignore the extra slot.'],
    ],
    proof:
      'A running total includes +v from l onward and −v from r + 1 onward. These cancel everywhere after the interval. Addition commutes, so overlapping updates combine correctly.',
    trap: 'Subtract after the inclusive right endpoint. If immediate queries are required between updates, rebuilding the whole result each time is costly. Consider a Fenwick tree for additive updates and point queries.',
    baseline:
      'Visiting every affected position per update can take O(nq). Two boundary writes per update plus one scan suffice.',
    cost: 'O(n + q) time · O(n) space',
    template: `function solve(n, updates) {
  const delta = Array(n+1).fill(0)
  for (const [l, r, v] of updates) {
    delta[l] += v
    delta[r+1] -= v
  }
  for (let i = 1; i < n; i++) delta[i] += delta[i-1]
  return delta.slice(0, n)
}`,
  },
  {
    name: 'Bounded min-heap',
    practice: 37,
    idea: 'Keep only the best k items with the weakest survivor on top.',
    title: 'Live leaderboard',
    prompt:
      'After each score arrives, report the kth largest so far once k scores exist. Duplicates count. Keep O(k) items and spend O(log(k + 1)) time per score.',
    variation:
      'During a one-pass auction, show the lowest bid among the highest k bids after every arrival once enough bids exist. You cannot store the full stream.',
    hint: 'Which single survivor would you evict when a better score arrives?',
    others: [
      [8, 'A moving window drops items by age. Old high scores can remain among the best forever.'],
      [
        0,
        'There is no sorted sequence or fixed pair target. You need to update a rank as new scores arrive.',
      ],
    ],
    example: 'k = 2 · scores [5, 1, 8, 3] · smallest survivor first',
    frames: [
      ['*1|5', 'The second largest is 1 after two scores.'],
      ['*5|8', '8 arrives. Remove 1 and report 5.'],
      ['*5|8', '3 cannot beat 5. The second largest stays 5.'],
    ],
    proof:
      'Assume the heap contains the best k values so far. With one new value, the only possible new top k lie among these k + 1 candidates. Removing their minimum preserves the claim. The root is now the kth largest.',
    trap: 'A max-heap of only k items would evict the best score first. Quickselect is useful for a single offline rank query, but repeated streaming updates favor a bounded heap.',
    baseline:
      'Sorting the whole history after each arrival stores every item. Keep only k survivors and repair a logarithmic-height tree.',
    cost: 'O(n log(k + 1)) time · O(k) extra space excluding output',
    template:
      heapCode() +
      `
function solve(scores, k) {
  const heap = new MinHeap(), out = []
  for (const x of scores) {
    heap.push([x])
    if (heap.a.length > k) heap.pop()
    if (heap.a.length === k) out.push(heap.a[0][0])
  }
  return out
}`,
  },
]
function heapCode() {
  return `class MinHeap {
  a = []
  push(item) {
    const a = this.a
    let i = a.length
    while (i > 0) {
      const p = Math.floor((i - 1) / 2)
      if (a[p][0] <= item[0]) break
      a[i] = a[p]
      i = p
    }
    a[i] = item
  }
  pop() {
    const a = this.a, min = a[0], last = a.pop()
    if (!a.length) return min
    let i = 0
    while (2*i + 1 < a.length) {
      let j = 2*i + 1
      if (j + 1 < a.length && a[j+1][0] < a[j][0]) j++
      if (last[0] <= a[j][0]) break
      a[i] = a[j]
      i = j
    }
    a[i] = last
    return min
  }
}
`
}

export const checks: [question: string, yes: boolean, reason: string][] = [
  [
    'If the input is shuffled, can we still safely discard an end using the sum?',
    false,
    'Without order, another partner might be larger or smaller than the end you tried.',
  ],
  [
    'Can the same value appear twice and form a valid pair?',
    true,
    'Two equal values at different indices are legal. Look up the complement before saving the current index.',
  ],
  [
    'Does a negative reading break the add-one, subtract-one update?',
    false,
    'The width is fixed. Subtraction removes exactly the outgoing contribution regardless of sign.',
  ],
  [
    'Can we use the same budget rule when some days refund money?',
    false,
    'A later refund can rescue a previously expensive span. Removing its start permanently is unsafe.',
  ],
  [
    'Can we get a single item at index i from P[i+1] − P[i]?',
    true,
    'All earlier entries cancel, leaving exactly that item.',
  ],
  [
    'If two different nodes store equal numbers, does that prove a cycle?',
    false,
    'The pointers must meet at the same node object after moving. Values can repeat on a straight path.',
  ],
  [
    'Is it enough for the final count of open brackets to be zero?',
    false,
    '([)] has matching counts but crosses bracket types. The closing order matters.',
  ],
  [
    'Can one new reading settle several earlier positions at once?',
    true,
    'After [5, 4, 2], a 6 settles all three. Each position still leaves the stack only once.',
  ],
  [
    'If equal maxima must favor the earliest index, should we keep equal older values?',
    true,
    'Remove strictly worse values only. The earlier equal index stays at the front until it expires.',
  ],
  [
    'For target zero, is it safe to save the current prefix before looking it up?',
    false,
    'It would match itself, adding a range of length zero. Query first.',
  ],
  [
    'Should a successful midpoint stay in the search range?',
    true,
    'It might be the smallest working candidate. Set the upper bound to the midpoint.',
  ],
  [
    'Would the last two scores still suffice if taking a box blocked the next two boxes?',
    false,
    'Taking box i now needs the best score through i−3. Retain one more previous score.',
  ],
  [
    'Can we skip a branch if there are fewer unused items than remaining places?',
    true,
    'Every descendant has the same shortage. Cutting this branch cannot lose a team.',
  ],
  [
    'Do equal positive edge costs other than one still allow this traversal?',
    true,
    'Every route cost is its number of edges multiplied by the same positive constant.',
  ],
  [
    'Is a cost of zero allowed on an edge?',
    true,
    'A zero-cost edge preserves the nondecreasing cost along a path. Negative costs would violate that property.',
  ],
  [
    'If the ready queue is empty with tasks unfinished, can a valid full schedule still exist?',
    false,
    'Every remaining task needs another remaining task. Following that chain eventually returns to a task on the same chain.',
  ],
  [
    'Can we safely remove a bridge by resetting one endpoint to its own group?',
    false,
    'Other paths may still connect the endpoints. Root links are not a record of all bridges.',
  ],
  [
    'Can a prefix exist without being a stored word?',
    true,
    'The path ca exists for cat, but exact word lookup needs a separate ending marker.',
  ],
  [
    'For an inclusive update [l, r], should the cancellation occur at r?',
    false,
    'Cancel at r + 1 so index r still receives the change.',
  ],
  [
    'Can a score below the current kth largest ever enter the top k if scores are only added?',
    false,
    'The kth largest can only increase or stay equal. A discarded lower score never becomes competitive.',
  ],
]

export const groups = [
  { title: 'Foundations', ids: [0, 1, 2, 3, 4, 5, 6] },
  { title: 'Core techniques', ids: [7, 9, 13, 12, 17, 18, 19] },
  { title: 'Advanced', ids: [8, 10, 11, 14, 15, 16] },
]
export const course = groups.flatMap((g) => g.ids)
export const variations = patterns.map((_, i) => patterns.length + ((i * 7 + 3) % patterns.length))
export const questionOrder = [...course, ...variations]
export const patternId = (n: number) => n % patterns.length
export const done = (s: State, n: number) => !!s.events['radar-pass-' + n]
export const missed = (s: State, n: number) => !!s.events['radar-miss-' + n]
export function recordAnswer(s: State, n: number, correct: boolean, final: boolean) {
  if (!questionOrder.includes(n) || done(s, n)) return s
  if (!correct) return credit(s, 'radar-miss-' + n, 0)
  return final ? credit(s, 'radar-pass-' + n, 10) : s
}
export function optionsFor(n: number) {
  const id = patternId(n)
  const ids = patterns[id].others.map(([k]) => k)
  if (n >= patterns.length) ids.reverse()
  ids.splice((n * 7 + 1 + Math.floor(n / 3) + Math.floor(n / 5)) % 3, 0, id)
  return ids
}

export const transfer: [clue: string, question: string, yes: boolean, reason: string][] = [
  [
    'Try pairing the cheapest and most expensive items first.',
    'Can two equal prices form the answer?',
    true,
    'They can occupy different positions. Stop when the positions meet, even if twice that single price would work.',
  ],
  [
    'For a new reading x, which earlier reading would cancel it?',
    'Is one zero by itself a valid pair?',
    false,
    'Look for −x before storing x. A second zero can then match the first.',
  ],
  [
    'Every average has the same denominator.',
    'Can you divide just once, after finding the maximum total?',
    true,
    'For positive k, dividing every total by k preserves their order. Wait for a complete window before recording a maximum.',
  ],
  [
    'A failure adds one to the count. A success adds zero.',
    'If k is zero, can a valid stretch contain any 1?',
    false,
    'Each 1 would exceed the budget. Move past it and keep the longest run of zeros.',
  ],
  [
    'Store how many people sit before each position.',
    'Does a query for seats 2 through 5 use P[6] − P[2] with zero-based indices?',
    true,
    'P[6] includes seat 5. Subtracting P[2] removes precisely seats 0 and 1.',
  ],
  [
    'Each step follows exactly one link. What happens if one walker moves twice as fast?',
    'Should two walkers starting together report a cycle before moving?',
    false,
    'Every straight path also starts that way. Move first, then test whether they share an account.',
  ],
  [
    'Which open call must return next?',
    'Could calls A then B legally return A then B?',
    false,
    'B is still active when A tries to return. Return B first, then A.',
  ],
  [
    'Imagine a new tall building arriving after several short ones.',
    'Should a building of exactly the same height resolve a waiting position?',
    false,
    'Strictly taller excludes ties. Keep equal heights waiting until a genuinely taller building appears.',
  ],
  [
    'A later cheaper fare outlives an earlier expensive one.',
    'Should the candidate fares increase from front to back when tracking minima?',
    true,
    'Discard higher or equal fares from the back when a cheaper or equal one arrives. The lowest live fare stays in front.',
  ],
  [
    'Two visits to the same position enclose a walk of net zero.',
    'If the current position occurred three times earlier, do three new intervals end here?',
    true,
    'Every earlier visit gives a different starting boundary. Count position zero once before the first step.',
  ],
  [
    'As the speed rises, required time never increases.',
    'For a pile of 7 at speed 3, is two whole hours sufficient?',
    false,
    'Each pile needs its own upward rounding. This pile needs three hours. Sum those rounded times when testing feasibility.',
  ],
  [
    'Compare attending the final workshop with skipping it.',
    'If the final workshop is attended, can you add its points to the best total through yesterday?',
    false,
    'Yesterday may already be chosen. Add today to the best total through the day before yesterday.',
  ],
  [
    'Fix an order for the toppings and only choose later ones next.',
    'Does choosing toppings in increasing index order remove duplicate sets?',
    true,
    'Each set of distinct toppings has one increasing order, so you can generate it exactly once.',
  ],
  [
    'Each new move increases the time by the same amount.',
    'Is it safe to mark a cell visited when it first enters the queue?',
    true,
    'All paths needing fewer moves have already had their chance to reach the cell. Marking it now prevents duplicate work.',
  ],
  [
    'A direct link may be slower than several quick hops.',
    'Can you stop when the destination is first discovered?',
    false,
    'A later route could be cheaper. Stop when the destination is removed as the minimum live cost.',
  ],
  [
    'A job with no unfinished inputs can run immediately.',
    'Can two different valid build orders exist?',
    true,
    'Two independent ready jobs may be taken in either order. All their dependents must still wait.',
  ],
  [
    'Store one common representative for members of a group.',
    'Does shortening a member’s path to the same root change its group?',
    false,
    'Its representative remains identical. Only the number of links needed to find it changes.',
  ],
  [
    'Store a branching route for each successive digit.',
    'Can inserting 123 and 129 share storage for 12?',
    true,
    'Both numbers follow the same first two edges and branch at the third digit. Keep leading zeros as digits.',
  ],
  [
    'Record a visitor arriving and a later event removing that visitor.',
    'Does a guest arriving and departing on day 4 count on day 4?',
    true,
    'Increment at day 4 and decrement at day 5 because departure day is included.',
  ],
  [
    'Which retained bid is the first to be replaced?',
    'When k is one, does the reported threshold equal the largest bid so far?',
    true,
    'There is only one survivor. Keeping the best one makes its minimum and maximum identical.',
  ],
]
export const needsReview = (s: State, n: number) => missed(s, n) && !s.events['radar-reviewed-' + n]
