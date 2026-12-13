import type { SyntaxNode } from '@lezer/common'
import { parser as java } from '@lezer/java'
import { parser as javascript } from '@lezer/javascript'

export const limit = 150
export type Site = {
  line: number
  column: number
  endColumn: number
  text: string
  names: string[]
  depth: number
}
export type Frame = { site: Site; values: string[] }
function children(node: SyntaxNode) {
  const list: SyntaxNode[] = []
  for (let n = node.firstChild; n; n = n.nextSibling) list.push(n)
  return list
}

// Record statements in the sandbox, keeping source positions relative to the untouched draft.
export function instrument(code: string, js: boolean) {
  if (code.length > 30000) throw Error('Code exceeds 30,000 characters.')
  if (code.includes('__aaTrace'))
    throw Error('Rename identifiers containing __aaTrace before debugging.')
  const prefix = js ? '' : 'class Main {\n'
  const source = prefix + code + (js ? '' : '\n}')
  const tree = (js ? javascript : java).parse(source)
  const edits = new Map<number, string>()
  const sites: Site[] = []
  const read = (n: SyntaxNode) => source.slice(n.from, n.to)
  function insert(at: number, text: string) {
    edits.set(at, (edits.get(at) || '') + text)
  }
  function declared(n: SyntaxNode): string[] {
    if (n.name === 'LocalVariableDeclaration')
      return n
        .getChildren('VariableDeclarator')
        .flatMap((d) => (d.getChild('AssignOp') ? d.getChildren('Definition').map(read) : []))
    if (n.name === 'FormalParameters')
      return n.getChildren('FormalParameter').flatMap((d) => d.getChildren('Definition').map(read))
    return n.getChildren(js ? 'VariableDefinition' : 'Definition').map(read)
  }
  function block(n: SyntaxNode, scope: string[], depth: number) {
    // Block-scoped JS bindings shadow the outer value even before initialization.
    const shadowed = js
      ? children(n)
          .filter((c) => c.name === 'VariableDeclaration' && c.firstChild?.name !== 'var')
          .flatMap(declared)
      : []
    const names = scope.filter((name) => !shadowed.includes(name))
    for (const child of children(n)) {
      if (child.name === 'Block') block(child, names, depth)
      else if (
        child.name.endsWith('Statement') ||
        ['VariableDeclaration', 'LocalVariableDeclaration'].includes(child.name)
      ) {
        statement(child, names, depth, false)
        if (child.name.endsWith('Declaration')) names.push(...declared(child))
      }
    }
  }
  function statement(n: SyntaxNode, scope: string[], depth: number, wrap: boolean) {
    const loop = /^(EnhancedFor|For|While|Do)Statement$/.test(n.name)
    const lineStart = source.lastIndexOf('\n', n.from - 1) + 1
    const text = read(n).split('\n')[0].slice(0, 160)
    const names = [...new Set(scope)].slice(-10)
    const id =
      sites.push({
        line: source.slice(prefix.length, n.from).split('\n').length,
        column: n.from - lineStart + 1,
        endColumn: n.from - lineStart + 1 + text.length,
        text,
        names,
        depth,
      }) - 1
    insert(
      n.from,
      (wrap ? '{' : '') +
        ';__aaTrace(' +
        id +
        ',' +
        (js ? '[' : 'new Object[]{') +
        names.join(',') +
        (js ? ']' : '}') +
        ');',
    )
    if (loop || n.name === 'IfStatement') {
      const inner = [...scope]
      for (const child of children(n)) {
        if (child.name.endsWith('Spec')) {
          inner.push(...declared(child))
          for (const d of children(child)) if (d.name.endsWith('Declaration')) inner.push(...declared(d))
        }
        if (child.name === 'Block') block(child, inner, depth + Number(loop))
        else if (child.name.endsWith('Statement')) statement(child, inner, depth + Number(loop), true)
      }
    }
    if (wrap) insert(n.to, '}')
  }
  tree.iterate({
    enter(n) {
      // Lezer marks member targets in valid JS destructuring swaps as recovery nodes.
      if (n.type.isError && !(js && n.node.parent?.name === 'MemberExpression'))
        throw Error(
          'Cannot trace this syntax near line ' +
            source.slice(prefix.length, n.from).split('\n').length +
            '. Use Run for diagnostics.',
        )
    },
  })
  tree.iterate({
    enter(n) {
      if (
        !['MethodDeclaration', 'FunctionDeclaration', 'FunctionExpression', 'ArrowFunction'].includes(
          n.name,
        )
      )
        return
      const body = n.node.getChild('Block')
      const params = n.node.getChild(js ? 'ParamList' : 'FormalParameters')
      if (body) block(body, declared(params ?? n.node), 0)
    },
  })
  if (!sites.length) throw Error('Write a function body with statements before starting a dry run.')
  let result = code
  for (const [at, value] of [...edits].sort((a, b) => b[0] - a[0])) {
    const i = at - prefix.length
    result = result.slice(0, i) + value + result.slice(i)
  }
  return { code: result + '\n' + (js ? jsHelper : javaHelper), sites }
}

const jsHelper = `
function __aaTrace(id,values){
 if(__aaTrace.count > ${limit})return;
 __aaTrace.count=(__aaTrace.count||0)+1;
 __aaTraceEmit(JSON.stringify([id,values.map(v=>{
  try {
   if(v instanceof Map || v instanceof Set)v=Array.from(v);
   if(Array.isArray(v)&&v.length>24)v=[...v.slice(0,24),'…'];
   return (typeof v==='number'||v===undefined?String(v):JSON.stringify(v)).slice(0,150);
  }catch{return '[object]'}
 })]));
}`
const javaHelper = `
static int __aaTraceCount;
static void __aaTrace(int id,Object[] values){
 if(__aaTraceCount++ > ${limit})return;
 StringBuilder line=new StringBuilder("@@aa").append(id);
 for(Object v:values){
  String s;
  if(v instanceof int[] a)s=Arrays.toString(Arrays.copyOf(a,Math.min(a.length,24)))+(a.length>24?"…":"");
  else if(v instanceof boolean[] a)s=Arrays.toString(Arrays.copyOf(a, Math.min(a.length,24)))+(a.length>24?"…":"");
  else if(v instanceof int[][] a){
   StringBuilder grid=new StringBuilder("[");
   for(int i=0;i<Math.min(6,a.length);i++){
    if(i>0)grid.append(", ");
    grid.append(a[i]==null?"null":Arrays.toString(Arrays.copyOf(a[i], Math.min(6,a[i].length))));
   }
   s=grid.append(a.length>6?", …]":"]").toString();
  }
  else if(v instanceof Object[] a)s=Arrays.toString(a);
  else if(v instanceof Node n){
   StringBuilder b=new StringBuilder();
   for(int j=0;j<10&&n!=null;j++,n=n.next)b.append(n.val).append(n.next==null?"":" -> ");
   s=b.toString()+(n==null?"":"...");
  }
  else s=String.valueOf(v);
  line.append((char)9).append(s.substring(0,Math.min(150,s.length())).replace((char)10,' ').replace((char)13,' ').replace((char)9,' '));
 }
 System.err.println(line);
}`
