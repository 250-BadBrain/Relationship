import { SIBLING_CODES, PARENT_CODES } from "./data.js"

const RULES = [
  { test: (a, b) => a === "f" && b === "w",       apply: () => ["m"] },
  { test: (a, b) => a === "m" && b === "h",       apply: () => ["f"] },
  { test: (a, b) => SIBLING_CODES.has(a) && PARENT_CODES.has(b), apply: (_, b) => [b] },
  { test: (a, b) => (a === "h" && b === "w") || (a === "w" && b === "h"), apply: () => [] }
]

const DESC = { "f,w": "f,w=>m", "m,h": "m,h=>f", "ob,f": "ob,f=>f", "ob,m": "ob,m=>m", "os,f": "os,f=>f", "os,m": "os,m=>m", "lb,f": "lb,f=>f", "lb,m": "lb,m=>m", "ls,f": "ls,f=>f", "ls,m": "ls,m=>m", "h,w": "h,w=>[]", "w,h": "w,h=>[]" }

export function normalizeCodes(codes, steps = null) {
  const arr = [...codes]
  let changed = true

  while (changed) {
    changed = false
    for (let i = 0; i < arr.length - 1; i++) {
      for (const rule of RULES) {
        if (rule.test(arr[i], arr[i + 1])) {
          const key = arr[i] + "," + arr[i + 1]
          if (Array.isArray(steps) && DESC[key]) steps.push(DESC[key])
          arr.splice(i, 2, ...rule.apply(arr[i], arr[i + 1]))
          changed = true
          break
        }
      }
      if (changed) break
    }
  }

  return arr
}
