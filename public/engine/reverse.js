import { CODE_INFO } from "./data.js"
import { normalizeCodes } from "./normalize.js"
import { resolveRelationship } from "./resolver.js"

function getCodeGender(code) {
  return CODE_INFO[code]?.gender || "unknown"
}

function mergeGender(a, b) {
  if (a === "unknown") return b
  if (b === "unknown") return a
  return a === b ? a : "unknown"
}

function inferForwardGenders(codes, selfGender) {
  const genders = [selfGender || "unknown"]
  codes.forEach((code) => {
    genders.push(getCodeGender(code))
  })
  for (let i = 0; i < codes.length; i++) {
    if (codes[i] === "h") genders[i] = mergeGender(genders[i], "female")
    if (codes[i] === "w") genders[i] = mergeGender(genders[i], "male")
  }
  return genders
}

function invertCode(code, personGender) {
  switch (code) {
    case "f": case "m":
      if (personGender === "male") return ["s"]
      if (personGender === "female") return ["d"]
      return ["s", "d"]
    case "s": case "d":
      if (personGender === "male") return ["f"]
      if (personGender === "female") return ["m"]
      return ["f", "m"]
    case "h": return ["w"]
    case "w": return ["h"]
    case "ob": case "os":
      if (personGender === "male") return ["lb"]
      if (personGender === "female") return ["ls"]
      return ["lb", "ls"]
    case "lb": case "ls":
      if (personGender === "male") return ["ob"]
      if (personGender === "female") return ["os"]
      return ["ob", "os"]
    default:
      return []
  }
}

export function reverseRelationship(codes, options = {}) {
  const selfGender = options.selfGender || "unknown"

  if (!codes.length) {
    return { matched: true, titles: ["我"], confidence: "exact", notes: [], warnings: [] }
  }

  const genders = inferForwardGenders(codes, selfGender)
  let paths = [[]]

  for (let i = codes.length - 1; i >= 0; i--) {
    const inverts = invertCode(codes[i], genders[i])
    const next = []
    for (const path of paths) {
      for (const inv of inverts) {
        next.push([...path, inv])
      }
    }
    paths = next
  }

  paths = paths.map(p => normalizeCodes(p))
  paths = deduplicatePaths(paths)

  const warnings = []
  if (paths.length > 20) {
    warnings.push("结果较多，已折叠部分可能性")
    paths = paths.slice(0, 20)
  }

  let allTitles = []
  let bestConfidence = "exact"
  const allNotes = new Set()
  let matchedAny = false

  for (const path of paths) {
    const result = resolveRelationship(path, options)
    if (result.matched) matchedAny = true
    if (result.confidence === "ambiguous") bestConfidence = "ambiguous"
    if (result.confidence === "fallback") bestConfidence = "fallback"
    allTitles.push(...result.titles)
    result.notes.forEach(n => allNotes.add(n))
  }

  return {
    matched: matchedAny,
    titles: [...new Set(allTitles)],
    confidence: bestConfidence,
    notes: [...allNotes],
    warnings
  }
}

function deduplicatePaths(paths) {
  const seen = new Set()
  return paths.filter(p => {
    const key = p.join(",")
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
