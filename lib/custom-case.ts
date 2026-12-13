import type { Case, Problem } from './catalog'
export function customCase(p: Problem, value: unknown): Case {
  const bad = (message: string): never => {
    throw Error(message + ' Example: ' + JSON.stringify(p.cases[0]))
  }
  if (!Array.isArray(value) || value.length !== 2 || !Array.isArray(value[0]))
    return bad('Use [arguments, expected output].')
  const [args, expected] = value
  const [example, out] = p.cases[0]
  const int = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && Math.abs(v) <= 10000
  const str = (v: unknown) =>
    typeof v === 'string' && v.length <= 500 && /^[ -~]*$/.test(v) && !v.includes('|')
  if (args.length !== example.length) return bad('Check the number of arguments.')
  for (const [i, v] of args.entries()) {
    const hint = example[i]
    if (Array.isArray(hint)) {
      if (
        !Array.isArray(v) ||
        v.length > 500 ||
        !v.every(
          p.i === 12 ? (x: unknown) => typeof x === 'string' && str(x) && !!x && !x.includes(',') : int,
        )
      )
        return bad('Check the array elements.')
    } else if (typeof hint === 'string' ? !str(v) : !int(v)) return bad('Check the argument types.')
  }
  if (
    Array.isArray(out)
      ? !Array.isArray(expected) || expected.length > 500 || !expected.every(int)
      : typeof expected !== typeof out
  )
    return bad('Check the expected return type.')
  const [a, k] = args
  if ([0, 7].includes(p.i) && !a.length) return bad('The array cannot be empty.')
  if (p.i === 17 && (k < -1 || k >= a.length)) return bad('Cycle position must be -1 or a valid index.')
  if ([19, 24].includes(p.i) && (k < 1 || k > a.length))
    return bad('k must be between 1 and the array length.')
  if (p.i === 23 && k < 1) return bad('Capacity must be positive.')
  if (p.i === 9 && k < 0) return bad('Rotation must be nonnegative.')
  switch (p.i) {
    case 30:
    case 31:
      if (a < 0 || k < 0) return bad('Use nonnegative inputs.')
      break
    case 32:
      if (a.length > 16) return bad('Use at most 16 items.')
      break
    case 33:
      if (a < 1 || a > 8) return bad('Use a board size from 1 to 8.')
      break
    case 34:
    case 35:
    case 36:
      if (
        a.some(
          (v: number, i: number) => v < -1 || (i > 0 && v !== -1 && a[Math.floor((i - 1) / 2)] === -1),
        )
      )
        return bad('Use −1 for missing slots. Each present node needs a parent.')
      break
    case 37:
      if (k < 1 || k > a.length) return bad('Rank must lie between 1 and the array length.')
      break
    case 38:
    case 43:
    case 48:
      if (a.some((x: number) => x <= 0) || (p.i === 43 && k.some((x: number) => x <= 0)))
        return bad('Use positive values in each array.')
      if (p.i === 48 && (k < 0 || k > 1000)) return bad('Target must be between 0 and 1000.')
      break
    case 40:
    case 41:
    case 42: {
      const n = Math.sqrt(a.length)
      if (!n || !Number.isInteger(n) || a.some((v: number) => v !== 0 && v !== 1))
        return bad('Provide a nonempty square matrix of zeros and ones, flattened by row.')
      if (p.i === 40 && a.some((v: number, i: number) => a[(i % n) * n + Math.floor(i / n)] !== v))
        return bad('Connections must be symmetric.')
      break
    }
    case 44:
    case 47:
      if ((p.i === 44 && !a.length) || a.some((v: number) => v < 0))
        return bad('Check the length and use nonnegative values.')
      break
    case 45:
      if (a.length % 2 || a.some((v: number, i: number) => i % 2 === 0 && v >= a[i + 1]))
        return bad('Enter start and end pairs with start before end.')
      break
    case 46:
      if (a < 0 || a > 40) return bad('Use 0 to 40 stairs.')
      break
    case 49:
      if (a.length > 100 || k.length > 100) return bad('Use at most 100 characters per word.')
      break
  }
  return [args, expected]
}
