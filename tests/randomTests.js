import { calculateRelationship, normalizeCodes, reverseRelationship, resolveRelationship } from "../public/engine/index.js"
import { CODE_TO_TOKEN, CODE_INFO } from "../public/engine/data.js"
import { getStats, resetStats, showStats, generateCoverageReport } from "../public/engine/stats.js"

const ALL_CODES = ["f", "m", "ob", "os", "lb", "ls", "h", "w", "s", "d"]

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function generateRandomChain(minLen = 1, maxLen = 12) {
  const len = randomInt(minLen, maxLen)
  const chain = []
  for (let i = 0; i < len; i++) {
    chain.push(ALL_CODES[randomInt(0, ALL_CODES.length - 1)])
  }
  return chain
}

function codesToTokens(codes) {
  return codes.map(c => CODE_TO_TOKEN[c] || c)
}

function safeStringify(v) {
  if (v === undefined) return "undefined"
  if (v === null) return "null"
  return JSON.stringify(v)
}

function checkNoBadValues(obj, path = "") {
  if (obj === undefined) throw new Error(`${path} is undefined`)
  if (obj === null) throw new Error(`${path} is null`)
  if (typeof obj === "object") {
    for (const key of Object.keys(obj)) {
      checkNoBadValues(obj[key], path ? `${path}.${key}` : key)
    }
  }
}

/* ==================== 压力测试 ==================== */

export function runStressTest(count = 10000) {
  console.log(`================== Stress Test (${count}) ==================`)
  resetStats()

  let success = 0
  let fail = 0
  const results = []
  const startAll = performance.now()

  for (let i = 0; i < count; i++) {
    try {
      const codes = generateRandomChain()
      const tokens = codesToTokens(codes)
      const r = calculateRelationship(tokens, {
        selfGender: ["unknown", "male", "female"][randomInt(0, 2)],
        relativeAge: ["unknown", "older", "younger"][randomInt(0, 2)],
        region: ["general", "north", "south"][randomInt(0, 2)]
      })

      checkNoBadValues(r)
      if (!r.forward.titles.length) throw new Error("forward titles empty")
      if (!r.reverse.titles.length) throw new Error("reverse titles empty")
      if (!r.inputTokens.length) throw new Error("inputTokens empty")

      success++
      results.push(r)
    } catch (e) {
      fail++
    }
  }

  const totalElapsed = performance.now() - startAll
  const stats = getStats()

  const lines = [
    "",
    `总测试数       ${count}`,
    `成功数         ${success}`,
    `失败数         ${fail}`,
    `总耗时         ${totalElapsed.toFixed(0)} ms`,
    `平均耗时       ${stats.avgExecutionTime.toFixed(3)} ms`,
    `最大耗时       ${stats.maxExecutionTime.toFixed(3)} ms`,
    `fallback 数    ${stats.fallbackMatches}`,
    `fallback 占比  ${(stats.fallbackMatches / count * 100).toFixed(2)}%`,
    `ambiguous 数   ${stats.ambiguousMatches}`,
    `ambiguous 占比 ${(stats.ambiguousMatches / count * 100).toFixed(2)}%`,
    `精确匹配占比   ${(stats.exactMatches / count * 100).toFixed(2)}%`,
    `动态生成占比   ${(stats.dynamicMatches / count * 100).toFixed(2)}%`,
    `描述性匹配占比 ${(stats.descriptiveMatches / count * 100).toFixed(2)}%`,
    "==================================================",
  ]
  console.log(lines.join("\n"))
  return { success, fail, stats, totalElapsed }
}

/* ==================== 死循环检测 ==================== */

