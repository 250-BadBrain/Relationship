import { DICTIONARY } from "./data.js"

let stats = {
  totalQueries: 0,
  exactMatches: 0,
  dynamicMatches: 0,
  descriptiveMatches: 0,
  fallbackMatches: 0,
  ambiguousMatches: 0,
  errors: 0,
  totalExecutionTime: 0,
  maxExecutionTime: 0,
}

export function getStats() {
  return { ...stats, avgExecutionTime: stats.totalQueries ? (stats.totalExecutionTime / stats.totalQueries) : 0 }
}

export function resetStats() {
  stats = {
    totalQueries: 0,
    exactMatches: 0,
    dynamicMatches: 0,
    descriptiveMatches: 0,
    fallbackMatches: 0,
    ambiguousMatches: 0,
    errors: 0,
    totalExecutionTime: 0,
    maxExecutionTime: 0,
  }
}

export function recordQuery(result, timeMs) {
  stats.totalQueries++
  stats.totalExecutionTime += timeMs
  if (timeMs > stats.maxExecutionTime) stats.maxExecutionTime = timeMs

  if (result._debug) {
    const src = result._debug.matchSource
    if (src === "dictionary-exact" || src === "dictionary") stats.exactMatches++
    else if ([
      "dynamic-ancestor",
      "dynamic-descendant",
      "sibling-resolver",
      "parent-child-resolver",
      "child-parent-resolver",
      "spouse-child-resolver",
      "grandparent-child-resolver"
    ].includes(src)) stats.dynamicMatches++
    else if (src === "descriptive-fallback") stats.descriptiveMatches++
    else if (src === "raw-fallback") stats.fallbackMatches++
  }

  if (result.forward?.confidence === "ambiguous") stats.ambiguousMatches++
}

export function recordError() {
  stats.errors++
}

export function showStats() {
  const s = getStats()
  const total = s.totalQueries || 1
  const lines = [
    "================== Relationship Stats ==================",
    `总计算次数         ${s.totalQueries}`,
    `精确匹配数         ${s.exactMatches}`,
    `动态生成数         ${s.dynamicMatches}`,
    `描述性称呼数       ${s.descriptiveMatches}`,
    `fallback 数        ${s.fallbackMatches}`,
    `歧义数             ${s.ambiguousMatches}`,
    `错误数             ${s.errors}`,
    `平均耗时           ${(s.avgExecutionTime).toFixed(3)} ms`,
    `最大耗时           ${s.maxExecutionTime.toFixed(3)} ms`,
    `fallback 占比      ${(s.fallbackMatches / total * 100).toFixed(2)}%`,
    `精确匹配占比       ${(s.exactMatches / total * 100).toFixed(2)}%`,
    "========================================================",
  ]
  console.log(lines.join("\n"))
  return lines.join("\n")
}

export function generateCoverageReport() {
  const s = getStats()
  const total = s.totalQueries || 1
  const lines = [
    "================== Relationship Coverage Report ==================",
    `总词典条目数        ${Object.keys(DICTIONARY).length}`,
    `精确匹配条目数      ${s.exactMatches}`,
    `动态生成条目数      ${s.dynamicMatches}`,
    `描述性匹配条目数    ${s.descriptiveMatches}`,
    `fallback 条目数     ${s.fallbackMatches}`,
    `歧义条目数          ${s.ambiguousMatches}`,
    "",
    `总查询次数          ${s.totalQueries}`,
    `精确匹配率          ${(s.exactMatches / total * 100).toFixed(2)}%`,
    `动态生成率          ${(s.dynamicMatches / total * 100).toFixed(2)}%`,
    `描述性匹配率        ${(s.descriptiveMatches / total * 100).toFixed(2)}%`,
    `fallback 率         ${(s.fallbackMatches / total * 100).toFixed(2)}%`,
    `歧义率              ${(s.ambiguousMatches / total * 100).toFixed(2)}%`,
    "==================================================================",
  ]
  console.log(lines.join("\n"))
  return lines.join("\n")
}
