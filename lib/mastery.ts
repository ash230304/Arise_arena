import { catalog, topics, type Problem } from './catalog'
import { credit, day, type State } from './progress'

type Question = [prompt: string, choices: string[], correct: number, reason: string, exercise: number]
type Region = {
  name: string
  badge: string
  requires: number[]
  x: number
  y: number
  goal: string
  quiz: Question[]
}
export const regions: Region[] = [
  {
    name: 'Array Camp',
    badge: 'Array Guardian',
    requires: [],
    x: 18,
    y: 69,
    goal: 'Scan values, move pointers and find patterns in a single pass.',
    quiz: [
      [
        'A maximum scan starts at 0. Which input exposes the bug?',
        ['[0, 2]', '[−8, −3]', '[3, 1]'],
        1,
        'Zero would win even though it is absent. Seed the maximum from the input.',
        0,
      ],
      [
        'For [4, 4, 1] and a target of 8, when should you check the complement map?',
        ['Before inserting this index', 'After inserting this index', 'Only after the loop'],
        0,
        'Looking first prevents an index from matching itself. The second 4 finds the first one.',
        6,
      ],
      [
        'How many swaps does a two-pointer reversal of seven items need?',
        ['Seven', 'Four', 'Three'],
        2,
        'Three mirrored pairs swap. The middle item stays in place.',
        2,
      ],
    ],
  },
  {
    name: 'String Falls',
    badge: 'String Weaver',
    requires: [0],
    x: 28,
    y: 33,
    goal: 'Compare characters, count frequencies and track shifting boundaries.',
    quiz: [
      [
        'Why can a set alone fail when checking whether two words are anagrams?',
        ['Sets sort letters', 'Sets lose repeated counts', 'Sets cannot store letters'],
        1,
        'Both aab and abb have the same set of letters but different counts.',
        11,
      ],
      [
        'What is the longest unique contiguous span in “abba”?',
        ['2 characters', '3 characters', '4 characters'],
        0,
        'Both ab and ba work. Every longer span repeats b.',
        14,
      ],
      [
        'What is the common prefix of “flight”, “flower” and “frame”?',
        ['fl', 'fr', 'f'],
        2,
        'All three start with f. The second characters already differ.',
        12,
      ],
    ],
  },
  {
    name: 'Pointer Bridge',
    badge: 'Pointer Keeper',
    requires: [0],
    x: 50,
    y: 51,
    goal: 'Follow node references, reverse links and reason about pointer speed.',
    quiz: [
      [
        'What must you save before reversing the link of a node?',
        ['Its original successor', 'The list length', 'Its numeric value'],
        0,
        'Overwriting next first would lose access to the remaining chain.',
        15,
      ],
      [
        'Slow and fast start at the head of 1 → 2 → 3 → 4. Where is slow after two moves?',
        ['Node 2', 'Node 4', 'Node 3'],
        2,
        'Slow takes one link per move, reaching the second middle.',
        16,
      ],
      [
        'What establishes a cycle when two pointers meet after moving?',
        ['Equal values', 'The same node identity', 'Equal list lengths'],
        1,
        'Separate nodes can store the same value. A repeated node reference matters.',
        17,
      ],
    ],
  },
  {
    name: 'Queue Forge',
    badge: 'Forge Keeper',
    requires: [2],
    x: 77,
    y: 71,
    goal: 'Choose the right end for each operation and maintain useful candidates.',
    quiz: [
      [
        'A queue receives 8, 2, 6 in order. Which item leaves first?',
        ['6', '8', '2'],
        1,
        'A queue serves the earliest arrival first.',
        23,
      ],
      [
        'What is the first strictly greater value to the right of the first 5 in [5, 5, 2, 8]?',
        ['5', '2', '8'],
        2,
        'Equal values do not count. The first larger value is 8.',
        21,
      ],
      [
        'Which structure checks whether brackets close in reverse opening order?',
        ['Stack', 'FIFO queue', 'Set'],
        0,
        'A stack exposes the most recent unmatched opener.',
        20,
      ],
    ],
  },
  {
    name: 'Summit Citadel',
    badge: 'Summit Sentinel',
    requires: [1, 3],
    x: 83,
    y: 22,
    goal: 'Narrow a search interval, partition values and merge sorted runs.',
    quiz: [
      [
        'Binary search checks index 3 and finds a value below the target in ascending data. Where does the next inclusive left bound go?',
        ['Index 2', 'Index 3', 'Index 4'],
        2,
        'The midpoint and everything earlier are too small. Exclude index 3.',
        25,
      ],
      [
        'Which values compete for the next output slot when merging two ascending runs?',
        ['The two remaining front values', 'The last two values', 'The two middle values'],
        0,
        'Each remaining run is sorted, so only its first value can be smallest.',
        28,
      ],
      [
        'A partition puts the pivot in its final position. What should the recursive ranges do?',
        ['Include the pivot twice', 'Exclude the pivot on both sides', 'Sort only the longer side'],
        1,
        'Excluding the fixed pivot makes both ranges smaller, even at an endpoint.',
        29,
      ],
    ],
  },
  {
    name: 'Echo Pass',
    badge: 'Branch Explorer',
    requires: [4],
    x: 15,
    y: 65,
    goal: 'Find a stopping rule, shrink each call and undo choices before exploring another branch.',
    quiz: [
      [
        'What smaller input should follow 407 when summing decimal digits?',
        ['7', '40', '406'],
        1,
        'Keep 7 and pass the integer quotient 40.',
        30,
      ],
      [
        'For exponent 9, which expression reuses a single half power h = a⁴?',
        ['h × h × a', 'h × a', 'h × h'],
        0,
        '9 = 2 × 4 + 1. The odd factor must be included.',
        31,
      ],
      [
        'After a queen placement returns, what must the next sibling branch see?',
        ['The completed board', 'Only the last column cleared', 'The exact earlier conflict flags'],
        2,
        'Undo the column and both diagonals to restore the parent state.',
        33,
      ],
    ],
  },
  {
    name: 'Canopy Ridge',
    badge: 'Tree Walker',
    requires: [5],
    x: 28,
    y: 26,
    goal: 'Turn each subtree into a smaller question. Learn which answers to combine and when to visit the parent.',
    quiz: [
      [
        'Child heights are 2 and 4. What is the parent height in nodes?',
        ['4', '5', '7'],
        1,
        'Count the parent plus its deeper child path.',
        34,
      ],
      [
        'In an inorder traversal, when is the root emitted?',
        ['Before both children', 'After both children', 'After the left subtree and before the right'],
        2,
        'Every node follows the same left, node, right rule.',
        35,
      ],
      [
        'A target is reached at a node with one child. Is that enough for a root-to-leaf match?',
        ['No, the node must be a leaf', 'Yes, always', 'Only for a right child'],
        0,
        'A leaf has no children. Continue the path and test its final sum.',
        36,
      ],
    ],
  },
  {
    name: 'Crown Forge',
    badge: 'Heap Keeper',
    requires: [6],
    x: 47,
    y: 52,
    goal: 'Keep the most useful candidate at the root and restore order after each change.',
    quiz: [
      [
        'Which heap of size k exposes the kth largest score?',
        ['Min heap of the k largest', 'Max heap of the k largest', 'Min heap of the k smallest'],
        0,
        'The smallest of the k survivors is the threshold.',
        37,
      ],
      [
        'Ropes have lengths 2, 3 and 4. What is the minimum total join cost?',
        ['9', '16', '14'],
        2,
        'Join 2 and 3 for 5, then 5 and 4 for 9. Pay both costs.',
        38,
      ],
      [
        'After moving a maximum to the end, what does the next repair exclude?',
        ['Both children', 'The sorted suffix', 'The new root'],
        1,
        'The largest values are already in their final places.',
        39,
      ],
    ],
  },
  {
    name: 'Crossroads',
    badge: 'Route Finder',
    requires: [6],
    x: 55,
    y: 16,
    goal: 'Trace connections, find the fewest hops and detect dependencies that block one another.',
    quiz: [
      [
        'An undirected graph has one connected pair and three isolated vertices. How many components?',
        ['1', '3', '4'],
        2,
        'Each isolated vertex forms a group of its own.',
        40,
      ],
      [
        'Why does the first BFS discovery give the fewest hops?',
        ['Edges are sorted', 'The queue expands distance layers in order', 'The graph must be a tree'],
        1,
        'All shorter routes get their chance before a deeper route.',
        41,
      ],
      [
        'No task is ready and tasks remain. What follows from correct prerequisite counts?',
        ['A cycle exists', 'Every task finished', 'The graph is undirected'],
        0,
        'Every remaining task depends on an unfinished predecessor. Following those links must repeat a task.',
        42,
      ],
    ],
  },
  {
    name: 'Choice Point',
    badge: 'Exchange Expert',
    requires: [7],
    x: 73,
    y: 73,
    goal: 'Make a local choice and explain why it cannot block a better result.',
    quiz: [
      [
        'A table is too small for the smallest waiting group. What can we discard?',
        ['The group', 'The table', 'Both'],
        1,
        'No larger group can use that table either.',
        43,
      ],
      [
        'If the farthest reachable index is 3, can a jump at index 4 extend it?',
        ['No', 'Yes, for any positive jump', 'Yes, if it reaches the end'],
        0,
        'A jump can only start on a reachable tile.',
        44,
      ],
      [
        'Which choice preserves the most room for later meetings?',
        ['Earliest start', 'Shortest duration', 'Earliest finish'],
        2,
        'Replacing the first meeting by one ending no later preserves all later choices.',
        45,
      ],
    ],
  },
  {
    name: 'Summit Archive',
    badge: 'State Architect',
    requires: [8, 9],
    x: 85,
    y: 32,
    goal: 'Define each stored answer, derive transitions and decide which earlier values must stay in memory.',
    quiz: [
      [
        'What is the best nonadjacent reward from [4, 5, 4]?',
        ['5', '8', '13'],
        1,
        'Both outer positions can be chosen together.',
        47,
      ],
      [
        'For coins 1, 3 and 4, how many coins are needed to make 6?',
        ['1', '3', '2'],
        2,
        'Two threes beat the greedy choice 4 + 1 + 1.',
        48,
      ],
      [
        'What does the first row of edit distance store for an empty source?',
        ['0, 1, 2, …', 'All zeros', 'All ones'],
        0,
        'An empty source needs one insertion per target character.',
        49,
      ],
    ],
  },
]
export const passKey = (id: number) => 'checkpoint-' + id
export const checkpointXP = 30
export function checkpoint(s: State, id: number, answers: number[], now = Date.now()) {
  const region = regions[id]
  if (
    !region ||
    !mastery(s, catalog, now)[id].open ||
    answers.length !== region.quiz.length ||
    !region.quiz.every((q, i) => q[2] === answers[i])
  )
    return s
  return credit(s, passKey(id), checkpointXP, now)
}
export function mastery(s: State, items: Problem[] = catalog, now = Date.now()) {
  const rows = regions.map((region, id) => {
    const tasks = items.filter((p) => p.topic === topics[id])
    const solved = tasks.filter((p) => s.reviews[p.i])
    const solo = solved.filter((p) => s.reviews[p.i].solo)
    const passed = !!s.events[passKey(id)]
    const recall = solo.some((p) => {
      const r = s.reviews[p.i]
      return (
        r.retained ||
        !!s.events['recall-' + p.i] ||
        s.history.some((e) => e.i === p.i && e.ok && e.stage === 6 && e.at >= r.first + 7 * day)
      )
    })
    const cleared = passed || (solved.length >= 2 && solo.length >= 1)
    const earned = passed && solo.length > 0
    const mastered = earned && solo.length === tasks.length && recall
    const due = solved
      .filter((p) => s.reviews[p.i].due <= now)
      .sort((a, b) => s.reviews[a.i].due - s.reviews[b.i].due)
    const next =
      due[0] ?? tasks.find((p) => !s.reviews[p.i]) ?? tasks.find((p) => !s.reviews[p.i].solo) ?? tasks[0]
    const started = tasks.some(
      (p) =>
        Object.keys(s.drafts).some((key) => key.startsWith(p.slug)) ||
        s.events['0-' + p.i] ||
        s.history.some((e) => e.i === p.i),
    )
    return {
      ...region,
      id,
      title: topics[id],
      tasks,
      solved,
      solo,
      passed,
      recall,
      cleared,
      earned,
      mastered,
      due,
      next,
      started,
    }
  })
  return rows.map((row) => {
    const missing = row.requires.filter((i) => !rows[i].cleared)
    const open =
      !missing.length || row.cleared || row.title === s.prefs.weakness || row.solved.length > 0
    const level = !open
      ? 'Locked'
      : row.mastered
        ? 'Mastered'
        : row.earned
          ? 'Proficient'
          : row.passed
            ? 'Assessed'
            : row.solo.length
              ? 'Independent'
              : row.solved.length || row.started
                ? 'Learning'
                : 'Available'
    return { ...row, missing, open, level }
  })
}
export type World = ReturnType<typeof mastery>[number]
export function recommended(worlds: World[], s: State) {
  const due = worlds
    .flatMap((w) => w.due.map((p) => ({ world: w, at: s.reviews[p.i].due })))
    .sort((a, b) => a.at - b.at)[0]
  return (
    due?.world ??
    worlds.find((w) => w.title === s.prefs.weakness && !w.cleared) ??
    worlds.find((w) => w.open && !w.cleared) ??
    worlds.find((w) => w.open && w.solved.length < w.tasks.length) ??
    worlds.find((w) => !w.mastered) ??
    worlds[0]
  )
}
export function taskHref(p: Problem, s: State, now = Date.now()) {
  const r = s.reviews[p.i]
  return (
    (r && r.due <= now
      ? '/revision/'
      : r || s.prefs.style === 'Independent'
        ? '/problems/'
        : '/coding-gym/') + p.slug
  )
}
