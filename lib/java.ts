import { solutions } from './extra-code.ts'
import type { Problem, Case } from './catalog'
const bodies = [
  `int best = a[0];
for (int x : a) best = §Math.max(best, x)§;
return best;`,
  `int first = Integer.MIN_VALUE, second = first;
for (int x : a) {
    if (x > first) { second = first; first = x; }
    else if (§x < first && x > second§) second = x;
}
return second == Integer.MIN_VALUE ? -1 : second;`,
  `int l = 0, r = a.length - 1;
while (§l < r§) {
    int temp = a[l];
    a[l++] = a[r];
    a[r--] = temp;
}
return a;`,
  `int w = 0;
for (int x : a) if (§x != 0§) a[w++] = x;
while (w < a.length) a[w++] = 0;
return a;`,
  `int w = 0;
for (int x : a) {
    if (w == 0 || §x != a[w - 1]§) a[w++] = x;
}
return Arrays.copyOf(a, w);`,
  `int answer = §a.length§;
for (int i = 0; i < a.length; i++) answer ^= i ^ a[i];
return answer;`,
  `Map<Integer, Integer> seen = new HashMap<>();
for (int i = 0; i < a.length; i++) {
    int need = §k - a[i]§;
    if (seen.containsKey(need)) return new int[]{seen.get(need), i};
    seen.put(a[i], i);
}
return new int[0];`,
  `int end = a[0], best = end;
for (int i = 1; i < a.length; i++) {
    end = §Math.max(a[i], end + a[i])§;
    best = Math.max(best, end);
}
return best;`,
  `int low = Integer.MAX_VALUE, gain = 0;
for (int price : a) {
    low = Math.min(low, price);
    gain = Math.max(gain, §price - low§);
}
return gain;`,
  `int[] out = new int[a.length];
for (int i = 0; i < a.length; i++) out[§(i + k) % a.length§] = a[i];
return out;`,
  `s = s.replaceAll("[^a-zA-Z0-9]", "").toLowerCase(Locale.ROOT);
for (int i = 0; i < s.length()/2; i++) {
    if (s.charAt(i) != s.charAt(§s.length() - 1 - i§)) return false;
}
return true;`,
  `int[] count = new int[26];
for (char c : s.toCharArray()) count[c - 'a']++;
for (char c : t.toCharArray()) §count[c - 'a']--§;
for (int x : count) if (x != 0) return false;
return true;`,
  `if (a.length == 0) return "";
String p = a[0];
for (String word : a) {
    while (§!word.startsWith(p)§) p = p.substring(0, p.length() - 1);
}
return p;`,
  `List<String> words = Arrays.asList(s.trim().split(" +"));
§Collections.reverse(words)§;
return String.join(" ", words);`,
  `int[] after = new int[128];
int start = 0, best = 0;
for (int i = 0; i < s.length(); i++) {
    char c = s.charAt(i);
    start = §Math.max(start, after[c])§;
    after[c] = i + 1;
    best = Math.max(best, i - start + 1);
}
return best;`,
  `Node prev = null;
while (head != null) {
    Node next = head.next;
    §head.next = prev§;
    prev = head;
    head = next;
}
return prev;`,
  `Node slow = head, fast = head;
while (§fast != null && fast.next != null§) {
    slow = slow.next;
    fast = fast.next.next;
}
return slow;`,
  `Node slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (§slow == fast§) return true;
}
return false;`,
  `Node dummy = new Node(0), tail = dummy;
while (a != null && b != null) {
    if (a.val <= b.val) { tail.next = a; a = a.next; }
    else { tail.next = b; b = b.next; }
    tail = tail.next;
}
tail.next = §a == null ? b : a§;
return dummy.next;`,
  `Node dummy = new Node(0);
dummy.next = head;
Node fast = dummy, slow = dummy;
while (k-- > 0) fast = fast.next;
while (fast.next != null) {
    slow = slow.next;
    fast = fast.next;
}
slow.next = §slow.next.next§;
return dummy.next;`,
  `Deque<Character> stack = new ArrayDeque<>();
for (char c : s.toCharArray()) {
    if (c == '(') stack.push(')');
    else if (c == '[') stack.push(']');
    else if (c == '{') stack.push('}');
    else if (§stack.isEmpty() || stack.pop() != c§) return false;
}
return stack.isEmpty();`,
  `Deque<Integer> stack = new ArrayDeque<>();
int[] out = new int[a.length];
for (int i = a.length - 1; i >= 0; i--) {
    while (!stack.isEmpty() && §stack.peek() <= a[i]§) stack.pop();
    out[i] = stack.isEmpty() ? -1 : stack.peek();
    stack.push(a[i]);
}
return out;`,
  `Deque<Integer> mins = new ArrayDeque<>();
int[] out = new int[a.length];
for (int i = 0; i < a.length; i++) {
    if (a[i] >= 0) mins.push(mins.isEmpty() ? a[i] : §Math.min(a[i], mins.peek())§);
    else if (!mins.isEmpty()) mins.pop();
    out[i] = mins.isEmpty() ? -1 : mins.peek();
}
return out;`,
  `int[] q = new int[k], out = new int[a.length];
int head = 0, size = 0;
for (int i = 0; i < a.length; i++) {
    if (a[i] == -1 && size > 0) { head = (head+1)%k; size--; }
    else if (a[i] >= 0 && size < k) {
        q[§(head + size) % k§] = a[i];
        size++;
    }
    out[i] = size == 0 ? -1 : q[head];
}
return out;`,
  `Deque<Integer> q = new ArrayDeque<>();
int[] out = new int[a.length - k + 1];
for (int i = 0; i < a.length; i++) {
    if (!q.isEmpty() && §q.peekFirst() <= i - k§) q.removeFirst();
    while (!q.isEmpty() && a[q.peekLast()] <= a[i]) q.removeLast();
    q.addLast(i);
    if (i >= k-1) out[i-k+1] = a[q.peekFirst()];
}
return out;`,
  `int l = 0, r = a.length - 1;
while (l <= r) {
    int m = l + (r-l)/2;
    if (a[m] == k) return m;
    if (a[m] < k) l = §m + 1§;
    else r = m - 1;
}
return -1;`,
  `int first = bound(a, k);
if (first == a.length || a[first] != k) return new int[]{-1,-1};
return new int[]{first, §bound(a, k+1)-1§};
}
static int bound(int[] a, int k) {
int l = 0, r = a.length;
while (l < r) {
    int m = (l+r)/2;
    if (a[m] < k) l = m+1;
    else r = m;
}
return l;`,
  `int l = 0, r = a.length - 1;
while (l <= r) {
    int m = (l+r)/2;
    if (a[m] == k) return m;
    if (a[l] <= a[m]) {
        if (§a[l] <= k && k < a[m]§) r = m-1;
        else l = m+1;
    } else if (a[m] < k && k <= a[r]) l = m+1;
    else r = m-1;
}
return -1;`,
  `if (a.length < 2) return a;
int mid = a.length / 2;
int[] l = solve(Arrays.copyOfRange(a, 0, mid));
int[] r = solve(Arrays.copyOfRange(a, mid, a.length));
int i = 0, j = 0;
for (int k = 0; k < a.length; k++) {
    if (j == r.length || (§i < l.length && l[i] <= r[j]§)) a[k] = l[i++];
    else a[k] = r[j++];
}
return a;`,
  `sort(a, 0, a.length-1);
return a;
}
static void sort(int[] a, int l, int r) {
if (l >= r) return;
int p = l;
for (int j = l; j < r; j++) {
    if (a[j] < a[r]) {
        int x = a[p]; a[p++] = a[j]; a[j] = x;
    }
}
int x = a[p]; a[p] = a[r]; a[r] = x;
sort(a, l, §p-1§);
sort(a, p+1, r);`,
  ...solutions.map((s) => s[1]),
]
export function java(p: Problem, mode = 'full') {
  const body =
    mode === 'blank'
      ? '// Write your solution'
      : mode === 'fill'
        ? bodies[p.i].replace(/§[^§]+§/, '___')
        : bodies[p.i].replaceAll('§', '')
  return (
    'static ' +
    p.sig +
    ' {\n    ' +
    body.replaceAll('\n', '\n    ').replaceAll('\n    }\n    static', '\n}\nstatic') +
    '\n}'
  )
}
export function stdin(cases: Case[]) {
  return (
    cases.map(([args]) => args.map((v) => (Array.isArray(v) ? v.join(',') : v)).join('|')).join('\n') +
    '\n'
  )
}
export function harness(p: Pick<Problem, 'i' | 'sig'>, code: string, browser = false) {
  const args =
    p.i === 17
      ? 'list(x[0], Integer.parseInt(x[1]))'
      : p.sig
          .split('(')[1]
          .split(', ')
          .map((s, i) => {
            const v = 'x[' + i + ']'
            return s.startsWith('int[]')
              ? 'nums(' + v + ')'
              : s.startsWith('Node')
                ? 'list(' + v + ',-1)'
                : s.startsWith('String[]')
                  ? v + '.isEmpty()?new String[0]:' + v + '.split(",",-1)'
                  : s.startsWith('String')
                    ? v
                    : 'Integer.parseInt(' + v + ')'
          })
          .join(',')
  return `import java.util.*;
import java.io.*;
public class Main {
static class Node { int val; Node next; Node(int v){ val=v; } }
static int[] nums(String s){ return s.isEmpty()?new int[0]:Arrays.stream(s.split(",")).mapToInt(Integer::parseInt).toArray(); }
static Node list(String s,int pos){
 Node d=new Node(0), t=d, cycle=null;
 for(int v:nums(s)){ t.next=new Node(v); t=t.next; if(pos--==0) cycle=t; }
 t.next=cycle; return d.next;
}
${code}
public static void main(String[] args) throws Exception {
 BufferedReader in=new BufferedReader(${browser ? 'new StringReader(args[0])' : 'new InputStreamReader(System.in)'});
 String line;
 while((line=in.readLine())!=null){
 String[] x=line.split("[|]",-1);
 Object out=solve(${args});
 if(out instanceof int[]) out=Arrays.toString((int[])out).replace(" ","");
 ${p.sig.startsWith('Node') ? 'List<Integer> vals=new ArrayList<>(); while(out!=null){ Node n=(Node)out; vals.add(n.val); out=n.next; } out=vals.toString().replace(" ","");' : ''}
 System.out.println("="+out);
 }
}
}`
}
