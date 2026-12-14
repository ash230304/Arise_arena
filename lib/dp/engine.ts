import type { Topic, Args } from './course.ts'
export function subsetPlan(id: string, a: number[], b = 0) {
  const total = a.reduce((sum, x) => sum + x, 0)
  const signed = id === 'target-sum'
  const diff = signed ? total - Math.abs(b) : total
  const reduced = signed || id === 'partition'
  const error = !reduced
    ? ''
    : diff < 0
      ? 'Target magnitude exceeds the sum of all items.'
      : diff % 2
        ? signed
          ? 'Total and target have different parity.'
          : 'An odd total cannot split evenly.'
        : ''
  return { count: signed || id === 'count-subsets', target: reduced ? diff / 2 : b, total, error }
}
export function limits({ id }: Topic) {
  switch (id) {
    case 'factorial':
    case 'fib':
    case 'stairs':
      return 'n from 0 to 12'
    case 'paths':
    case 'path-cost':
      return '1–6 rows and columns, values 0–99 or −1 for a wall'
    case 'cherry':
      return '1–5 rows, 1–4 columns, values 0–99'
    case 'bag':
    case 'unbounded':
      return '0–8 matching weights (1–99) and values (0–99), capacity 0–15'
    case 'coins':
    case 'ways':
    case 'ordered':
      return '0–8 distinct denominations 1–99, amount 0–15'
    case 'lcs':
    case 'edit':
    case 'pal':
      return '0–10 ASCII letters per word, case sensitive'
    case 'matrix':
      return '2–10 dimensions, each 1–99'
    case 'jobs':
      return '0–8 jobs, matching arrays, sorted starts < ends per job, values 0–99'
    case 'digit':
      return 'n from 0 to 999999'
    case 'heads':
      return '0–6 percentages 0–100, k from 0 to 6'
    case 'mask':
      return 'n from 1 to 5, n² costs 0–99'
    case 'dag':
      return '1–9 vertices, up to 16 forward edges, zero-based pairs'
    case 'jump':
      return '1–10 scores from −99 to 99, k from 1 to 10'
    case 'lis':
      return '0–10 values from −99 to 999'
    case 'subset':
    case 'count-subsets':
      return '0–8 values from 0 to 99, target 0–15'
    case 'partition':
    case 'target-sum':
      return (
        '0–8 nonnegative integers totaling at most 30' +
        (id === 'target-sum' ? ', target −30 to 30' : '')
      )
    case 'stock-k':
      return '0–10 prices from 0 to 99, k from 0 to 4'
    case 'cooldown':
      return '0–10 prices from 0 to 99'
    case 'stock':
      return '0–10 prices and fee from 0 to 99'
    case 'frog':
    case 'game':
    case 'tree':
      return '1–10 values from 0 to 99'
    default:
      return '0–10 values from 0 to 99'
  }
}
export function parse(p: Topic, raw: string): Args {
  if (raw.length > 600) throw Error('Input too long.')
  let args
  try {
    args = JSON.parse(raw)
  } catch {
    throw Error('Use a JSON argument list like ' + JSON.stringify(p.examples[0]))
  }
  function fail(): never {
    throw Error('Expected ' + p.sig + '. ' + limits(p) + '.')
  }
  if (!Array.isArray(args) || args.length !== p.names.length) fail()
  const { id } = p
  const num = (v: number, l = 0, h = 99) => Number.isInteger(v) && v >= l && v <= h
  args.forEach((x, i) => {
    const sample = p.examples[0][i]
    if (Array.isArray(sample)) {
      if (
        !Array.isArray(x) ||
        x.length > 36 ||
        !x.every((v) =>
          num(
            v,
            id === 'lis' || id === 'jump' ? -99 : ['paths', 'path-cost'].includes(id) ? -1 : 0,
            id === 'heads' ? 100 : id === 'lis' ? 999 : 99,
          ),
        )
      )
        fail()
    } else if (typeof sample === 'string') {
      if (typeof x !== 'string' || !/^[a-zA-Z]{0,10}$/.test(x)) fail()
    } else if (!num(x, id === 'target-sum' ? -30 : 0, id === 'digit' ? 999999 : 99)) fail()
  })
  const [a, b, c] = args as [number[], number, number]
  const n = a?.length
  switch (id) {
    case 'factorial':
    case 'fib':
    case 'stairs':
      if (args[0] > 12) fail()
      break
    case 'paths':
    case 'path-cost':
    case 'cherry':
      if (!n || !num(b, 1, id === 'cherry' ? 4 : 6) || n % b || n / b > (id === 'cherry' ? 5 : 6)) fail()
      break
    case 'bag':
    case 'unbounded':
      if (n > 8 || a.includes(0) || args[1].length !== n || c > 15) fail()
      break
    case 'coins':
    case 'ways':
    case 'ordered':
      if (n > 8 || a.includes(0) || new Set(a).size !== n || b > 15) fail()
      break
    case 'subset':
    case 'count-subsets':
      if (n > 8 || b > 15) fail()
      break
    case 'target-sum':
    case 'partition':
      if (n > 8 || a.reduce((sum, x) => sum + x, 0) > 30 || (id === 'target-sum' && b > 30)) fail()
      break
    case 'stock-k':
      if (n > 10 || b > 4) fail()
      break
    case 'matrix':
      if (n < 2 || n > 10 || a.includes(0)) fail()
      break
    case 'jobs':
      if (
        n > 8 ||
        args[1].length !== n ||
        args[2].length !== n ||
        a.some((v, i) => v >= args[1][i] || v < a[i - 1])
      )
        fail()
      break
    case 'heads':
      if (n > 6 || b > 6) fail()
      break
    case 'mask':
      if (!b || n !== b * b || b > 5) fail()
      break
    case 'dag':
      if (!num(b, 1, 9) || n > 32 || n % 2 || a.some((v, i) => v >= b || (!(i % 2) && v >= a[i + 1])))
        fail()
      break
    default:
      if (
        n > 10 ||
        (!n && ['jump', 'game', 'tree', 'frog'].includes(id)) ||
        (id === 'jump' && !num(b, 1, 10))
      )
        fail()
  }
  return args
}
export type Cell = {
  r: number
  c: number
  z: number
  value: number
  expr: string
  deps: number[]
  chosen: number[]
  label: string
}
export const fmt = (n: number) => (Number.isFinite(n) ? String(n) : '∞')
export function run(p: Topic, input: Args, diagonal = false) {
  const args = parse(p, JSON.stringify(input))
  const { id } = p
  const cells: Cell[] = []
  const index = new Map<string, number>()
  let layer = 0
  function ref(r: number, c = 0, z = layer) {
    return index.get([r, c, z].join()) ?? -1
  }
  const val = (i: number) => (i < 0 ? 0 : cells[i].value)
  function write(
    r: number,
    c: number,
    value: number,
    expr: string,
    deps: number[] = [],
    chosen: number[] = [],
    label = '',
  ) {
    const i = cells.length
    index.set([r, c, layer].join(), i)
    cells.push({
      r,
      c,
      z: layer,
      value,
      expr,
      deps: [...new Set(deps.filter((j) => j >= 0))],
      chosen: chosen.filter((j) => j >= 0),
      label: label || 'D[' + (id === 'cherry' ? layer + ',' : '') + (r + ',' + c) + ']',
    })
    return i
  }
  type Option = [number, number[], string]
  function choose(r: number, c: number, options: Option[], min = false, label = '') {
    const winner = options.reduce((a, b) => ((min ? b[0] < a[0] : b[0] > a[0]) ? b : a))
    return write(
      r,
      c,
      winner[0],
      (min ? 'min' : 'max') +
        '(' +
        options.map((o) => o[2] + ' = ' + fmt(o[0])).join(', ') +
        ') → ' +
        winner[2],
      options.flatMap((o) => o[1]),
      winner[1],
      label,
    )
  }
  const list = (n: number) => Array.from({ length: n }, (_, i) => i)
  const [a, b, c] = args as [number[], number, number]
  const x = String(args[0]),
    y = String(args[1])
  const n = a.length
  const one = (i: number, v: number, e: string, d: number[] = []) =>
    write(0, i, v, e, d, d, 'D[' + i + ']')
  const at = (i: number) => ref(0, i)
  let root = -1,
    extra = '',
    answer: number | undefined
  switch (id) {
    case 'factorial':
    case 'fib':
    case 'stairs':
      for (let i = 0; i <= Number(args[0]); i++) {
        const u = at(i - 1),
          v = at(i - 2)
        if (!i) one(i, id === 'fib' ? 0 : 1, p.base)
        else if (id === 'factorial') one(i, i * val(u), i + ' × ' + val(u), [u])
        else if (i === 1) one(i, 1, p.base)
        else one(i, val(u) + val(v), val(u) + ' + ' + val(v), [u, v])
      }
      break
    case 'frog':
    case 'jump':
      one(0, id === 'frog' ? 0 : a[0], p.base)
      for (let i = 1; i < n; i++)
        choose(
          0,
          i,
          list(Math.min(i, id === 'frog' ? 2 : b)).map((k) => {
            const j = i - k - 1,
              cost = id === 'frog' ? Math.abs(a[i] - a[j]) : a[i]
            return [val(at(j)) + cost, [at(j)], 'from ' + j + ' via ' + val(at(j)) + ' + (' + cost + ')']
          }),
          id === 'frog',
          'D[' + i + ']',
        )
      break
    case 'houses':
      one(0, 0, p.base)
      a.forEach((v, i) =>
        choose(
          0,
          i + 1,
          [
            [val(at(i)), [at(i)], 'skip'],
            [v + val(at(i - 1)), [at(i - 1)], 'take ' + v + ' + ' + val(at(i - 1))],
          ],
          false,
          'D[' + (i + 1) + ']',
        ),
      )
      break
    case 'paths':
    case 'path-cost': {
      const min = id === 'path-cost'
      a.forEach((v, i) => {
        const r = Math.floor(i / b),
          j = i % b
        if (v === -1) write(r, j, min ? Infinity : 0, 'Blocked')
        else if (!i) write(0, 0, min ? v : 1, 'Starting square')
        else {
          const d = [ref(r - 1, j), ref(r, j - 1), diagonal ? ref(r - 1, j - 1) : -1].filter(
            (k) => k >= 0,
          )
          if (min)
            choose(
              r,
              j,
              d.map((k) => [v + val(k), [k], v + ' + ' + fmt(val(k))]),
              true,
            )
          else
            write(
              r,
              j,
              d.reduce((s, k) => s + val(k), 0),
              d.map(val).join(' + '),
              d,
              d.filter((k) => val(k) > 0).slice(0, 1),
            )
        }
      })
      break
    }
    case 'cherry':
      for (layer = n / b - 1; layer >= 0; layer--) {
        for (let i = 0; i < b; i++)
          for (let j = 0; j < b; j++) {
            const gain = a[layer * b + i] + (i === j ? 0 : a[layer * b + j])
            const options: Option[] = []
            for (let u = i - 1; u <= i + 1; u++)
              for (let v = j - 1; v <= j + 1; v++) {
                const k = ref(u, v, layer + 1)
                if (k >= 0)
                  options.push([gain + val(k), [k], u + ',' + v + ' → ' + gain + ' + ' + val(k)])
              }
            if (options.length) choose(i, j, options)
            else write(i, j, gain, i === j ? 'Shared cell' : 'Last row')
          }
      }
      root = ref(0, b - 1, 0)
      break
    case 'bag':
    case 'unbounded': {
      const values = args[1] as number[]
      for (let i = 0; i <= n; i++)
        for (let j = 0; j <= c; j++) {
          const skip = ref(i - 1, j),
            take = ref(id === 'bag' ? i - 1 : i, j - a[i - 1])
          if (!i || !j) write(i, j, 0, p.base)
          else if (take < 0) write(i, j, val(skip), 'Too heavy', [skip], [skip])
          else
            choose(i, j, [
              [val(skip), [skip], 'skip'],
              [values[i - 1] + val(take), [take], 'take item ' + i],
            ])
        }
      break
    }
    case 'coins':
    case 'ordered':
      one(0, id === 'coins' ? 0 : 1, p.base)
      for (let j = 1; j <= b; j++) {
        const d = a.filter((v) => v <= j).map((v) => at(j - v))
        if (id === 'ordered')
          one(
            j,
            d.reduce((s, k) => s + val(k), 0),
            d.map(val).join(' + ') || 'No fitting coin',
            d,
          )
        else if (!d.length) one(j, Infinity, 'No fitting coin')
        else
          choose(
            0,
            j,
            d.map((k) => [1 + val(k), [k], 'coin ' + (j - k)]),
            true,
            'D[' + j + ']',
          )
      }
      break
    case 'ways':
      for (let i = 0; i <= n; i++)
        for (let j = 0; j <= b; j++) {
          const d = [ref(i - 1, j), ref(i, j - a[i - 1])].filter((k) => k >= 0)
          write(
            i,
            j,
            !j ? 1 : d.reduce((s, k) => s + val(k), 0),
            !j || !i ? p.base : d.map(val).join(' + '),
            !j ? [] : d,
          )
        }
      break
    case 'lcs':
    case 'edit': {
      const edit = id === 'edit'
      for (let i = 0; i <= x.length; i++)
        for (let j = 0; j <= y.length; j++) {
          const diag = ref(i - 1, j - 1),
            u = ref(i - 1, j),
            l = ref(i, j - 1)
          if (!i || !j) write(i, j, edit ? i + j : 0, p.base)
          else if (x[i - 1] === y[j - 1])
            write(
              i,
              j,
              val(diag) + (edit ? 0 : 1),
              'Match ' + x[i - 1] + ' → diagonal ' + (edit ? '' : '+ 1'),
              [diag],
              [diag],
            )
          else if (edit)
            choose(
              i,
              j,
              [
                [1 + val(u), [u], 'delete'],
                [1 + val(l), [l], 'insert'],
                [1 + val(diag), [diag], 'replace'],
              ],
              true,
            )
          else
            choose(i, j, [
              [val(u), [u], 'skip ' + x[i - 1]],
              [val(l), [l], 'skip ' + y[j - 1]],
            ])
        }
      break
    }
    case 'lis': {
      const tails: number[] = []
      for (let i = 0; i < n; i++) {
        let l = 0,
          r = tails.length
        const probes: number[] = []
        while (l < r) {
          const m = (l + r) >> 1
          probes.push(m)
          if (tails[m] < a[i]) l = m + 1
          else r = m
        }
        tails[l] = a[i]
        choose(
          0,
          i,
          [
            [1, [], 'start'],
            ...list(i)
              .filter((j) => a[j] < a[i])
              .map((j): Option => [1 + val(at(j)), [at(j)], 'extend ' + j]),
          ],
          false,
          'End ' + i,
        )
        cells[i].expr += ' · probes [' + probes + '] → tails [' + tails + ']'
        if (root < 0 || val(i) > val(root)) root = i
      }
      extra = 'Tails [' + tails + '] · length ' + tails.length
      if (!n) one(0, 0, 'Empty sequence')
      break
    }
    case 'pal':
    case 'game':
      if (!n) one(0, 0, 'Empty string')
      for (let g = 0; g < n; g++)
        for (let i = 0; i + g < n; i++) {
          const j = i + g,
            l = ref(i + 1, j),
            r = ref(i, j - 1),
            inner = ref(i + 1, j - 1)
          if (!g) write(i, j, id === 'game' ? a[i] : 1, p.base)
          else if (id === 'game')
            choose(i, j, [
              [a[i] - val(l), [l], 'left'],
              [a[j] - val(r), [r], 'right'],
            ])
          else if (x[i] === x[j])
            write(i, j, 2 + val(inner), 'Wrap ' + x[i] + ' around ' + val(inner), [inner], [inner])
          else
            choose(i, j, [
              [val(l), [l], 'drop left'],
              [val(r), [r], 'drop right'],
            ])
        }
      break
    case 'subset':
    case 'count-subsets':
    case 'partition':
    case 'target-sum': {
      const plan = subsetPlan(id, a, b)
      if (plan.error) {
        write(0, 0, 0, plan.error, [], [], 'Feasibility check')
        extra = plan.error
        break
      }
      const { target, count } = plan
      for (let i = 0; i <= n; i++)
        for (let s = 0; s <= target; s++) {
          if (!i) {
            write(i, s, Number(s === 0), s === 0 ? 'One empty subset' : 'No items to make ' + s)
            continue
          }
          const x = a[i - 1],
            skip = ref(i - 1, s),
            take = ref(i - 1, s - x)
          const value = count ? val(skip) + val(take) : Number(!!(val(skip) || val(take)))
          const choice = val(skip) ? skip : take
          const expr =
            'Skip #' +
            i +
            ' = ' +
            val(skip) +
            (take < 0
              ? ' · ' + x + ' exceeds ' + s
              : (count ? ' + ' : ' OR ') +
                'take #' +
                i +
                ' = ' +
                val(take) +
                (x === 0 ? ' · same cell, two choices' : ''))
          write(i, s, value, expr, [skip, take], value ? [choice] : [])
        }
      if (!val(cells.length - 1)) extra = 'No subset reaches ' + target
      else {
        const selected: number[] = []
        for (let i = cells.length - 1; cells[i].r; i = cells[i].chosen[0]) {
          if (cells[i].c !== cells[cells[i].chosen[0]].c) selected.unshift(cells[i].r)
        }
        extra =
          id === 'target-sum'
            ? 'One assignment · ' +
              (a.map((v, i) => (selected.includes(i + 1) === b >= 0 ? '−' : '+') + v).join(' ') ||
                'empty')
            : 'One solution · indices [' + selected + '] (1-based) sum to ' + target
      }
      break
    }
    case 'stock-k':
      for (let i = 0; i <= n; i++)
        for (let t = 0; t <= b; t++) {
          if (!t || i < 2) {
            write(i, t, 0, !t ? 'No sales allowed' : 'Need two days to trade')
            continue
          }
          const last = ref(i - 1, t)
          const options: Option[] = [[val(last), [last], 'skip']]
          for (let j = 1; j < i; j++) {
            const prior = ref(j - 1, t - 1)
            options.push([val(prior) - a[j - 1] + a[i - 1], [prior], 'buy day ' + j + ', sell day ' + i])
          }
          choose(i, t, options)
        }
      break
    case 'cooldown': {
      let ready = write(0, 0, 0, 'Start empty', [], [], 'Ready before day 1'),
        hold = -1,
        sold = -1
      a.forEach((price, day) => {
        const i = day + 1
        const rest: Option[] = [[val(ready), [ready], 'skip']]
        if (sold >= 0) rest.push([val(sold), [sold], 'rest after sale'])
        const own: Option[] = [[val(ready) - price, [ready], 'buy at ' + price]]
        if (hold >= 0) own.push([val(hold), [hold], 'hold'])
        const oldHold = hold
        ready = choose(i, 0, rest, false, 'Ready · day ' + i)
        hold = choose(i, 1, own, false, 'Holding · day ' + i)
        if (oldHold >= 0)
          sold = write(
            i,
            2,
            val(oldHold) + price,
            'Sell at ' + price,
            [oldHold],
            [oldHold],
            'Sold · day ' + i,
          )
      })
      root = sold >= 0 && val(sold) > val(ready) ? sold : ready
      extra = 'Finish empty · ready ' + val(ready) + ' · sold ' + (sold < 0 ? 'unreachable' : val(sold))
      break
    }
    case 'stock':
      if (!n) one(0, 0, 'No trading days')
      a.forEach((v, i) => {
        const cash = ref(i - 1, 0),
          hold = ref(i - 1, 1)
        if (!i) {
          write(0, 0, 0, 'Skip')
          write(0, 1, -v, 'Buy')
        } else {
          choose(i, 0, [
            [val(cash), [cash], 'skip'],
            [val(hold) + v - b, [hold], 'sell'],
          ])
          choose(i, 1, [
            [val(hold), [hold], 'hold'],
            [val(cash) - v, [cash], 'buy'],
          ])
        }
      })
      root = ref(Math.max(0, n - 1), 0)
      break
    case 'matrix':
    case 'burst': {
      const burst = id === 'burst',
        d = burst ? [1, ...a, 1] : a,
        size = burst ? n + 2 : n - 1
      for (let g = burst ? 1 : 0; g < size; g++)
        for (let i = 0; i + g < size; i++) {
          const j = i + g
          if (g === (burst ? 1 : 0)) {
            write(i, j, 0, p.base)
            continue
          }
          const options: Option[] = []
          for (let k = i + (burst ? 1 : 0); k < j; k++) {
            const l = ref(i, k),
              r = ref(burst ? k : k + 1, j)
            const product = d[i] * d[burst ? k : k + 1] * d[burst ? j : j + 1]
            options.push([val(l) + val(r) + product, [l, r], (burst ? 'last ' : 'split ') + k])
          }
          choose(i, j, options, !burst)
        }
      break
    }
    case 'jobs': {
      const ends = args[1] as number[],
        profits = args[2] as number[]
      one(n, 0, p.base)
      for (let i = n - 1; i >= 0; i--) {
        let l = i + 1,
          r = n
        const probes = []
        while (l < r) {
          const m = (l + r) >> 1
          probes.push(m)
          if (a[m] < ends[i]) l = m + 1
          else r = m
        }
        choose(
          0,
          i,
          [
            [val(at(i + 1)), [at(i + 1)], 'skip'],
            [profits[i] + val(at(l)), [at(l)], 'take → ' + l + ' via [' + probes + ']'],
          ],
          false,
          'Job ' + i,
        )
      }
      break
    }
    case 'tree':
      for (let i = n - 1; i >= 0; i--) {
        const kids = [2 * i + 1, 2 * i + 2].filter((k) => k < n)
        const free = kids.map((k) => ref(k, 0)),
          blocked = kids.map((k) => ref(k, 1))
        const skip = free.reduce((s, k) => s + val(k), 0)
        write(i, 1, skip, 'Parent taken → skip', free, free)
        choose(i, 0, [
          [skip, free, 'skip'],
          [blocked.reduce((s, k) => s + val(k), a[i]), blocked, 'take'],
        ])
      }
      break
    case 'dag':
      for (let i = b - 1; i >= 0; i--) {
        const d = a.flatMap((v, j) => (j % 2 === 0 && v === i ? [at(a[j + 1])] : []))
        if (!d.length) one(i, 0, 'Sink')
        else
          choose(
            0,
            i,
            d.map((k) => [1 + val(k), [k], 'to ' + cells[k].c]),
            false,
            'Vertex ' + i,
          )
      }
      break
    case 'mask':
      for (let m = (1 << b) - 1; m >= 0; m--) {
        const bits = m.toString(2).padStart(b, '0'),
          worker = bits.replaceAll('0', '').length
        const d: Option[] = []
        for (let j = 0; j < b; j++)
          if (!(m & (1 << j))) {
            const k = at(m | (1 << j))
            d.push([a[worker * b + j] + val(k), [k], 'job ' + j])
          }
        if (!d.length) one(m, 0, p.base)
        else choose(0, m, d, true, bits)
      }
      break
    case 'digit':
      for (let i = x.length; i >= 0; i--)
        for (let t = 0; t <= 1; t++) {
          if (i === x.length) {
            write(i, t, 1, p.base)
            continue
          }
          const cap = t ? Number(x[i]) : 9
          const d = list(cap + 1)
            .filter((j) => j !== 7)
            .map((j) => ref(i + 1, Number(t && j === cap)))
          write(
            i,
            t,
            d.reduce((s, k) => s + val(k), 0),
            'digits 0…' + cap + ' except 7 → ' + d.map(val).join(' + '),
            d,
          )
        }
      break
    case 'heads':
      for (let i = 0; i <= n; i++)
        for (let j = 0; j <= b; j++) {
          const l = ref(i - 1, j),
            r = ref(i - 1, j - 1)
          const v = !i ? Number(!j) : val(l) * (100 - a[i - 1]) + val(r) * a[i - 1]
          write(
            i,
            j,
            v,
            !i
              ? p.base
              : val(l) +
                  ' × ' +
                  (100 - a[i - 1]) +
                  ' + ' +
                  val(r) +
                  ' × ' +
                  a[i - 1] +
                  ' · mass ' +
                  (v / 100 ** i).toFixed(6),
            [l, r],
          )
        }
      answer = Number(
        (BigInt(cells.at(-1)!.value) * 1000000n + BigInt(100 ** n) / 2n) / BigInt(100 ** n),
      )
      extra = 'Cells store exact numerators over 100ʳ. Return rounded millionths.'
      break
    default:
      throw Error('Unknown problem')
  }
  if (root < 0) root = cells.length - 1
  const path = new Set<number>()
  function recover(i: number) {
    if (path.has(i)) return
    path.add(i)
    cells[i].chosen.forEach(recover)
  }
  if (Number.isFinite(val(root)) && (id !== 'paths' || val(root) > 0)) recover(root)
  if (id === 'lcs')
    extra =
      'Subsequence “' +
      [...path]
        .reverse()
        .map((i) => {
          const { r, c } = cells[i]
          return r && c && x[r - 1] === y[c - 1] ? x[r - 1] : ''
        })
        .join('') +
      '”'
  if (id === 'lis' && n) extra += ' · chain [' + [...path].reverse().map((i) => a[i]) + ']'
  if (id === 'houses')
    extra =
      'Take house numbers ' +
      ([...path]
        .reverse()
        .filter((i) => cells[i].expr.includes('→ take'))
        .join(', ') || 'none')
  return { cells, root, answer: answer ?? (Number.isFinite(val(root)) ? val(root) : -1), path, extra }
}
export type Trace = ReturnType<typeof run>
