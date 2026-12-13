// JavaScript and Java function bodies. One expression per language is hidden in Fill gaps.
export const solutions: [string, string][] = [
  [
    `if (a < 10) return a;
return a % 10 + solve(§Math.floor(a / 10)§);`,
    `if (a < 10) return a;
return a % 10 + solve(§a / 10§);`,
  ],
  [
    `if (b === 0) return 1;
const half = solve(a, Math.floor(b / 2));
const square = §half * half % 1009§;
return b % 2 ? square * a % 1009 : square;`,
    `if (b == 0) return 1;
int half = solve(a, b / 2);
int square = §half * half % 1009§;
return b % 2 == 1 ? square * a % 1009 : square;`,
  ],
  [
    `function visit(i, need) {
  if (i === a.length) return need === 0 ? 1 : 0;
  return visit(i + 1, need) + visit(i + 1, §need - a[i]§);
}
return visit(0, b);`,
    `return visit(a, 0, b);
}
static int visit(int[] a, int i, int need) {
if (i == a.length) return need == 0 ? 1 : 0;
return visit(a, i + 1, need) + visit(a, i + 1, §need - a[i]§);`,
  ],
  [
    `const cols = [], down = [], up = [];
function place(r) {
  if (r === a) return 1;
  let count = 0;
  for (let c = 0; c < a; c++) {
    const d = r - c + a - 1, u = r + c;
    if (cols[c] || down[d] || up[u]) continue;
    cols[c] = down[d] = up[u] = true;
    count += place(r + 1);
    cols[c] = down[d] = up[u] = §false§;
  }
  return count;
}
return place(0);`,
    `return place(0, new boolean[a], new boolean[2*a], new boolean[2*a]);
}
static int place(int r, boolean[] cols, boolean[] down, boolean[] up) {
int n = cols.length;
if (r == n) return 1;
int count = 0;
for (int c = 0; c < n; c++) {
    int d = r - c + n - 1, u = r + c;
    if (cols[c] || down[d] || up[u]) continue;
    cols[c] = down[d] = up[u] = true;
    count += place(r + 1, cols, down, up);
    cols[c] = down[d] = up[u] = §false§;
}
return count;`,
  ],
  [
    `function height(i) {
  if (i >= a.length || a[i] === -1) return 0;
  return 1 + §Math.max(height(2*i+1), height(2*i+2))§;
}
return height(0);`,
    `return height(a, 0);
}
static int height(int[] a, int i) {
if (i >= a.length || a[i] == -1) return 0;
return 1 + §Math.max(height(a, 2*i+1), height(a, 2*i+2))§;`,
  ],
  [
    `const out = [];
function visit(i) {
  if (i >= a.length || a[i] === -1) return;
  visit(2*i+1);
  §out.push(a[i])§;
  visit(2*i+2);
}
visit(0);
return out;`,
    `List<Integer> out = new ArrayList<>();
visit(a, 0, out);
return out.stream().mapToInt(x -> x).toArray();
}
static void visit(int[] a, int i, List<Integer> out) {
if (i >= a.length || a[i] == -1) return;
visit(a, 2*i+1, out);
§out.add(a[i])§;
visit(a, 2*i+2, out);`,
  ],
  [
    `function exists(i) { return i < a.length && a[i] !== -1; }
function visit(i, need) {
  if (!exists(i)) return false;
  const l = 2*i+1, r = l+1;
  need -= a[i];
  if (!exists(l) && !exists(r)) return §need === 0§;
  return visit(l, need) || visit(r, need);
}
return visit(0, b);`,
    `return visit(a, 0, b);
}
static boolean exists(int[] a, int i) {
return i < a.length && a[i] != -1;
}
static boolean visit(int[] a, int i, int need) {
if (!exists(a, i)) return false;
int l = 2*i+1, r = l+1;
need -= a[i];
if (!exists(a, l) && !exists(a, r)) return §need == 0§;
return visit(a, l, need) || visit(a, r, need);`,
  ],
  [
    minHeap() +
      `
for (const x of a) {
  push(x);
  if (heap.length > b) §pop()§;
}
return heap[0];`,
    `PriorityQueue<Integer> heap = new PriorityQueue<>();
for (int x : a) {
    heap.add(x);
    if (heap.size() > b) §heap.remove()§;
}
return heap.element();`,
  ],
  [
    minHeap() +
      `
for (const x of a) push(x);
let cost = 0;
while (heap.length > 1) {
  const joined = §pop() + pop()§;
  cost += joined;
  push(joined);
}
return cost;`,
    `PriorityQueue<Integer> heap = new PriorityQueue<>();
for (int x : a) heap.add(x);
int cost = 0;
while (heap.size() > 1) {
    int joined = §heap.remove() + heap.remove()§;
    cost += joined;
    heap.add(joined);
}
return cost;`,
  ],
  [
    `function sink(i, n) {
  while (2*i+1 < n) {
    let j = 2*i+1;
    if (j+1 < n && a[j+1] > a[j]) j++;
    if (a[i] >= a[j]) break;
    [a[i], a[j]] = [a[j], a[i]];
    i = j;
  }
}
for (let i = Math.floor(a.length/2)-1; i >= 0; i--) sink(i, a.length);
for (let end = a.length-1; end > 0; end--) {
  [a[end], a[0]] = [a[0], a[end]];
  sink(0, §end§);
}
return a;`,
    `for (int i = a.length/2-1; i >= 0; i--) sink(a, i, a.length);
for (int end = a.length-1; end > 0; end--) {
    int temp = a[0]; a[0] = a[end]; a[end] = temp;
    sink(a, 0, §end§);
}
return a;
}
static void sink(int[] a, int i, int n) {
while (2*i+1 < n) {
    int j = 2*i+1;
    if (j+1 < n && a[j+1] > a[j]) j++;
    if (a[i] >= a[j]) break;
    int t = a[i]; a[i] = a[j]; a[j] = t;
    i = j;
}`,
  ],
  [
    `const n = Math.sqrt(a.length), seen = Array(n).fill(false);
function visit(u) {
  seen[u] = true;
  for (let v = 0; v < n; v++) {
    if (a[u*n+v] && §!seen[v]§) visit(v);
  }
}
let groups = 0;
for (let i = 0; i < n; i++) {
  if (!seen[i]) { visit(i); groups++; }
}
return groups;`,
    `int n = (int)Math.sqrt(a.length), groups = 0;
boolean[] seen = new boolean[n];
for (int i = 0; i < n; i++) {
    if (!seen[i]) { visit(a, i, seen); groups++; }
}
return groups;
}
static void visit(int[] a, int u, boolean[] seen) {
int n = seen.length;
seen[u] = true;
for (int v = 0; v < n; v++) {
    if (a[u*n+v] == 1 && §!seen[v]§) visit(a, v, seen);
}`,
  ],
  [
    `const n = Math.sqrt(a.length), dist = Array(n).fill(-1);
const q = [0];
dist[0] = 0;
for (let i = 0; i < q.length; i++) {
  const u = q[i];
  for (let v = 0; v < n; v++) {
    if (a[u*n+v] && dist[v] === -1) {
      dist[v] = §dist[u] + 1§;
      q.push(v);
    }
  }
}
return dist[n-1];`,
    `int n = (int)Math.sqrt(a.length);
int[] dist = new int[n];
Arrays.fill(dist, -1);
Queue<Integer> q = new ArrayDeque<>();
q.add(0);
dist[0] = 0;
while (!q.isEmpty()) {
    int u = q.remove();
    for (int v = 0; v < n; v++) {
        if (a[u*n+v] == 1 && dist[v] == -1) {
            dist[v] = §dist[u] + 1§;
            q.add(v);
        }
    }
}
return dist[n-1];`,
  ],
  [
    `const n = Math.sqrt(a.length), degree = Array(n).fill(0), q = [];
for (let i = 0; i < a.length; i++) degree[i % n] += a[i];
for (let v = 0; v < n; v++) if (!degree[v]) q.push(v);
for (let i = 0; i < q.length; i++) {
  const u = q[i];
  for (let v = 0; v < n; v++) {
    if (a[u*n+v] && --degree[v] === 0) q.push(v);
  }
}
return §q.length < n§;`,
    `int n = (int)Math.sqrt(a.length), removed = 0;
int[] degree = new int[n];
Queue<Integer> q = new ArrayDeque<>();
for (int i = 0; i < a.length; i++) degree[i % n] += a[i];
for (int v = 0; v < n; v++) if (degree[v] == 0) q.add(v);
while (!q.isEmpty()) {
    int u = q.remove();
    removed++;
    for (int v = 0; v < n; v++) {
        if (a[u*n+v] == 1 && --degree[v] == 0) q.add(v);
    }
}
return §removed < n§;`,
  ],
  [
    `a.sort((x,y) => x-y);
b.sort((x,y) => x-y);
let i = 0;
for (const table of b) {
  if (i < a.length && §table >= a[i]§) i++;
}
return i;`,
    `Arrays.sort(a);
Arrays.sort(b);
int i = 0;
for (int table : b) {
    if (i < a.length && §table >= a[i]§) i++;
}
return i;`,
  ],
  [
    `let reach = 0;
for (let i = 0; i < a.length && i <= reach; i++) {
  reach = §Math.max(reach, i + a[i])§;
}
return reach >= a.length-1;`,
    `int reach = 0;
for (int i = 0; i < a.length && i <= reach; i++) {
    reach = §Math.max(reach, i + a[i])§;
}
return reach >= a.length-1;`,
  ],
  [
    `const meetings = [];
for (let i = 0; i < a.length; i += 2) meetings.push([a[i],a[i+1]]);
meetings.sort((x,y) => x[1]-y[1]);
let end = -Infinity, count = 0;
for (const m of meetings) {
  if (§m[0] >= end§) { count++; end = m[1]; }
}
return count;`,
    `int[][] meetings = new int[a.length/2][];
for (int i = 0; i < meetings.length; i++) {
    meetings[i] = new int[2];
    meetings[i][0] = a[2*i];
    meetings[i][1] = a[2*i+1];
}
Arrays.sort(meetings, (x,y) -> Integer.compare(x[1],y[1]));
int end = Integer.MIN_VALUE, count = 0;
for (int[] m : meetings) {
    if (§m[0] >= end§) { count++; end = m[1]; }
}
return count;`,
  ],
  [
    `let prev = 1, ways = 1;
for (let i = 2; i <= a; i++) {
  const next = §prev + ways§;
  prev = ways;
  ways = next;
}
return ways;`,
    `int prev = 1, ways = 1;
for (int i = 2; i <= a; i++) {
    int next = §prev + ways§;
    prev = ways;
    ways = next;
}
return ways;`,
  ],
  [
    `let older = 0, best = 0;
for (const value of a) {
  const next = §Math.max(best, older + value)§;
  older = best;
  best = next;
}
return best;`,
    `int older = 0, best = 0;
for (int value : a) {
    int next = §Math.max(best, older + value)§;
    older = best;
    best = next;
}
return best;`,
  ],
  [
    `const dp = Array(b+1).fill(b+1);
dp[0] = 0;
for (let i = 1; i <= b; i++) {
  for (const coin of a) {
    if (coin <= i) dp[i] = Math.min(dp[i], §dp[i-coin] + 1§);
  }
}
return dp[b] > b ? -1 : dp[b];`,
    `int[] dp = new int[b+1];
Arrays.fill(dp, b+1);
dp[0] = 0;
for (int i = 1; i <= b; i++) {
    for (int coin : a) {
        if (coin <= i) dp[i] = Math.min(dp[i], §dp[i-coin] + 1§);
    }
}
return dp[b] > b ? -1 : dp[b];`,
  ],
  [
    `const dp = Array.from({length:a.length+1}, () => Array(b.length+1));
for (let i = 0; i <= a.length; i++) dp[i][0] = i;
for (let j = 0; j <= b.length; j++) dp[0][j] = j;
for (let i = 1; i <= a.length; i++) {
  for (let j = 1; j <= b.length; j++) {
    dp[i][j] = a[i-1] === b[j-1] ? §dp[i-1][j-1]§
      : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
  }
}
return dp[a.length][b.length];`,
    `int[][] dp = new int[a.length()+1][];
for (int i = 0; i <= a.length(); i++) dp[i] = new int[b.length()+1];
for (int i = 0; i <= a.length(); i++) dp[i][0] = i;
for (int j = 0; j <= b.length(); j++) dp[0][j] = j;
for (int i = 1; i <= a.length(); i++) {
    for (int j = 1; j <= b.length(); j++) {
        dp[i][j] = a.charAt(i-1) == b.charAt(j-1) ? §dp[i-1][j-1]§
            : 1 + Math.min(dp[i-1][j], Math.min(dp[i][j-1], dp[i-1][j-1]));
    }
}
return dp[a.length()][b.length()];`,
  ],
]
function minHeap() {
  return `const heap = [];
function push(x) {
  let i = heap.length;
  while (i > 0) {
    const p = Math.floor((i-1)/2);
    if (heap[p] <= x) break;
    heap[i] = heap[p];
    i = p;
  }
  heap[i] = x;
}
function pop() {
  const root = heap[0], last = heap.pop();
  if (!heap.length) return root;
  let i = 0;
  while (2*i+1 < heap.length) {
    let j = 2*i+1;
    if (j+1 < heap.length && heap[j+1] < heap[j]) j++;
    if (heap[j] >= last) break;
    heap[i] = heap[j];
    i = j;
  }
  heap[i] = last;
  return root;
}`
}