export function runLoopTests() {
  console.log("================== Loop Safety Tests ==================")
  let passed = 0
  let failed = 0
  const timeouts = []

  for (let len = 1; len <= 20; len++) {
    for (let iter = 0; iter < 100; iter++) {
      try {
        const codes = generateRandomChain(len, len)

        const start1 = performance.now()
        const norm = normalizeCodes(codes)
        const t1 = performance.now() - start1
        if (t1 > 500) { failed++; timeouts.push(`normalize len=${len} took ${t1.toFixed(0)}ms`); continue }

        const tokens = codesToTokens(codes)
        const start2 = performance.now()
        const resolved = resolveRelationship(norm)
        const t2 = performance.now() - start2
        if (t2 > 500) { failed++; timeouts.push(`resolver took ${t2.toFixed(0)}ms`); continue }

        const start3 = performance.now()
        const rev = reverseRelationship(norm, { selfGender: "unknown" })
        const t3 = performance.now() - start3
        if (t3 > 500) { failed++; timeouts.push(`reverse len=${len} took ${t3.toFixed(0)}ms`); continue }

        checkNoBadValues(norm)
        checkNoBadValues(resolved)
        checkNoBadValues(rev)

        passed++
      } catch (e) {
        failed++
        if (failed <= 5) console.log(`  FAIL: len=${len}: ${e.message}`)
      }
    }
  }

  const lines = [
    `通过: ${passed}`,
    `失败: ${failed}`,
    `超时警告: ${timeouts.length}`,
    passed > 0 && failed === 0 ? "✓ 所有循环测试通过" : "✗ 存在失败",
  ]
  console.log(lines.join("\n"))
  return { passed, failed, timeouts }
}

/* ==================== 极端关系测试 ==================== */

export function runExtremeTests() {
  console.log("================== Extreme Tests ==================")
  const cases = [
    { codes: ["f","f","f","f","f","f","f","f"], desc: "连续祖先 x8" },
    { codes: ["s","s","s","s","s","s","s","s"], desc: "连续后代 x8" },
    { codes: ["f","s","f","s","f","s"], desc: "祖先后代交替" },
    { codes: ["ob","lb","ob","lb"], desc: "兄弟姐妹交替" },
    { codes: ["h","w","h","w","h","w"], desc: "婚姻交替" },
    { codes: ["f","m","ob","ls","h","s","d"], desc: "混合 7 层" },
    { codes: ["f","f","f","f","f","f","f","f","f","f","f","f"], desc: "12 层纯祖先" },
    { codes: ["s","s","s","s","s","s","s","s","s","s","s","s"], desc: "12 层纯后代" },
  ]

  let passed = 0
  let failed = 0

  for (const c of cases) {
    try {
      const tokens = codesToTokens(c.codes)
      const r = calculateRelationship(tokens, { selfGender: "male" })
      checkNoBadValues(r)
      if (!r.forward.titles.length) throw new Error("空结果")
      if (r.forward.titles.some(t => t.includes("undefined") || t.includes("null"))) throw new Error("包含 undefined/null")
      passed++
      console.log(`  ✓ ${c.desc} → [${r.forward.titles.join(", ")}]`)
    } catch (e) {
      failed++
      console.log(`  ✗ ${c.desc}: ${e.message}`)
    }
  }

  console.log(`通过: ${passed}, 失败: ${failed}`)
  return { passed, failed }
}

/* ==================== 反向称呼专项 ==================== */

