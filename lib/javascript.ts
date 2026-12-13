import { solutions } from './extra-code.ts'
import type { Problem } from './catalog'
const bodies = [
  `let best = a[0];
for (const x of a) best = §Math.max(x, best)§;
return best;`,
  `let first = -Infinity, second = -Infinity;
for (const x of a) {
  if (x > first) [first, second] = [x, first];
  else if (§x < first && x > second§) second = x;
}
return second === -Infinity ? -1 : second;`,
  `let l = 0, r = a.length - 1;
while (§l < r§) {
  [a[l], a[r]] = [a[r], a[l]];
  l++;
  r--;
}
return a;`,
  `let w = 0;
for (const x of a) if (§x !== 0§) a[w++] = x;
while (w < a.length) a[w++] = 0;
return a;`,
  `let w = 0;
for (const x of a) {
  if (!w || §a[w-1] !== x§) a[w++] = x;
}
return a.slice(0, w);`,
  `let missing = §a.length§;
a.forEach((x,i) => missing ^= i ^ x);
return missing;`,
  `const seen = new Map();
for (let i = 0; i < a.length; i++) {
  const need = §b - a[i]§;
  if (seen.has(need)) return [seen.get(need), i];
  seen.set(a[i], i);
}
return [];`,
  `let best = a[0], end = a[0];
for (let i = 1; i < a.length; i++) {
  end = §Math.max(end + a[i], a[i])§;
  best = Math.max(best, end);
}
return best;`,
  `let low = Infinity, gain = 0;
for (const price of a) {
  low = Math.min(low, price);
  gain = Math.max(gain, §price - low§);
}
return gain;`,
  `const out = [];
a.forEach((x, i) => out[§(i + b) % a.length§] = x);
return out;`,
  `const s = a.toLowerCase().replace(/[^a-z0-9]/g, "");
for (let i = 0; i < s.length/2; i++) {
  if (s[i] !== s[§s.length-1-i§]) return false;
}
return true;`,
  `const counts = Array(26).fill(0);
for (const c of a) counts[c.charCodeAt(0)-97]++;
for (const c of b) §counts[c.charCodeAt(0)-97]--§;
return counts.every(n => n === 0);`,
  `let p = a[0] || "";
for (const word of a) {
  while (§!word.startsWith(p)§) p = p.slice(0,-1);
}
return p;`,
  `const words = a.trim().split(/ +/);
return §words.reverse()§.join(" ");`,
  `const after = new Map();
let start = 0, best = 0;
for (let i = 0; i < a.length; i++) {
  start = §Math.max(start, after.get(a[i]) || 0)§;
  after.set(a[i], i+1);
  best = Math.max(best, i-start+1);
}
return best;`,
  `let head = list(a), prev = null;
while (head) {
  const next = head.next;
  §head.next = prev§;
  prev = head;
  head = next;
}
return values(prev);`,
  `let slow = list(a), fast = slow;
while (§fast && fast.next§) {
  slow = slow.next;
  fast = fast.next.next;
}
return values(slow);`,
  `let slow = list(a,b), fast = slow;
while (fast && fast.next) {
  slow = slow.next;
  fast = fast.next.next;
  if (§fast === slow§) return true;
}
return false;`,
  `let x = list(a), y = list(b);
const dummy = {};
let tail = dummy;
while (x && y) {
  if (x.val <= y.val) { tail.next = x; x = x.next; }
  else { tail.next = y; y = y.next; }
  tail = tail.next;
}
tail.next = §x || y§;
return values(dummy.next);`,
  `const dummy = {next: list(a)};
let fast = dummy, slow = dummy;
while (b-- > 0) fast = fast.next;
while (fast.next) {
  fast = fast.next;
  slow = slow.next;
}
slow.next = §slow.next.next§;
return values(dummy.next);`,
  `const stack = [], pairs = {'(':')','[':']','{':'}'};
for (const c of a) {
  if (pairs[c]) stack.push(pairs[c]);
  else if (§stack.pop() !== c§) return false;
}
return stack.length === 0;`,
  `const stack = [], out = [];
for (let i = a.length-1; i >= 0; i--) {
  while (stack.length && §stack.at(-1) <= a[i]§) stack.pop();
  out[i] = stack.at(-1) ?? -1;
  stack.push(a[i]);
}
return out;`,
  `const mins = [];
return a.map(x => {
  if (x < 0) mins.pop();
  else mins.push(§Math.min(mins.at(-1) ?? Infinity, x)§);
  return mins.at(-1) ?? -1;
});`,
  `let head = 0, size = 0;
const q = Array(b);
return a.map(x => {
  if (x === -1 && size) { head = (head+1)%b; size--; }
  else if (x >= 0 && size < b) {
    q[§(head+size)%b§] = x;
    size++;
  }
  return size ? q[head] : -1;
});`,
  `const q = [], out = [];
let first = 0;
for (let i = 0; i < a.length; i++) {
  if (§q[first] <= i-b§) first++;
  while (q.length > first && a[q.at(-1)] <= a[i]) q.pop();
  q.push(i);
  if (i >= b-1) out.push(a[q[first]]);
}
return out;`,
  `let l = 0, r = a.length-1;
while (l <= r) {
  const mid = (l+r) >> 1;
  if (a[mid] === b) return mid;
  if (a[mid] < b) l = §mid+1§;
  else r = mid-1;
}
return -1;`,
  `function lower(x) {
  let l = 0, r = a.length;
  while (l < r) {
    const mid = (l+r) >> 1;
    if (a[mid] < x) l = mid+1;
    else r = mid;
  }
  return l;
}
const i = lower(b);
return a[i] === b ? [i, §lower(b+1)-1§] : [-1,-1];`,
  `let l = 0, r = a.length-1;
while (l <= r) {
  const m = (l+r) >> 1;
  if (a[m] === b) return m;
  if (a[l] <= a[m]) {
    if (§a[l] <= b && b < a[m]§) r = m-1;
    else l = m+1;
  } else if (a[m] < b && b <= a[r]) l = m+1;
  else r = m-1;
}
return -1;`,
  `if (a.length < 2) return a;
const m = a.length >> 1;
const l = solve(a.slice(0,m)), r = solve(a.slice(m));
let i = 0, j = 0;
for (let k = 0; k < a.length; k++) {
  a[k] = j === r.length || (§i < l.length && l[i] <= r[j]§)
    ? l[i++] : r[j++];
}
return a;`,
  `function sort(l,r) {
  if (l >= r) return;
  let p = l;
  for (let j = l; j < r; j++) {
    if (a[j] < a[r]) {
      [a[p], a[j]] = [a[j], a[p]];
      p++;
    }
  }
  [a[p], a[r]] = [a[r], a[p]];
  sort(l, §p-1§);
  sort(p+1, r);
}
sort(0, a.length-1);
return a;`,
  ...solutions.map((s) => s[0]),
]
const helpers = `
function list(a, pos = -1) {
  const nodes = a.map(val => ({val, next:null}));
  nodes.forEach((n,i) => n.next = nodes[i+1] || nodes[pos] || null);
  return nodes[0] || null;
}
function values(node) {
  const out = [];
  for (; node; node = node.next) out.push(node.val);
  return out;
}`
export function javascript(p: Problem, mode = 'full') {
  const body =
    mode === 'blank'
      ? '// Write your solution'
      : mode === 'fill'
        ? bodies[p.i].replace(/§[^§]+§/, '___')
        : bodies[p.i].replaceAll('§', '')
  return (
    'function solve(' +
    (p.cases[0][0].length === 1 ? 'a' : 'a, b') +
    ') {\n  ' +
    body.replaceAll('\n', '\n  ') +
    '\n}' +
    (p.topic === 'Linked Lists' ? helpers : '')
  )
}
