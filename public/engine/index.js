import { splitInput } from "./parser.js"
import { parseTokens } from "./parser.js"
import { normalizeCodes } from "./normalize.js"
import { resolveRelationship } from "./resolver.js"
import { reverseRelationship } from "./reverse.js"
import { recordQuery, recordError } from "./stats.js"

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
  const selfGender = options.selfGender || "unknown"
  if (selfGender === "male" && rawCodes.includes("h")) w.push("您为男性，但关系链中包含「丈夫」，存在性别语义冲突，结果仅供参考")
  if (selfGender === "female" && rawCodes.includes("w")) w.push("您为女性，但关系链中包含「妻子」，存在性别语义冲突，结果仅供参考")
  const rawJoined = rawCodes.join("-")
  if (rawJoined.includes("h-h")) w.push("关系链中存在「丈夫的丈夫」，存在性别语义冲突，结果仅供参考")
  if (rawJoined.includes("w-w")) w.push("关系链中存在「妻子的妻子」，存在性别语义冲突，结果仅供参考")
  return w
}
