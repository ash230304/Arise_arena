import { extra } from './advanced'
// Baseline, change of constraints, and a transfer question for each catalog entry.
export const lesson = [
  [
    'Sort a copy and read the last value. A single pass avoids sorting and copying.',
    'Can you return the first index of the maximum?',
    'How would you process values arriving one at a time?',
  ],
  [
    'Sort distinct values and inspect the last two. Tracking two candidates needs no new collection.',
    'What changes if duplicate maxima count?',
    'Can you find the third distinct maximum?',
  ],
  [
    'Copy values from the end into a second array. Mirrored swaps remove the extra allocation.',
    'How would you reverse only indices l through r?',
    'How can three reversals rotate an array?',
  ],
  [
    'Collect the nonzero values in a separate list and pad with zeros. Reuse the input prefix for that list.',
    'What if zeros must move to the front?',
    'Can you preserve order while moving all negative values to the end?',
  ],
  [
    'Build an insertion-ordered set. Sorted input lets you detect duplicates by looking just one kept item back.',
    'How would you keep at most two copies?',
    'What extra memory would unsorted input need?',
  ],
  [
    'Mark every observed number in a boolean table and find the unmarked slot. Cancellation saves the table.',
    'What breaks if a value appears twice?',
    'Could you use a sum without overflowing?',
  ],
  [
    'Check all pairs of distinct indices. A map replaces each search through earlier values with one lookup.',
    'How would sorted input change your approach?',
    'How would you count all matching index pairs?',
  ],
  [
    'Start at each position and extend a running sum. Carrying one best ending sum removes the outer loop.',
    'Can you return both endpoints?',
    'How would a circular array change the answer?',
  ],
  [
    'Compare every purchase with every later sale. Carrying the lowest earlier price eliminates the inner scan.',
    'Can you return the two trading days?',
    'What if you may make two trades?',
  ],
  [
    'Shift one position k times. Calculate each final destination directly instead.',
    'How do you handle negative shifts?',
    'Can you rotate without allocating a second array?',
  ],
  [
    'Create a cleaned copy and reverse it for comparison. Compare mirrored characters to avoid the reversed copy.',
    'Can both pointers skip punctuation without a cleaned copy?',
    'What if one deletion is allowed?',
  ],
  [
    'Sort both words and compare. Counting uses the small fixed alphabet to avoid sorting.',
    'How would you support Unicode code points?',
    'Can you group a whole dictionary by letter counts?',
  ],
  [
    'Try every initial substring independently. Once a prefix fails, all longer prefixes fail too.',
    'Can you compare words column by column?',
    'How could you answer repeated prefix queries?',
  ],
  [
    'Repeatedly prepend each new word to an immutable string. Joining once avoids copying prior output repeatedly.',
    'What if original spaces must remain in place?',
    'Can you work in a mutable character buffer?',
  ],
  [
    'Extend a fresh set from every start. Moving the left boundary reuses the work of the previous window.',
    'What if each character may occur twice?',
    'Can you return the actual substring?',
  ],
  [
    'Store node references on a stack and pop them into a new order. Redirect links during traversal to avoid the stack.',
    'How would you reverse only the first k nodes?',
    'What would a recursive version return at its base case?',
  ],
  [
    'Count nodes, then traverse halfway again. Different speeds combine those traversals.',
    'How do you select the first middle instead?',
    'Can you split the list into two disjoint halves?',
  ],
  [
    'Store visited node identities in a set. Relative speed avoids keeping every identity.',
    'How can you find the cycle length?',
    'Where does the cycle begin?',
  ],
  [
    'Collect all values and sort them. The two input chains already provide sorted runs.',
    'How do you preserve the relative order of ties?',
    'What would you use to merge k sorted lists?',
  ],
  [
    'Count nodes, convert from a tail offset to a head index, then walk again. A fixed gap avoids counting first.',
    'What if k exceeds the list length?',
    'How would you return the removed node too?',
  ],
  [
    'Repeatedly remove adjacent matched pairs until the string stops changing. A stack avoids rescanning the string.',
    'Can you locate the first invalid closer?',
    'How do you compute the maximum nesting depth?',
  ],
  [
    'Scan rightward from each index. Keep only candidates that can still be an answer for a future position.',
    'What if equal values also qualify?',
    'How would you handle a circular array?',
  ],
  [
    'Scan all current values for every minimum. Saving the minimum at each depth makes retrieval constant time.',
    'How would you return the maximum as well?',
    'Can you support a top operation too?',
  ],
  [
    'Shift all remaining items after each removal. A wrapped head index avoids movement.',
    'How would you add a rear query?',
    'How could you double capacity while preserving order?',
  ],
  [
    'Scan each complete window. An ordered deque removes expired or inferior candidates permanently.',
    'How do you compute window minima?',
    'Can you return the earliest index of each maximum?',
  ],
  [
    'Scan from the start. Sorted order gives enough information to discard half the range per comparison.',
    'How would you find the insertion point?',
    'What changes in descending order?',
  ],
  [
    'Find a match and scan outward. Long equal runs make that linear, so locate both boundaries separately.',
    'Can you count occurrences without scanning the run?',
    'How do you avoid adding one to the maximum integer?',
  ],
  [
    'Check every index in sequence. Instead use the half that is guaranteed to be ordered to narrow the range.',
    'How do duplicates affect the complexity?',
    'Can you find the rotation pivot alone?',
  ],
  [
    'Insert each item into a sorted prefix. Merging balanced runs avoids repeated shifts.',
    'How would you count inversions during the merge?',
    'How could you reuse one temporary array?',
  ],
  [
    'Collect smaller and larger items into separate arrays at each level. A boundary lets both partitions share storage.',
    'What input makes the last pivot a poor choice?',
    'How would you partition many equal values into three groups?',
  ],
  ...extra.map((x) => x.lesson),
]