export function runReverseTests() {
  console.log("================== Reverse Tests ==================")
  const cases = [
    { code: "f", expect: ["儿子", "女儿"] },
    { code: "m", expect: ["儿子", "女儿"] },
    { code: "ob", expect: ["弟弟", "妹妹"] },
    { code: "os", expect: ["弟弟", "妹妹"] },
    { code: "lb", expect: ["哥哥", "姐姐"] },
    { code: "ls", expect: ["哥哥", "姐姐"] },
    { code: "h", expect: ["妻子"] },
    { code: "w", expect: ["丈夫"] },
    { code: "s", expect: ["爸爸", "妈妈"] },
    { code: "d", expect: ["爸爸", "妈妈"] },
  ]

  let correct = 0
  let abnormal = 0

  for (const c of cases) {
    try {
      const codes = [c.code]
      const r = reverseRelationship(codes, { selfGender: "unknown" })
      checkNoBadValues(r)
      const match = c.expect.some(e => r.titles.includes(e))
      if (match) {
        correct++
        console.log(`  ✓ ${CODE_TO_TOKEN[c.code]} → [${r.titles.join(", ")}]`)
      } else {
        abnormal++
        console.log(`  ? ${CODE_TO_TOKEN[c.code]} → [${r.titles.join(", ")}] (期待含 ${c.expect.join("/")})`)
      }
    } catch (e) {
      abnormal++
      console.log(`  ✗ ${c.code}: ${e.message}`)
    }
  }

  console.log(`正确: ${correct}, 异常: ${abnormal}`)
  return { correct, abnormal }
}

/* ==================== 描述性 fallback 测试 ==================== */

export function runFallbackTests() {
  console.log("================== Fallback Tests ==================")
  const cases = [
    { tokens: ["妹妹","丈夫","爸爸"], check: r => r.forward.titles[0].includes("妹夫"), desc: "妹妹的丈夫的爸爸" },
    { tokens: ["哥哥","妻子","妈妈"], check: r => r.forward.titles[0].includes("嫂子"), desc: "哥哥的妻子的妈妈" },
    { tokens: ["儿子","妻子","哥哥"], check: r => r.forward.titles[0].includes("儿媳"), desc: "儿子的妻子的哥哥" },
    { tokens: ["女儿","丈夫","爸爸"], check: r => r.forward.titles[0].includes("女婿"), desc: "女儿的丈夫的爸爸" },
    { tokens: ["爸爸","姐姐","丈夫","爸爸"], check: r => r.forward.titles[0].includes("姑父"), desc: "爸爸的姐姐的丈夫的爸爸" },
    { tokens: ["妹妹","丈夫","妈妈"], check: r => r.forward.titles[0].includes("妹夫"), desc: "妹妹的丈夫的妈妈" },
  ]

  let descriptive = 0
  let rawFallback = 0
  let total = cases.length

  for (const c of cases) {
    try {
      const r = calculateRelationship(c.tokens, { selfGender: "female" })
      checkNoBadValues(r)
      const isDescriptive = c.check(r)
      const isRaw = r._debug.matchSource === "raw-fallback"
      if (isDescriptive) descriptive++
      if (isRaw) rawFallback++
      const tag = isDescriptive ? "✓ 描述性" : isRaw ? "✗ 原始fallback" : "? 其他"
      if (isDescriptive) {
        console.log(`  ✓ ${c.desc} → ${r.forward.titles[0]}`)
      } else {
        console.log(`  ${tag} ${c.desc} → ${r.forward.titles[0]}`)
      }
    } catch (e) {
      rawFallback++
      console.log(`  ✗ ${c.desc}: ${e.message}`)
    }
  }

  console.log(`描述性命中率: ${descriptive}/${total} (${(descriptive/total*100).toFixed(0)}%)`)
  console.log(`原始 fallback 率: ${rawFallback}/${total} (${(rawFallback/total*100).toFixed(0)}%)`)
  return { descriptive, rawFallback, total }
}

/* ==================== 覆盖率报告 ==================== */

export { showStats as showRelationshipStats }
export { generateCoverageReport }
export { resetStats as resetRelationshipStats }

/* ==================== 挂载到 window ==================== */

if (typeof window !== "undefined") {
  window.runStressTest = runStressTest
  window.runLoopTests = runLoopTests
  window.runExtremeTests = runExtremeTests
  window.runReverseTests = runReverseTests
  window.runFallbackTests = runFallbackTests
  window.showRelationshipStats = showStats
  window.generateCoverageReport = generateCoverageReport
  window.resetRelationshipStats = resetStats
}
