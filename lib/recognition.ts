import { extra } from './advanced'
import { catalog, type Problem } from './catalog'

// Each comparison targets a different assumption in the actual exercise.
const contrasts: [number, string, number, string][] = [
  [
    25,
    'Without sorted values, the midpoint tells you nothing about which half contains the maximum.',
    1,
    'Tracking a runner-up is extra work when you need only the greatest value.',
  ],
  [
    0,
    'One running maximum loses the runner-up whenever a new maximum arrives.',
    28,
    'Sorting works but costs more than one pass. Only two distinct ranks matter.',
  ],
  [
    13,
    'Walking backward can produce a new copy. How could you change the original without another array?',
    9,
    'A rotation preserves circular order. Reversal changes the direction of every neighboring pair.',
  ],
  [
    2,
    'Swapping with the last nonzero value can change the order of the survivors.',
    28,
    'Sorting changes the relative order of nonzero entries and costs more than a scan.',
  ],
  [
    11,
    'A count table can identify duplicates but stores many keys. Equal values are already adjacent.',
    25,
    'One lookup answers a membership question. You need to keep each different value in order.',
  ],
  [
    25,
    'The values are not guaranteed to be sorted. There is no ordered half to discard.',
    11,
    'Marking every present value works but needs storage proportional to the range. Can equal values cancel instead?',
  ],
  [
    2,
    'Moving opposite ends works on sorted input. This input can be unsorted and the original indices matter.',
    14,
    'A pair can skip everything between its positions. A continuous span would include extra values.',
  ],
  [
    14,
    'Negative entries can make a discarded start useful again. No fixed budget tells you when to shrink.',
    0,
    'The largest single item can lose to a sum, as [2, 3] demonstrates.',
  ],
  [
    1,
    'The absolute minimum could come after the maximum. A sale must follow its purchase.',
    2,
    'Opposite ends cannot tell which interior buying day is best. Track the cheapest eligible earlier day.',
  ],
  [
    13,
    'Reversing the traversal flips order. A rotation preserves order across a wrap.',
    3,
    'Compaction removes gaps. Here every value needs a destination, even when it crosses the end.',
  ],
  [
    11,
    'Equal counts cannot distinguish abba from aabb. The positions must mirror each other.',
    12,
    'Comparing only the beginning misses mismatches near the other end.',
  ],
  [
    2,
    'Mirrored positions can differ in anagrams. Order is allowed to change.',
    28,
    'Sorting both strings works but is more expensive than counting over a fixed alphabet.',
  ],
  [
    14,
    'A shared middle substring is insufficient. Every match must begin at the first character.',
    11,
    'Counts discard order, so two different prefixes can look identical.',
  ],
  [
    2,
    'Reversing every character also reverses letters within a word. Treat whole words as units.',
    11,
    'Counts forget where the original words appeared.',
  ],
  [
    11,
    'Whole-string counts lose the boundaries. Counts can help when maintained inside a moving span.',
    12,
    'The best span can begin in the middle, so requiring a prefix excludes valid answers.',
  ],
  [
    13,
    'A singly linked node has no previous link. Save its successor before changing the path.',
    20,
    'A stack can hold the nodes but requires a separate slot for every node.',
  ],
  [
    19,
    'A fixed gap finds a known distance from the tail. The middle distance depends on the unknown length.',
    0,
    'Counting first and walking halfway works in two passes. Can two speeds use just one traversal?',
  ],
  [
    19,
    'Two walkers with the same speed keep a constant separation in a cycle. They may never meet.',
    11,
    'Equal stored values do not imply identical nodes. Detect a repeat of the node itself.',
  ],
  [
    28,
    'The input chains are already sorted. Recursively sorting them repeats finished work.',
    15,
    'Reversing links alone changes direction but never compares the two front values.',
  ],
  [
    16,
    'Different speeds find a fraction of the length. Here the required distance from the tail is fixed.',
    20,
    'Storing all nodes works, but a pair of references can preserve the required gap.',
  ],
  [
    11,
    'Counts accept ([)] even though the brackets close in the wrong order.',
    23,
    'The oldest opening is not necessarily the next one to close. Nested pairs close inside out.',
  ],
  [
    24,
    'There is no fixed window to expire. You need the nearest larger item, not the maximum over a group.',
    0,
    'Scanning forward separately for each answer can be quadratic on decreasing input.',
  ],
  [
    0,
    'Rescanning all remaining entries after each pop can be quadratic.',
    21,
    'Removing dominated entries can lose a previous minimum you need again after a pop.',
  ],
  [
    20,
    'A stack removes the newest item. The queue must serve the oldest first.',
    3,
    'Shifting the suffix after every removal can cost the full capacity each time.',
  ],
  [
    14,
    'A moving boundary tells you who leaves, but a single maximum cannot recover the next best value.',
    21,
    'A stack exposes only the newest end. You also need to remove old positions from the front.',
  ],
  [
    0,
    'Checking every element works, but ignores the chance to discard half of a sorted range.',
    26,
    'Finding two boundaries also works, but strict ordering guarantees just one possible match.',
  ],
  [
    25,
    'Stopping on the first match found can land in the middle of a run of duplicates.',
    0,
    'Walking outward from one match can take linear time when every element is equal.',
  ],
  [
    25,
    'The full range may wrap around a pivot. Test which half is sorted before eliminating one.',
    0,
    'A scan works but loses the logarithmic advantage of the ordered half.',
  ],
  [
    29,
    'A pivot separates values by size. This exercise specifically asks for merging sorted halves.',
    18,
    'Merging is the final step. You also need a way to turn unsorted halves into sorted runs first.',
  ],
  [
    28,
    'Merging sorted halves usually needs a buffer. This exercise asks you to group values around a pivot in place.',
    25,
    'The input is unsorted. The pivot must be placed before it can divide the remaining work.',
  ],
  ...extra.map((x) => x.contrast),
]
export function recognition(p: Problem) {
  const [a, first, b, second] = contrasts[p.i]
  return [
    { name: p.pattern, reason: p.why },
    { name: catalog[a].pattern, reason: first },
    { name: catalog[b].pattern, reason: second },
  ].sort((x, y) => x.name.localeCompare(y.name))
}
