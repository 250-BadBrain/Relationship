import { splitInput } from "./parser.js"
import { parseTokens } from "./parser.js"
import { normalizeCodes } from "./normalize.js"
import { resolveRelationship } from "./resolver.js"
import { reverseRelationship } from "./reverse.js"
import { recordQuery, recordError } from "./stats.js"
import { CODE_INFO } from "./data.js"

export function calculateRelationship(tokens, options = {}) {
  const start = performance.now()

  const rawCodes = parseTokens(tokens)
  const normSteps = []
  const normalizedCodes = normalizeCodes(rawCodes, normSteps)

  const warnings = collectWarnings(tokens, rawCodes, normalizedCodes, options)

  const forward = resolveRelationship(normalizedCodes, options)
  const reverse = reverseRelationship(normalizedCodes, options)

  const elapsed = performance.now() - start

  const result = { inputTokens: tokens, rawCodes, normalizedCodes, forward, reverse, warnings }

  result._debug = {
    resolverPath: forward._debug?.resolverPath || "",
    matchSource: forward._debug?.matchSource || "",
    normalizedBy: normSteps,
    fallbackReason: forward._debug?.fallbackReason || "",
    executionTime: Math.round(elapsed * 100) / 100
  }

  delete forward._debug
  delete reverse._debug

  recordQuery(result, elapsed)

  return result
}

export function calculateRelationshipRaw(tokens, options = {}) {
  const start = performance.now()
  const rawCodes = parseTokens(tokens)
  const normalizedCodes = normalizeCodes(rawCodes)
  const warnings = collectWarnings(tokens, rawCodes, normalizedCodes, options)
  const forward = resolveRelationship(normalizedCodes, options)
  const reverse = reverseRelationship(normalizedCodes, options)
  const elapsed = performance.now() - start
  return { inputTokens: tokens, rawCodes, normalizedCodes, forward, reverse, warnings, _debug: { executionTime: Math.round(elapsed * 100) / 100, normalizedBy: [] } }
}

export function calculateFromInput(text, options = {}) {
  const tokens = splitInput(text)
  if (!tokens.length) {
    throw new Error("请先选择关系")
  }
  return calculateRelationship(tokens, options)
}

export { normalizeCodes } from "./normalize.js"
export { resolveRelationship } from "./resolver.js"
export { reverseRelationship } from "./reverse.js"

function collectWarnings(tokens, rawCodes, normalizedCodes, options) {
  const w = []
  if (tokens.length > 12) w.push("关系较远，结果可能不准确")
  collectGenderWarnings(rawCodes, options.selfGender || "unknown").forEach(msg => w.push(msg))
  return w
}

function collectGenderWarnings(codes, selfGender) {
  const warnings = []
  const genders = [selfGender || "unknown"]

  for (let i = 0; i < codes.length; i++) {
    const code = codes[i]
    const subjectGender = genders[i] || "unknown"

    if (code === "h" && subjectGender === "male") {
      warnings.push("关系链中存在「男性的丈夫」，存在性别语义冲突，结果仅供参考")
    }
    if (code === "w" && subjectGender === "female") {
      warnings.push("关系链中存在「女性的妻子」，存在性别语义冲突，结果仅供参考")
    }

    genders[i + 1] = CODE_INFO[code]?.gender || "unknown"
  }

  return [...new Set(warnings)]
}
