import { catalog } from './catalog'
import { algorithms, type Frame, type Prediction } from './traces'
import { advancedViz, type advancedTrace } from './advanced-traces'
import { credit, type State } from './progress'

// A fresh example, separate from the two worked examples visible in the Gym.
type Example = [string, string, string, string]
export const examples: Record<number, Example> = {
  0: ['[-9, -2, -5]', '-2', '0', 'Every item is negative. Start with an actual element.'],
  1: ['[8, 8, 3, 2]', '3', '8', 'Both eights occupy one distinct rank.'],
  2: ['[6]', '[6]', '[]', 'The only element is already in its final position.'],
  3: [
    '[0, 3, 1, 0, 2]',
    '[3,1,2,0,0]',
    '[2,3,1,0,0]',
    'Read the nonzeros from left to right. Three must stay first.',
  ],
  4: [
    '[1, 1, 2, 2, 2, 4]',
    '[1,2,4]',
    '[4]',
    'Keep one item from each run, including runs longer than one.',
  ],
  5: ['[0, 3, 1]', '2', '4', 'The candidates range from 0 to 3. Only 2 is absent.'],
  7: ['[-4, -1, -7]', '-1', '0', 'The best legal slice contains just −1. An empty slice is forbidden.'],
  8: ['[8, 6, 1, 5]', '4', '7', 'Buy at 1 and sell at 5. The price 8 occurs before 1.'],
  9: [
    '[1, 2, 3], k = 4',
    '[3,1,2]',
    '[2,3,1]',
    'Three moves make a full rotation. One right shift remains.',
  ],
  10: ['"A!b a"', 'true', 'false', 'The normalized sequence is aba.'],
  11: ['"abb", "aab"', 'false', 'true', 'Both contain a and b, but the counts differ.'],
  12: [
    '["car", "cart", "care"]',
    '"car"',
    '"ca"',
    'Every word starts with car and the shortest ends there.',
  ],
  13: [
    '"  code   daily  now "',
    '"now daily code"',
    '"won yliad edoc"',
    'Reverse the words as units and join them with one space.',
  ],
  14: ['"abba"', '2', '3', 'The last a cannot move the left boundary backwards over the repeated b.'],
  15: [
    '7 → 2 → 5',
    '[5,2,7]',
    '[7,2,5]',
    'The former tail becomes the head and points to its old predecessor.',
  ],
  16: [
    '1 → 2 → 3 → 4 → 5 → 6',
    '[4,5,6]',
    '[3,4,5,6]',
    'After three fast jumps the slow pointer is at node 4.',
  ],
  17: [
    '[3, 3, 3], pos = −1',
    'false',
    'true',
    'The tail is unlinked. Equal values can belong to different nodes.',
  ],
  18: ['[1, 4], [1, 2]', '[1,1,2,4]', '[1,2,4]', 'Both nodes with value 1 must survive the merge.'],
  19: ['[6, 7, 8], k = 3', '[7,8]', '[6,7]', 'Counting three nodes from the tail lands on the head.'],
  20: [
    '"([)]"',
    'false',
    'true',
    'The first closing parenthesis encounters an unmatched square bracket.',
  ],
  21: [
    '[3, 3, 5, 6]',
    '[5,5,6,-1]',
    '[3,5,6,-1]',
    'Equal neighbors do not qualify. Both threes wait for 5.',
  ],
  22: ['[2, 1, 1, −1]', '[2,1,1,1]', '[2,1,1,2]', 'One copy of the minimum remains after the pop.'],
  23: [
    '[4, 8, 9, −1], capacity = 2',
    '[4,4,4,8]',
    '[4,4,8,9]',
    'Ignore 9 while full. Removing 4 exposes 8.',
  ],
  26: [
    '[1, 4, 4, 4, 7], k = 4',
    '[1,3]',
    '[1,4]',
    'The first greater value is at 4, so the final match is at 3.',
  ],
  27: ['[7, 9, 1, 3, 5], k = 7', '0', '-1', 'Seven is the left endpoint of the rotated sequence.'],
  28: [
    '[4, 1, 4, 2]',
    '[1,2,4,4]',
    '[1,2,4]',
    'Merging preserves all four values including duplicates.',
  ],
  29: [
    '[3, 1, 3, 2]',
    '[1,2,3,3]',
    '[1,3,2,3]',
    'Partitioning is only one step. Both smaller ranges must be sorted.',
  ],
  30: ['407', '11', '7', '407 becomes 40 then 4. Add the discarded digits 7, 0 and 4.'],
  31: ['a = 3, b = 5', '243', '81', 'Square 3² to get 81 and multiply once more for the odd exponent.'],
  33: [
    'n = 3',
    '0',
    '2',
    'The center blocks both other rows. A corner leaves only one second-row choice and no third-row choice.',
  ],
  37: ['[9, 4, 9, 1], k = 2', '9', '4', 'The two highest positions are separate copies of 9.'],
  38: ['[1, 2, 3, 8]', '23', '28', 'Join 1 + 2, then 3 + 3, then 6 + 8. Total cost is 3 + 6 + 14.'],
  39: [
    '[2, −1, 2, 0]',
    '[-1,0,2,2]',
    '[2,2,0,-1]',
    'Moving each maximum to the back produces ascending order.',
  ],
  43: [
    'groups [3, 4], tables [2, 3, 4]',
    '2',
    '1',
    'Skip the small table and pair each group with an exact fit.',
  ],
  44: [
    '[1, 0, 4, 1]',
    'false',
    'true',
    'The only first jump lands at 0 jump capacity. The 4 is unreachable.',
  ],
  45: [
    '[0, 8, 1, 3, 3, 5, 5, 7]',
    '3',
    '1',
    'The three short meetings fit together because their endpoints may touch.',
  ],
  50: ['[4]', '[4]', '[]', 'One element needs no comparisons.'],
}
// Broken change, safe alternative, and a concrete check for the explanation.
type Rule = [string, string, string]
export const rules: Rule[] = [
  [
    'Start the maximum at zero',
    'Start with the first value',
    'On [−3], zero would win despite being absent.',
  ],
  [
    'Allow a duplicate maximum to fill second place',
    'Ignore repeats of the maximum',
    'For [5,5,2] the distinct runner-up is 2.',
  ],
  [
    'Move both pointers before the first swap',
    'Stop when the pointers meet or cross',
    'On [1,2] moving first skips the only pair.',
  ],
  [
    'Swap each zero with the last unchecked value',
    'Copy nonzeros forward in encounter order',
    'Swapping the ends of [0,1,2] puts 2 before 1.',
  ],
  ['Keep only values that appear once', 'Keep the first value in each run', '[2,2] still needs one 2.'],
  [
    'Exclude n from the possible answers',
    'Include zero in the possible answers',
    'For [0,1], n itself is missing.',
  ],
  [
    'Insert the current index before checking the map',
    'Check for a partner among earlier positions',
    'With [4] and target 8, inserting first reuses index 0.',
  ],
  [
    'Allow a zero-length best slice',
    'Restart a slice when the prior sum is negative',
    'A nonempty slice of [−5] must return −5.',
  ],
  [
    'Subtract the global minimum from the global maximum',
    'Track the cheapest earlier buy',
    '[9,1] offers no profitable trade.',
  ],
  [
    'Shift every element left by k',
    'Reduce k modulo the nonzero length',
    'One right shift of [1,2,3] puts 3 first.',
  ],
  [
    'Compare punctuation as ordinary letters',
    'Skip non-alphanumeric characters',
    'The exclamation mark in a! must be ignored.',
  ],
  [
    'Compare just the sets of letters',
    'Compare frequencies of each letter',
    'abb and aab use the same letters with different counts.',
  ],
  [
    'Stop after comparing just the first two words',
    'Bound the search by the shortest word',
    'In [cat, car, dog] the third word removes the entire prefix.',
  ],
  [
    'Reverse all letters and only trim the ends',
    'Split on whitespace, reverse words and join',
    'The word code must keep its spelling.',
  ],
  [
    'Always reset left to one past the previous occurrence',
    'Never let the left boundary decrease',
    'In abba the first a is already outside the window at the last step.',
  ],
  [
    'Overwrite next before saving the unvisited suffix',
    'Remember the next node before reversing its link',
    'Losing the next reference disconnects the remaining nodes.',
  ],
  [
    'Choose the first middle on even lengths',
    'Advance slow once for every two fast steps',
    'For [1,2] the required suffix starts at 2.',
  ],
  [
    'Compare node values for a collision',
    'Compare node identities after advancing',
    'Two distinct nodes can store the same number.',
  ],
  [
    'Discard one node whenever keys tie',
    'Attach the leftover chain when one side ends',
    'Merging [2] and [2] must retain both nodes.',
  ],
  [
    'Assume the head can never be removed',
    'Use a temporary predecessor before the head',
    'When k equals the length the head must change.',
  ],
  [
    'Count each bracket type without checking order',
    'Match a closing bracket against the stack top',
    '([)] balances counts but crosses pairs.',
  ],
  [
    'Treat an equal value as a larger one',
    'Resolve waiting positions only on a strict increase',
    '[2,2] has no greater neighbor.',
  ],
  [
    'Forget a repeated minimum on push and drop it on the first pop',
    'Store the running minimum at each depth',
    'After pushing 1 twice and popping once, 1 remains.',
  ],
  [
    'Increase size even when a push is ignored',
    'Wrap the next index modulo capacity',
    'A full queue must keep its front and size on overflow.',
  ],
  [
    'Keep an expired maximum until a larger item arrives',
    'Remove expired indices before reporting a maximum',
    'With [9,2,1] and width 2 the second window has maximum 2.',
  ],
  [
    'Set low to mid when the middle value is too small',
    'Exclude a midpoint already shown to be too small',
    'For a one-item interval, low = mid may repeat forever.',
  ],
  [
    'Return the first greater index as the last match',
    'Subtract one from the upper bound after verifying a match',
    'The upper bound points one past the matching run.',
  ],
  [
    'Exclude both outer endpoints from the membership test',
    'Check which half is ordered before discarding one',
    'The target can be the first or last element.',
  ],
  [
    'Stop recursion only for length one',
    'Return immediately for length zero or one',
    'An empty range would split into empty ranges forever.',
  ],
  [
    'Include a fixed pivot in both recursive ranges',
    'Recurse strictly outside a finalized pivot',
    'An extreme pivot can leave the original range unchanged.',
  ],
  [
    'Divide by ten without dropping the fraction',
    'Use the last digit plus the sum of the remaining digits',
    'For 42 the next input must be 4, not 4.2.',
  ],
  [
    'Omit the extra factor for odd powers',
    'Reuse the half power for both factors',
    'For exponent 3, squaring the first power gives only exponent 2.',
  ],
  [
    'Return immediately whenever the current sum hits the goal',
    'Count matches only after every position has a decision',
    'With [0,0] and goal 0 there are four subsets.',
  ],
  [
    'Keep the used columns marked after undoing a placement',
    'Undo both diagonal marks and the column mark',
    'Sibling branches need the exact state of their parent.',
  ],
  [
    'Add both child heights to one',
    'Add one to the taller child height',
    'A root with two leaf children has height 2, not 3.',
  ],
  [
    'Visit the node before its left subtree',
    'Visit the node between its two subtrees',
    'With root 5 and left child 2, inorder starts at 2.',
  ],
  [
    'Accept a matching sum at any node',
    'Require both child slots to be empty before accepting',
    'With root 5 and child 1, target 5 fails because the root is internal.',
  ],
  [
    'Discard the largest item whenever size exceeds k',
    'Keep a min heap of the best k scores',
    'For k = 1, evicting the largest keeps the worst score.',
  ],
  [
    'Pair adjacent ropes just once and never reconsider the new rope',
    'Put the combined rope back into the min heap',
    'For [1,2,3,8], the new rope 3 belongs in the next merge.',
  ],
  [
    'Sift down through the sorted suffix',
    'Shrink the heap after placing each maximum',
    'Reintroducing a placed maximum can move it back to the root.',
  ],
  [
    'Count only vertices with edges as possible seeds',
    'Start a search at every still-unseen vertex',
    'An isolated vertex forms its own component.',
  ],
  [
    'Add a reverse edge for every directed link',
    'Mark a vertex when it enters the BFS queue',
    'A link from 1 to 0 alone gives no route from 0 to 1.',
  ],
  [
    'Ignore edges from a vertex to itself',
    'Count every prerequisite before processing ready vertices',
    'A single self-loop prevents that vertex from becoming ready.',
  ],
  [
    'Discard a waiting group when a table is too small',
    'Discard the undersized table and keep the group',
    'Group 3 can use the second table in [2,3].',
  ],
  [
    'Extend the frontier using every tile, even unreachable ones',
    'Stop when the next tile lies past the frontier',
    'The 9 in [0,9,1] cannot be reached.',
  ],
  [
    'Always choose the earliest starting meeting',
    'Choose the earliest finish among compatible meetings',
    'One long meeting can displace several short ones.',
  ],
  [
    'Set the number of ways to stay at step zero to zero',
    'Count the empty route once',
    'Step 2 has both 1+1 and 2. The direct jump starts at zero.',
  ],
  [
    'Add a reward to the best total ending just one index earlier',
    'Compare skipping with taking plus the best prefix two steps back',
    '[5,6] cannot yield 11 because the rewards touch.',
  ],
  [
    'Always take the largest affordable coin',
    'Try each possible last coin with a reachable remainder',
    'For [1,3,4] and target 6, 3+3 beats 4+1+1.',
  ],
  [
    'Initialize the whole top row to zero',
    'Initialize the borders with prefix lengths',
    'Turning an empty string into cat needs three insertions.',
  ],
  [
    'Stop after one swap-free comparison',
    'Stop after a complete swap-free pass',
    '[1,3,2] starts ordered but still needs a swap.',
  ],
]
export const kindId = (problem: number | null) => problem ?? 50
export function predictLink(id: number) {
  const basic = algorithms.find((a) => kindId(a.problem) === id)
  const group = advancedViz.find((g) => g.modes.includes(id))
  return (
    (basic
      ? '/visualizer/' + basic.slug
      : group
        ? '/visualizer/' + group.slug + '?lesson=' + catalog[id].slug
        : '/coding-gym/' + catalog[id].slug) + '#predict'
  )
}
export type Prompt = Prediction & { step: number; reveal?: number }
export function examplePrompt(id: number): Prompt {
  const [input, answer, other, reason] = examples[id]
  return {
    step: 0,
    question: 'What does the algorithm return for ' + input + '?',
    choices: [answer, other],
    answer,
    reason,
  }
}
export function basicPrompt(id: number, frames: Frame[], turn: number): Prompt {
  const steps = frames.flatMap((f, step) => (f.quiz ? [{ ...f.quiz, step }] : []))
  const chosen = steps[turn % steps.length]
  if (chosen) return { ...chosen, reveal: chosen.step + 1 }
  const answer = JSON.stringify(frames.at(-1)!.result)
  return {
    ...examplePrompt(id),
    question: 'What will this single-item input return?',
    answer,
    choices: [answer, '[]'],
    reveal: frames.length - 1,
  }
}
type Trace = ReturnType<typeof advancedTrace>
export function advancedPrompt(id: number, trace: Trace, turn: number): Prompt {
  const { frames, result, cols } = trace
  const candidates: Prompt[] = []
  function numeric(step: number, question: string, n: number, reason: string) {
    candidates.push({
      step,
      question,
      answer: String(n),
      choices: [n, n + 1, n === 0 ? 2 : n - 1].map(String),
      reason,
    })
  }
  for (let i = 1; i < frames.length - 1; i++) {
    const f = frames[i]
    if (id >= 46 && f.active > 0 && f.line >= 2 && f.line < 4) {
      const value = f.cells[f.active]
      const place =
        id === 49
          ? 'D[' + Math.floor(f.active / cols.length) + ', ' + (f.active % cols.length) + ']'
          : 'index ' + f.active
      const question = 'Which value goes into ' + place + ' next?'
      if (value === '∞')
        candidates.push({
          step: i - 1,
          question,
          answer: value,
          choices: ['0', '1', '∞'],
          reason: f.note,
        })
      else numeric(i - 1, question, +value, f.note)
    } else if (id === 35 && f.line === 2) {
      numeric(
        i - 1,
        'Which value is appended to the inorder output next?',
        +trace.nodes[f.active].label,
        f.note,
      )
    } else if (id === 34 && f.line === 3) {
      numeric(
        i - 1,
        'What height does the next completed call return?',
        Number(f.title.split(' ').at(-1)),
        f.note,
      )
    } else if ((id === 41 || id === 42 || id === 40) && f.title.startsWith('Remove ')) {
      const choices = trace.nodes.map((n) => n.label)
      if (choices.length > 1)
        candidates.push({
          step: i - 1,
          question: 'Which vertex leaves the queue next?',
          choices,
          answer: String(f.active),
          reason: 'A queue removes its front first. ' + f.note,
        })
    } else if (id === 32 && f.line === 1) {
      candidates.push({
        step: i - 1,
        question: 'How many matches does the next leaf contribute?',
        choices: ['0', '1'],
        answer: f.done.includes(f.active) ? '1' : '0',
        reason: f.note,
      })
    }
  }
  if (candidates.length) {
    const chosen = candidates[turn % candidates.length]
    return { ...chosen, reveal: chosen.step + 1 }
  }
  const step = Math.max(0, frames.length - 2)
  const reason =
    id === 36 ? 'Check the full sum at each leaf. ' + frames[step].state : frames.at(-1)!.note
  if (typeof result === 'number') {
    numeric(0, 'What result will this input return?', result, reason)
    candidates[0].reveal = frames.length - 1
  }
  return (
    candidates[0] ?? {
      step: 0,
      reveal: frames.length - 1,
      question: 'What result will this input return?',
      choices: typeof result === 'boolean' ? ['true', 'false'] : ['[]', '[0]'],
      answer: JSON.stringify(result),
      reason,
    }
  )
}
export function recordPractice(s: State, id: number, passed: boolean, at = Date.now()) {
  const key = 'prediction-' + (passed ? 'pass-' : 'miss-') + id
  const next = { ...s, events: { ...s.events, [key]: { at, xp: 0 } } }
  return passed ? credit(next, 'prediction-xp-' + id, 5, at) : next
}
export function practiceStatus(s: State, id: number) {
  const get = (prefix: string) => s.events['prediction-' + prefix + '-' + id]?.at ?? 0
  return get('miss') > get('pass') ? 'retry' : get('pass') ? 'passed' : 'new'
}
