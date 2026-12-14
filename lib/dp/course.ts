// The argument tuple is also the contract used by the local worker harness.
export const modules = [
  'Recursion foundations',
  'DP fundamentals',
  'One-dimensional DP',
  'Grids',
  'Multiple agents',
  '0/1 knapsack',
  'Unlimited choices',
  'Common subsequences',
  'Increasing subsequences',
  'String transformations',
  'Palindromes',
  'Stock states',
  'Intervals',
  'Scheduling',
  'Trees',
  'Directed acyclic graphs',
  'Bitmasks',
  'Digits',
  'Games',
  'Probability',
  'Optimizations',
]
export const prerequisites = [
  [],
  [0],
  [1],
  [1],
  [3],
  [2],
  [5],
  [3],
  [2],
  [7],
  [7],
  [2],
  [3],
  [8],
  [0, 2],
  [3, 14],
  [5],
  [2],
  [12],
  [3],
  [8, 15],
]
export type Args = (number | number[] | string)[]
function lesson(
  module: number,
  id: string,
  title: string,
  params: string,
  examples: Args[],
  task: string,
  idea: string,
  state: string,
  formula: string,
  base: string,
  order: string,
  cost: string,
  trap: string,
  transfer: string,
  body: string,
) {
  const sig = 'int solve(' + params + ')'
  const names = params.split(', ').map((x) => x.split(' ')[1])
  const difficulty = module < 2 ? 'Starter' : module === 4 || module >= 12 ? 'Advanced' : 'Core'
  return {
    module,
    id,
    title,
    sig,
    names,
    examples,
    task,
    idea,
    state,
    formula,
    base,
    order,
    cost,
    trap,
    transfer,
    java: 'static ' + sig + ' {\n    ' + body.replaceAll('\n', '\n    ') + '\n}',
    difficulty,
  }
}
export type Topic = ReturnType<typeof lesson>
export const course = [
  lesson(
    0,
    'factorial',
    'Factorial',
    'int n',
    [[5], [0], [1], [8]],
    'Count the orders of n distinct books on a shelf. Return n factorial.',
    'Choose any of n books first. Each choice leaves the same number of arrangements for n − 1 books. This chain never revisits a size, so caching buys nothing.',
    'F(i) counts orders of i books',
    'i × F(i−1)',
    'F(0) = 1, one empty order',
    'Return from the empty shelf upward',
    'O(n) time · O(n) stack',
    'Zero books still have one arrangement.',
    'What if the first two books must stay together?',
    `if (n == 0) return 1;
return n * solve(n-1);`,
  ),
  lesson(
    1,
    'fib',
    'Fibonacci',
    'int n',
    [[6], [0], [1], [10]],
    'Return term n of the sequence 0, 1, 1, 2, 3, … .',
    'Imagine two branches asking for the same invoice. F(4) needs F(3) and F(2), but F(3) already asked for F(2). Store the answer under its index.',
    'F(i) is the term at index i',
    'F(i−1) + F(i−2)',
    'F(0) = 0, F(1) = 1',
    'Increase i, keeping two previous terms',
    'O(n) time · O(1) rolling space',
    'Count both pending calls and stored answers when analyzing memoization.',
    'If you add the last three terms, how much history survives?',
    `int a=0,b=1;
for(int i=0;i<n;i++){int c=a+b; a=b; b=c;}
return a;`,
  ),
  lesson(
    1,
    'stairs',
    'Climbing Stairs',
    'int n',
    [[5], [0], [2], [10]],
    'Count ordered routes to step n with jumps of one or two.',
    'Sort routes by their last jump. A one-step finish and a two-step finish cannot describe the same route. Removing that jump leaves a smaller staircase.',
    'D(i) counts routes ending at step i',
    'D(i−1) + D(i−2)',
    'D(0) = D(1) = 1',
    'Fill from ground to top',
    'O(n) time · O(1) rolling space',
    'The empty route is a valid prefix.',
    'How would a broken step change its count?',
    `int a=1,b=1;
for(int i=2;i<=n;i++){int c=a+b; a=b; b=c;}
return b;`,
  ),
  lesson(
    2,
    'frog',
    'Frog Jump',
    'int[] h',
    [[[10, 30, 40, 20]], [[1]], [[4, 4]], [[8, 3, 8]]],
    'Reach the last stone from the first. Jump one or two positions and pay the absolute height difference. Minimize total energy.',
    'A cheap landing now may lead to a costly jump later. Compare every possible last jump with the cheapest route to its departure stone.',
    'D(i) is minimum energy to reach stone i',
    'min over j = i−1,i−2 of D(j) + |h[i]−h[j]|',
    'D(0) = 0',
    'Visit stones from left to right',
    'O(n) time · O(n) table',
    'Only consider departure stones that exist.',
    'If jumps can span k stones, how many choices per state?',
    `int[] d=new int[h.length];
for(int i=1;i<h.length;i++){
    d[i]=d[i-1]+Math.abs(h[i]-h[i-1]);
    if(i>1)d[i]=Math.min(d[i],d[i-2]+Math.abs(h[i]-h[i-2]));
}
return d[h.length-1];`,
  ),
  lesson(
    2,
    'houses',
    'House Robber',
    'int[] a',
    [[[2, 7, 9, 3, 1]], [[]], [[5]], [[4, 5, 4]], [[0, 0]]],
    'Choose nonadjacent houses to maximize total reward. You may choose none.',
    'Like scheduling work with a mandatory rest day, taking the last house rules out its neighbor. Skipping it keeps the entire previous prefix.',
    'D(i) is best reward from the first i houses',
    'max(D(i−1), a[i−1] + D(i−2))',
    'D(0) = 0, missing prefixes contribute 0',
    'Grow the prefix one house at a time',
    'O(n) time · O(1) rolling space',
    'The largest house can block two better choices.',
    'For a circular street, compare excluding the first with excluding the last. Why?',
    `int prev=0,best=0;
for(int x:a){int next=Math.max(best,prev+x); prev=best; best=next;}
return best;`,
  ),
  ...([false, true] as const).map((min) =>
    lesson(
      3,
      min ? 'path-cost' : 'paths',
      min ? 'Minimum Path Sum' : 'Unique Paths',
      'int[] grid, int cols',
      [
        [[1, 3, 1, 1, 5, 1, 4, 2, 1], 3],
        [[1, -1, 1, 1], 2],
        [[-1], 1],
        [[0], 1],
        [[1, -1, -1, 1], 2],
      ],
      'Read grid row by row, with cols entries per row. Move right or down from top left to bottom right. −1 blocks a cell. ' +
        (min
          ? 'Minimize the sum including both ends. Return −1 if unreachable.'
          : 'Count routes. All open cells have equal status.'),
      'Like intersections on a one-way map, every arrival comes through the top or left. ' +
        (min
          ? 'Append this toll to the cheaper route.'
          : 'A route has exactly one last edge, so add both counts.'),
      min ? 'D(r,c) is the cheapest arrival cost' : 'D(r,c) counts arrivals at this square',
      min ? 'grid[r,c] + min(top, left)' : 'top + left',
      min
        ? 'Start at its cost. Treat blocked or missing cells as ∞.'
        : 'Start with 1 route. Blocked or missing cells have 0.',
      'Rows top to bottom, columns left to right',
      'O(rows × cols) time · O(cols) rolling space',
      'Check obstacles before seeding the start.',
      'Which previous value would a diagonal move overwrite?',
      `int[] d=new int[cols];
${min ? 'Arrays.fill(d,1000000);' : ''}
d[0]=${min ? 0 : 1};
for(int i=0;i<grid.length;i++){
    int c=i%cols;
    if(grid[i]==-1)d[c]=${min ? 1000000 : 0};
    else ${min ? 'd[c]=grid[i]+Math.min(d[c],c==0?1000000:d[c-1]);' : 'if(c>0)d[c]+=d[c-1];'}
}
return ${min ? 'd[cols-1]>=1000000?-1:' : ''}d[cols-1];`,
    ),
  ),
  lesson(
    4,
    'cherry',
    'Cherry Pickup II',
    'int[] grid, int cols',
    [
      [[3, 1, 1, 2, 5, 1, 1, 5, 5, 2, 1, 1], 3],
      [[5], 1],
      [[1, 2, 3, 4], 2],
    ],
    'Two robots start at opposite ends of the first row. Each descends one row, shifting −1, 0 or +1 columns. Maximize collected cherries. Shared cells count once. Input is row-major.',
    'Two delivery vans move on the same clock. Their row is shared, but each column changes independently. A single best value per row loses the positions needed tomorrow.',
    'D(r,x,y) is best remaining reward with robots at x and y',
    'reward(r,x,y) + max of nine valid next pairs',
    'Final row gives only the shared or separate rewards',
    'Work up from the bottom layer',
    'O(9rc²) time · O(c²) rolling space',
    'Sharing a square never doubles its reward.',
    'In the round-trip version, why does a shared move count determine both row indices from the columns?',
    `int[][] d=new int[cols][cols];
for(int r=grid.length/cols-1;r>=0;r--){
    int[][] t=new int[cols][cols];
    for(int x=0;x<cols;x++)for(int y=0;y<cols;y++){
        int best=0;
        for(int i=Math.max(0,x-1);i<=Math.min(cols-1,x+1);i++)
        for(int j=Math.max(0,y-1);j<=Math.min(cols-1,y+1);j++)best=Math.max(best,d[i][j]);
        t[x][y]=best+grid[r*cols+x]+(x==y?0:grid[r*cols+y]);
    }
    d=t;
}
return d[0][cols-1];`,
  ),
  ...([false, true] as const).map((count) =>
    lesson(
      5,
      count ? 'count-subsets' : 'subset',
      count ? 'Count Subsets with Sum K' : 'Subset Sum Equal to Target',
      'int[] a, int target',
      [
        [[0, 1, 1, 2], 2],
        [[], 0],
        [[], 2],
        [[0, 0, 0], 0],
        [[2, 2], 2],
        [[3, 4], 6],
      ],
      'Use each index at most once. ' +
        (count
          ? 'Count the subsets that sum to target, including the empty subset when target is zero.'
          : 'Return 1 if any subset sums to target, otherwise 0. The empty subset is allowed.'),
      count
        ? 'Split every solution by whether it contains the final index. The groups are disjoint, so their sizes add. A zero makes two choices for every previous subset.'
        : 'Cover the last tile. You can finish without it, or uncover it and ask whether the earlier tiles can pay the leftover amount. Either way is enough.',
      count
        ? 'D(i,s) counts subsets of the first i indices summing to s'
        : 'D(i,s) is 1 if the first i tiles can make s',
      count
        ? 'D(i−1,s) + D(i−1,s−x) for tile x, with negative sums worth 0'
        : 'D(i−1,s) OR D(i−1,s−x) for tile x, with negative sums impossible',
      'D(0,0) = 1 for the empty subset. D(0,s) = 0 for s > 0',
      'Scan sums downward from target through x to read the previous row',
      'O(n(T+1)) time · O(T+1) rolling space',
      count
        ? 'Freezing column zero loses choices. For [0,0] the target zero has four subsets.'
        : 'Scanning up lets the same 3 make 6. The second read already contains that tile.',
      count
        ? 'How would the answer change if identical values were indistinguishable?'
        : 'How could you count all successful subsets instead of stopping after one?',
      `int[] d=new int[target+1];
d[0]=1;
for(int x:a)
    for(int s=target;s>=x;s--)
        d[s] ${count ? '+=' : '|='} d[s-x];
return d[target];`,
    ),
  ),
  lesson(
    5,
    'partition',
    'Partition Equal Subset Sum',
    'int[] a',
    [[[1, 5, 11, 5]], [[2, 2, 3]], [[1, 5]], [[]], [[0, 0]]],
    'Split every index into one of two groups with equal totals. Return 1 if possible, otherwise 0. Groups may be empty.',
    'If one group holds exactly half the total, all remaining items already form the other half. An odd total fails before we need a table.',
    'D(i,s) marks a reachable first-group sum using i items',
    'For even total, D(i−1,s) OR D(i−1,s−x) where x fits',
    'Only sum 0 is reachable before processing items',
    'Reject odd totals, then scan down from half the total for each item',
    'O(n(S+1)) time · O(S+1) space for total S',
    'An even total is necessary. The items [1,5] still cannot make 3.',
    'Which reachable sum at or below half would minimize the gap between groups?',
    `int sum=0;
for(int x:a)sum+=x;
if(sum%2!=0)return 0;
int[] d=new int[sum/2+1];
d[0]=1;
for(int x:a)for(int s=sum/2;s>=x;s--)d[s]|=d[s-x];
return d[sum/2];`,
  ),
  lesson(
    5,
    'target-sum',
    'Target Sum',
    'int[] a, int target',
    [
      [[1, 1, 1, 1, 1], 3],
      [[0, 2, 2], -4],
      [[], 0],
      [[2], -3],
      [[3, 2], 2],
      [[0, 0], 0],
    ],
    'Assign + or − to every index. Return the number of assignments with the requested signed sum. The empty assignment makes zero.',
    'Let P and N be the totals marked plus and minus. P+N=S and P−N=target. Pick the smaller group, whose sum must be (S−|target|)/2. Every unpicked index gets the opposite sign. On a tie pick the minus group.',
    'D(i,s) counts ways to choose the smaller group from i items with sum s',
    'D(i−1,s) + D(i−1,s−x) when x fits, otherwise skip',
    'D(0,0) = 1. Negative or odd S−|target| gives no assignments',
    'Start at (S−|target|)/2 and scan downward for each value',
    'O(n(S+1)) time · O(S+1) space for total S',
    'Both +0 and −0 count. Dividing an odd difference by two would silently round it down.',
    'What do the counts for opposite targets have in common? Flip every sign to prove it.',
    `int diff=-Math.abs(target);
for(int x:a)diff+=x;
if(diff<0 || diff%2!=0)return 0;
int[] d=new int[diff/2+1];
d[0]=1;
for(int x:a)for(int s=diff/2;s>=x;s--)d[s]+=d[s-x];
return d[diff/2];`,
  ),
  ...([false, true] as const).map((reuse) =>
    lesson(
      reuse ? 6 : 5,
      reuse ? 'unbounded' : 'bag',
      reuse ? 'Unbounded Knapsack' : '0/1 Knapsack',
      'int[] w, int[] v, int cap',
      [
        [[2, 3, 4], [4, 5, 7], 6],
        [[], [], 0],
        [[1], [4], 3],
        [[2, 2], [0, 3], 1],
      ],
      'Pack items of weights w and rewards v into capacity cap. Maximize reward. ' +
        (reuse ? 'Each type may be reused.' : 'Each item may be used once.'),
      'Picture a packing list. Skipping an item moves back a row. Taking it reduces the remaining room and ' +
        (reuse ? 'keeps the type available.' : 'crosses that item off the list.'),
      'D(i,c) is best reward with first i items and capacity c',
      reuse ? 'max(D(i−1,c), v + D(i,c−w))' : 'max(D(i−1,c), v + D(i−1,c−w))',
      'No items or room gives 0',
      'Scan capacities ' + (reuse ? 'up to reuse this row' : 'down to preserve the previous row'),
      'O(nC) time · O(C) rolling space',
      'Reversing capacity order changes whether reuse is allowed.',
      'How would you represent an impossible exact fill?',
      `int[] d=new int[cap+1];
for(int i=0;i<w.length;i++)
    for(int c=${reuse ? 'w[i];c<=cap;c++' : 'cap;c>=w[i];c--'})
        d[c]=Math.max(d[c],v[i]+d[c-w[i]]);
return d[cap];`,
    ),
  ),
  lesson(
    6,
    'coins',
    'Coin Change',
    'int[] coins, int amount',
    [
      [[1, 3, 4], 6],
      [[2], 3],
      [[], 0],
      [[3], 6],
    ],
    'Return the minimum number of coins totaling amount. Reuse any denomination. Return −1 if impossible.',
    'Removing the last coin leaves an amount that must itself be paid optimally. A cashier taking the largest coin can lose on 6 with 1, 3 and 4.',
    'D(x) is the fewest coins for exact amount x',
    'min over fitting coins c of 1 + D(x−c)',
    'D(0) = 0, impossible = ∞',
    'Increase the amount from zero',
    'O(nA) time · O(A) space',
    'Zero coins cannot pay a positive amount.',
    'What changes when order matters and you count ways?',
    `int[] d=new int[amount+1];
Arrays.fill(d,amount+1); d[0]=0;
for(int x=1;x<=amount;x++)for(int c:coins)
    if(c<=x)d[x]=Math.min(d[x],d[x-c]+1);
return d[amount]>amount?-1:d[amount];`,
  ),
  ...([false, true] as const).map((ordered) =>
    lesson(
      6,
      ordered ? 'ordered' : 'ways',
      ordered ? 'Ordered Coin Sequences' : 'Coin Combinations',
      'int[] coins, int amount',
      [
        [[1, 2, 3], 4],
        [[], 0],
        [[2], 3],
        [[1, 3, 4], 6],
      ],
      'Count ' +
        (ordered ? 'ordered sequences' : 'unordered combinations') +
        ' of unlimited coins totaling amount.',
      'Imagine ' +
        (ordered
          ? 'recording each coin as it drops into a machine. Different last coins give different sequences.'
          : 'packing coins by denomination. Finishing one type before the next prevents reordering.'),
      ordered ? 'D(x) counts ordered payments' : 'D(i,x) counts payments using the first i types',
      ordered ? 'sum D(x−c) over fitting coins' : 'D(i−1,x) + D(i,x−c) when c fits',
      'One empty payment for 0, no positive payments without coins',
      ordered ? 'Amounts outside, coins inside' : 'Coins outside, amounts ascending inside',
      'O(nA) time · O(A) rolling space',
      'Swapping the loops changes which histories are distinct.',
      'How would you count payments using exactly three coins?',
      `int[] d=new int[amount+1];d[0]=1;
${ordered ? 'for(int x=1;x<=amount;x++)for(int c:coins)if(c<=x)' : 'for(int c:coins)for(int x=c;x<=amount;x++)'}d[x]+=d[x-c];
return d[amount];`,
    ),
  ),
  lesson(
    7,
    'lcs',
    'Longest Common Subsequence',
    'String a, String b',
    [
      ['ABCDE', 'ACE'],
      ['', 'A'],
      ['AB', 'BA'],
      ['AAA', 'AA'],
    ],
    'Find the longest length that appears in order in both strings. Gaps are allowed.',
    'Compare two playlists from the end. Equal final songs can anchor a shared ending. Otherwise at least one last song must be left out.',
    'D(i,j) is LCS length of prefixes i and j',
    'equal → 1 + diagonal, else max(top,left)',
    'Empty prefix gives 0',
    'Grow both prefixes',
    'O(mn) time · O(mn) space',
    'A substring must be contiguous. A subsequence can skip characters.',
    'Why does a mismatch reset a common suffix to zero?',
    `int[][] d=new int[a.length()+1][b.length()+1];
for(int i=1;i<=a.length();i++)for(int j=1;j<=b.length();j++)
    d[i][j]=a.charAt(i-1)==b.charAt(j-1)?1+d[i-1][j-1]:Math.max(d[i-1][j],d[i][j-1]);
return d[a.length()][b.length()];`,
  ),
  lesson(
    8,
    'lis',
    'Longest Increasing Subsequence',
    'int[] a',
    [[[10, 9, 2, 5, 3, 7, 101, 18]], [[]], [[2, 2]], [[-2, 0, -1, 5]]],
    'Return the length of a strictly increasing subsequence. Keep the original order.',
    'Think of a relay. A smaller earlier value can hand off to this one. For each length a smaller tail leaves at least as many future options.',
    'D(i) is the longest increasing chain ending exactly at i',
    '1 + max D(j) for j < i and a[j] < a[i]',
    'Each single element has length 1',
    'Scan all earlier endpoints',
    'O(n²) time · O(n) space',
    'The last endpoint may not be the best. Tails need not form a real subsequence.',
    'Which binary search boundary permits equal values?',
    `int[] d=new int[a.length]; int best=0;
for(int i=0;i<a.length;i++){
    d[i]=1;
    for(int j=0;j<i;j++)if(a[j]<a[i])d[i]=Math.max(d[i],1+d[j]);
    best=Math.max(best,d[i]);
}
return best;`,
  ),
  lesson(
    9,
    'edit',
    'Edit Distance',
    'String a, String b',
    [
      ['cat', 'cut'],
      ['', 'abc'],
      ['same', 'same'],
      ['horse', 'ros'],
    ],
    'Turn a into b with the fewest single-letter insertions, deletions or substitutions.',
    'Like correcting a transcript, inspect the last edit. Insertion consumes a target character, deletion consumes a source character, substitution consumes both.',
    'D(i,j) is the minimum edits between prefixes i and j',
    'equal → diagonal, else 1 + min(top,left,diagonal)',
    'An empty side costs the other length',
    'Grow both prefixes',
    'O(mn) time · O(mn) space',
    'A match needs no operation.',
    'How would different operation costs change the minimum?',
    `int[][] d=new int[a.length()+1][b.length()+1];
for(int i=0;i<=a.length();i++)for(int j=0;j<=b.length();j++)
    d[i][j]=i*j==0?i+j:a.charAt(i-1)==b.charAt(j-1)?d[i-1][j-1]:1+Math.min(d[i-1][j-1],Math.min(d[i-1][j],d[i][j-1]));
return d[a.length()][b.length()];`,
  ),
  lesson(
    10,
    'pal',
    'Palindromic Subsequence',
    'String s',
    [['bbbab'], [''], ['a'], ['abc']],
    'Return the longest length that reads the same in both directions after deleting any characters.',
    'Build a mirror from the outside. Equal ends can surround the best center. Unequal ends force at least one deletion.',
    'D(l,r) is best mirrored length inside inclusive ends',
    'match → 2 + inside, else max(drop left,drop right)',
    'Empty interval gives 0, singleton gives 1',
    'Expand by interval length',
    'O(n²) time · O(n²) space',
    'Do not count a center letter twice.',
    'Compare with the LCS length against the reversed word.',
    `int n=s.length(); if(n==0)return 0;
int[][] d=new int[n][n];
for(int i=n-1;i>=0;i--){
    d[i][i]=1;
    for(int j=i+1;j<n;j++)d[i][j]=s.charAt(i)==s.charAt(j)?2+d[i+1][j-1]:Math.max(d[i+1][j],d[i][j-1]);
}
return d[0][n-1];`,
  ),
  lesson(
    11,
    'stock-k',
    'Trading with a Transaction Limit',
    'int[] a, int k',
    [
      [[3, 2, 6, 5, 0, 3], 2],
      [[1, 3, 2, 8], 1],
      [[5, 4, 3], 3],
      [[], 2],
      [[1, 5], 0],
      [[0, 2, 0, 2], 4],
    ],
    'Start empty, hold at most one share and take at most one action each day. Maximize profit from at most k completed buy and sell pairs.',
    'If the last sale is today, try each earlier purchase day j. Add only the profit earned before j. For a fixed budget you can save the best earlier balance after buying and reuse it tomorrow.',
    'D(i,t) is realized profit over the first i days with at most t sales',
    'max(D(i−1,t), price[i] + max over j<i of (D(j−1,t−1) − price[j])) using days 1…n',
    'Zero days or zero allowed sales gives 0',
    'The table tries all earlier buys. For each t, scan days forward to maintain the best buy balance',
    'O(kn²) table time · O(kn) optimized time · O(n) rolling space',
    'Taking every rise can exhaust the budget early. On [1,3,2,8], one trade earns 7 by waiting.',
    'Why can you collect every positive daily increase when k is at least floor(n/2)?',
    `int[] prev=new int[a.length+1];
for(int t=1;t<=k;t++){
    int[] cur=new int[a.length+1];
    int held=Integer.MIN_VALUE;
    for(int i=1;i<=a.length;i++){
        int price=a[i-1];
        cur[i]=i==1 ? 0 : Math.max(cur[i-1],held+price);
        held=Math.max(held,prev[i-1]-price);
    }
    prev=cur;
}
return prev[a.length];`,
  ),
  lesson(
    11,
    'cooldown',
    'Trading with a Cooldown',
    'int[] a',
    [[[1, 2, 3, 0, 2]], [[1, 4, 0, 6]], [[]], [[4]], [[5, 3, 1]], [[0, 2, 0, 2, 0, 2]]],
    'After selling a share you must wait one full day before buying again. Hold at most one share. Maximize realized profit starting and ending empty.',
    'Separate empty hands into ready and just sold. Both own nothing, but only yesterday’s ready state can buy today. A sale must pass through one rest day first.',
    'D(i,state) is the best balance after i days in ready, holding or sold today',
    'ready = max(oldReady, oldSold), hold = max(oldHold, oldReady − p), sold = oldHold + p',
    'Start ready with 0. Holding and sold are initially unreachable. Finish ready or sold',
    'Compute all three next states from yesterday before replacing them',
    'O(n) time · O(1) rolling space',
    'On [1,2,3,0,2], selling at 3 blocks the next purchase. Selling at 2 leaves time to buy at 0.',
    'How many extra resting states would represent a three-day wait?',
    `int ready=0,hold=Integer.MIN_VALUE,sold=Integer.MIN_VALUE;
for(int p:a){
    int nextReady=Math.max(ready,sold);
    int nextSold=hold==Integer.MIN_VALUE ? Integer.MIN_VALUE : hold+p;
    hold=Math.max(hold,ready-p);
    ready=nextReady;
    sold=nextSold;
}
return Math.max(ready,sold);`,
  ),
  lesson(
    11,
    'stock',
    'Trading with a Fee',
    'int[] a, int fee',
    [
      [[1, 3, 2, 8, 4, 9], 2],
      [[], 1],
      [[4], 0],
      [[5, 3, 1], 1],
    ],
    'Buy or sell one share at a time, starting empty. Pay fee per sale. Maximize realized profit with no share left.',
    'A shop has two end-of-day ledgers, with and without inventory. Keeping both preserves the option to sell tomorrow.',
    'D(i,h) is best balance after day i with h shares',
    'cash = max(cash,hold+p−fee), hold = max(hold,cash−p)',
    'First day gives 0 cash or −price holding',
    'Advance both states from yesterday',
    'O(n) time · O(1) rolling space',
    'Adding every rise can pay too many fees.',
    'Why does taking every rise work with zero fee?',
    `if(a.length==0)return 0;
int cash=0,hold=-a[0];
for(int p:a){int old=cash; cash=Math.max(cash,hold+p-fee); hold=Math.max(hold,old-p);}
return cash;`,
  ),
  lesson(
    12,
    'matrix',
    'Matrix Chain Multiplication',
    'int[] d',
    [[[10, 30, 5, 60]], [[2, 3]], [[1, 2, 3]], [[5, 5, 5, 5]]],
    'Matrix i has shape d[i] × d[i+1]. Minimize scalar multiplications without reordering matrices.',
    'Like grouping adjacent teams, the last merge splits the chain into two independent teams. Their shapes depend only on the boundaries.',
    'D(l,r) is minimum cost for matrices l through r',
    'min over k of left + right + d[l]d[k+1]d[r+1]',
    'A single matrix costs 0',
    'Grow intervals from length one',
    'O(n³) time · O(n²) space',
    'The last dimension is indexed by r+1.',
    'How would you print the chosen parentheses?',
    `int n=d.length-1; int[][] t=new int[n][n];
for(int len=2;len<=n;len++)for(int l=0;l+len<=n;l++){
    int r=l+len-1; t[l][r]=Integer.MAX_VALUE;
    for(int k=l;k<r;k++)t[l][r]=Math.min(t[l][r],t[l][k]+t[k+1][r]+d[l]*d[k+1]*d[r+1]);
}
return t[0][n-1];`,
  ),
  lesson(
    12,
    'burst',
    'Burst Balloons',
    'int[] a',
    [[[3, 1, 5, 8]], [[]], [[0]], [[2, 2]]],
    'Burst all balloons. Earn left × current × right using live neighbors, with 1 outside. Maximize total.',
    'Imagine removing the last support between two posts. Only the last removal has known neighbors. Earlier removals on either side are independent while that support remains.',
    'D(l,r) is best score strictly between padded boundaries',
    'max over k of D(l,k) + D(k,r) + a[l]a[k]a[r]',
    'Adjacent boundaries enclose nothing',
    'Widen the gap between boundaries',
    'O(n³) time · O(n²) space',
    'Choosing the first balloon changes both neighbors.',
    'What information must be saved to replay the burst order?',
    `int n=a.length+2; int[] b=new int[n]; b[0]=b[n-1]=1;
System.arraycopy(a,0,b,1,n-2);
int[][] d=new int[n][n];
for(int g=2;g<n;g++)for(int i=0;i+g<n;i++){
    int j=i+g;
    for(int k=i+1;k<j;k++)d[i][j]=Math.max(d[i][j],d[i][k]+d[k][j]+b[i]*b[k]*b[j]);
}
return d[0][n-1];`,
  ),
  lesson(
    13,
    'jobs',
    'Weighted Job Scheduling',
    'int[] s, int[] e, int[] v',
    [
      [
        [1, 2, 3, 4],
        [3, 5, 4, 6],
        [5, 10, 4, 5],
      ],
      [[], [], []],
      [[0], [1], [1]],
      [
        [1, 1],
        [2, 3],
        [5, 2],
      ],
    ],
    'Given sorted starts s, ends e and profits v, choose nonoverlapping jobs for maximum profit. Touching endpoints are allowed.',
    'Booking an event blocks every overlapping event. The first later start at or after its finish restores the same booking problem.',
    'D(i) is best profit from job i onward',
    'max(D(i+1), v[i] + D(first start ≥ end[i]))',
    'Past the last job gives 0',
    'Scan backward and binary search sorted starts',
    'O(n log n) time · O(n) space',
    'Finishing earliest maximizes count, not necessarily profit.',
    'What if you need a break between jobs?',
    `int n=s.length; int[] d=new int[n+1];
for(int i=n-1;i>=0;i--){
    int l=i+1,r=n;
    while(l<r){int m=(l+r)/2;if(s[m]<e[i])l=m+1;else r=m;}
    d[i]=Math.max(d[i+1],v[i]+d[l]);
}
return d[0];`,
  ),
  lesson(
    14,
    'tree',
    'Independent Tree Rewards',
    'int[] a',
    [[[3, 2, 3, 1, 3, 0, 1]], [[7]], [[0, 2]], [[10, 1, 2]]],
    'Complete binary tree in level order. Choose maximum total reward without selecting a parent and its child together.',
    'A manager attending a meeting rules out immediate reports. Sibling teams then plan separately.',
    'D(i,b) is best subtree total when parent selection b is fixed',
    'blocked → skip, free → max(skip,take + blocked children)',
    'Missing child contributes 0',
    'Process children before parents',
    'O(n) time · O(n) space',
    'A grandchild remains eligible even if you choose the root.',
    'How do you handle an arbitrary number of children?',
    `int n=a.length;int[][] d=new int[2*n+1][2];
for(int i=n-1;i>=0;i--){
    int l=2*i+1,r=l+1;
    d[i][1]=d[l][0]+d[r][0];
    d[i][0]=Math.max(d[i][1],a[i]+d[l][1]+d[r][1]);
}
return d[0][0];`,
  ),
  lesson(
    15,
    'dag',
    'Longest DAG Route',
    'int[] edges, int n',
    [
      [[0, 1, 0, 2, 1, 2, 2, 3], 4],
      [[], 1],
      [[0, 2], 3],
    ],
    'Edges are consecutive pairs u,v with u < v on vertices 0 to n−1. Return the most edges on any route starting at 0.',
    'Station numbers always increase. Once later stations have posted their longest journeys, the first hop determines the rest.',
    'D(u) is longest route from u in edges',
    'max of 1 + D(v) over outgoing edges',
    'A sink gives 0',
    'Reverse vertex order is reverse topological here',
    'O(VE + V) time scanning pairs · O(V) space',
    'Cycles break this dependency order.',
    'How do adjacency lists reduce the scan to O(V+E)?',
    `int[] d=new int[n];
for(int i=n-1;i>=0;i--)for(int j=0;j<edges.length;j+=2)
    if(edges[j]==i)d[i]=Math.max(d[i],1+d[edges[j+1]]);
return d[0];`,
  ),
  lesson(
    16,
    'mask',
    'Minimum Assignment',
    'int[] cost, int n',
    [
      [[9, 2, 7, 6, 4, 3, 5, 8, 1], 3],
      [[0], 1],
      [[1, 1, 1, 1], 2],
    ],
    'Assign n workers to distinct jobs. Minimize cost using the n × n row-major table.',
    'A punch card of used jobs determines the next worker by counting holes. Earlier assignments affect future choices only through that card.',
    'D(mask) is minimum remaining cost for used jobs mask',
    'min of cost[popcount(mask),j] + D(mask ∪ {j}) for unused j',
    'All jobs used costs 0',
    'Visit larger masks first',
    'O(n·2ⁿ) time · O(2ⁿ) space',
    'Taking the cheapest remaining job can block another worker.',
    'Why does a traveling salesperson also need the last city?',
    `int[] d=new int[1<<n];
for(int m=d.length-2;m>=0;m--){
    d[m]=Integer.MAX_VALUE;
    for(int j=0;j<n;j++)if((m&(1<<j))==0)
        d[m]=Math.min(d[m],cost[Integer.bitCount(m)*n+j]+d[m|(1<<j)]);
}
return d[0];`,
  ),
  lesson(
    17,
    'digit',
    'Counting without Seven',
    'int n',
    [[352], [0], [7], [99]],
    'Count integers from 0 through n with no digit 7. Leading zeros are allowed and zero counts once.',
    'Write an access code under a limit. Once your prefix is smaller than the limit, every later position has the full digit range.',
    'D(i,t) counts suffixes at position i with tight flag t',
    'sum D(i+1,t && digit equals bound) over allowed digits',
    'An empty suffix gives 1 completion',
    'Process digit positions from right to left',
    'O(10d) time · O(d) space',
    'Skipping leading zeros as separate choices double counts numbers.',
    'Count an inclusive range by subtracting the count through L−1. What if zero itself were forbidden?',
    `String s=""+n; int l=s.length(); int[][] d=new int[l+1][2];d[l][0]=d[l][1]=1;
for(int i=l-1;i>=0;i--)for(int t=0;t<2;t++){
    int cap=t==1?s.charAt(i)-48:9;
    for(int j=0;j<=cap;j++)if(j!=7)d[i][t]+=d[i+1][t==1&&j==cap?1:0];
}
return d[0][1];`,
  ),
  lesson(
    18,
    'game',
    'Take the Ends',
    'int[] a',
    [[[8, 15, 3, 7]], [[1]], [[2, 2]], [[0, 3, 1]]],
    'Two optimal players take turns claiming either end. Return the first score minus the second.',
    'When the turn changes the opponent’s advantage becomes your loss. Compare the two possible remaining rows.',
    'D(l,r) is the current player’s score advantage',
    'max(a[l]−D(l+1,r), a[r]−D(l,r−1))',
    'One item gives its value',
    'Expand by interval length',
    'O(n²) time · O(n²) space',
    'Your opponent also plays optimally.',
    'What if players could take two adjacent end items?',
    `int n=a.length;int[][] d=new int[n][n];
for(int i=n-1;i>=0;i--){
    d[i][i]=a[i];
    for(int j=i+1;j<n;j++)d[i][j]=Math.max(a[i]-d[i+1][j],a[j]-d[i][j-1]);
}
return d[0][n-1];`,
  ),
  lesson(
    19,
    'heads',
    'Probability of Heads',
    'int[] p, int k',
    [
      [[50, 50, 50], 2],
      [[0], 1],
      [[100], 1],
      [[], 0],
      [[25, 75], 1],
    ],
    'Independent coins have integer head percentages p. Return the probability of exactly k heads in millionths, rounded half up.',
    'Split the probability mass like water flowing through two pipes. A head increments the count. A tail preserves it.',
    'D(i,h) is probability of h heads after i coins',
    'D(i−1,h)·(1−p) + D(i−1,h−1)·p',
    'Before any toss only zero heads has mass 1',
    'For each coin update counts downward',
    'O(n(k+1)) time · O(k+1) space',
    'Convert percentages to fractions. Round only the final probability.',
    'How do you compute the chance of at least k heads?',
    `long[] d=new long[k+1]; d[0]=1;long den=1;
for(int x:p){
    for(int h=k;h>=0;h--)d[h]=d[h]*(100-x)+(h==0?0:d[h-1]*x);
    den*=100;
}
return (int)((d[k]*1000000+den/2)/den);`,
  ),
  lesson(
    20,
    'jump',
    'Jump Game VI',
    'int[] a, int k',
    [
      [[1, -1, -2, 4, -7, 3], 2],
      [[5], 1],
      [[-2, -5, -1], 2],
    ],
    'Start at index zero and reach the end by jumping 1 to k places forward. Maximize the sum of visited values.',
    'A newer endpoint with at least the same score stays eligible longer. Remove dominated candidates from the back of a deque and expired ones from its front.',
    'D(i) is best score ending at i',
    'a[i] + max D(j) for i−k ≤ j < i',
    'D(0) = a[0]',
    'Maintain decreasing scores while scanning right',
    'O(n) deque time · O(n) space',
    'Discard by score, not by input value. Each index enters and leaves once.',
    'Which argument fails if every jump length has a different cost?',
    `int[] d=new int[a.length]; d[0]=a[0];
Deque<Integer> q=new ArrayDeque<>();q.add(0);
for(int i=1;i<a.length;i++){
    while(q.peekFirst()<i-k)q.removeFirst();
    d[i]=a[i]+d[q.peekFirst()];
    while(!q.isEmpty()&&d[q.peekLast()]<=d[i])q.removeLast();
    q.addLast(i);
}
return d[a.length-1];`,
  ),
]
