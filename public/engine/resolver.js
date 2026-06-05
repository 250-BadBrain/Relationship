import {
  DICTIONARY, CODE_TO_TOKEN, CODE_INFO,
  PARENT_CODES, CHILD_CODES, SIBLING_CODES,
  ANCESTOR_PREFIXES, DESCENDANT_PREFIXES
} from "./data.js"

function isAll(arr, set) {
  return arr.length > 0 && arr.every(c => set.has(c))
}

function classifyChain(codes) {
  if (codes.length >= 3 && isAll(codes, PARENT_CODES)) return "ancestor"
  if (codes.length >= 3 && isAll(codes, CHILD_CODES)) return "descendant"
  if (codes.length >= 2 && isAll(codes, SIBLING_CODES)) return "sibling"
  if (codes.length === 2 && PARENT_CODES.has(codes[0]) && CHILD_CODES.has(codes[1])) return "parent_child"
  if (codes.length === 2 && CHILD_CODES.has(codes[0]) && PARENT_CODES.has(codes[1])) return "child_parent"
  return "dictionary"
}

/* ==================== 祖先生成 ==================== */

function buildAncestorName(codes) {
  const depth = codes.length
  if (depth <= 2) return null

  let gen = ANCESTOR_PREFIXES[depth]
  if (!gen) gen = `第${depth}代`

  const waiPositions = []
  for (let i = 0; i < depth - 1; i++) {
    if (codes[i] === "m") waiPositions.push(i)
  }

  let name = ""
  if (waiPositions.includes(0)) name += "外"
  name += gen
  for (let i = 1; i <= depth - 2; i++) {
    if (waiPositions.includes(i)) name += "外"
  }
  name += "祖"
  name += codes[depth - 1] === "f" ? "父" : "母"

  const result = [name]

  if (depth === 3 && codes[depth - 1] === "f" && waiPositions.length === 0) {
    result.push("太爷爷")
  }
  if (depth === 3 && codes[depth - 1] === "m" && waiPositions.length === 0) {
    result.push("太奶奶")
  }

  return result
}

function resolveAncestorChain(codes) {
  const names = buildAncestorName(codes)
  if (!names) return null
  return {
    matched: true, titles: names, confidence: "exact", notes: [],
    _debug: { resolverPath: "ancestor-generator", matchSource: "dynamic-ancestor" }
  }
}

/* ==================== 后代生成 ==================== */

function buildDescendantName(codes) {
  const depth = codes.length
  if (depth <= 2) return null

  let gen = DESCENDANT_PREFIXES[depth]
  if (!gen) gen = `第${depth}代`

  const waiPositions = []
  for (let i = 0; i < depth - 1; i++) {
    if (codes[i] === "d") waiPositions.push(i)
  }

  let name = ""
  if (waiPositions.includes(0)) name += "外"
  name += gen
  for (let i = 1; i <= depth - 2; i++) {
    if (waiPositions.includes(i)) name += "外"
  }
  name += "孙"
  if (codes[depth - 1] === "d") name += "女"

  return [name]
}

function resolveDescendantChain(codes) {
  const names = buildDescendantName(codes)
  if (!names) return null
  return {
    matched: true, titles: names, confidence: "exact", notes: [],
    _debug: { resolverPath: "descendant-generator", matchSource: "dynamic-descendant" }
  }
}

/* ==================== 同辈链推导 ==================== */

function resolveSiblingChain(codes, options) {
  let offset = 0
  for (const c of codes) {
    offset += (c === "ob" || c === "os") ? 1 : -1
  }
  const lastGender = CODE_INFO[codes[codes.length - 1]].gender
  const selfGender = options.selfGender || "unknown"

  if (offset > 0) {
    const title = lastGender === "male" ? "哥哥" : "姐姐"
    return {
      matched: true, titles: [title], confidence: "exact", notes: [],
      _debug: { resolverPath: "sibling-resolver", matchSource: "sibling-resolver" }
    }
  }

  if (offset < 0) {
    const title = lastGender === "male" ? "弟弟" : "妹妹"
    return {
      matched: true, titles: [title], confidence: "exact", notes: [],
      _debug: { resolverPath: "sibling-resolver", matchSource: "sibling-resolver" }
    }
  }

  const olderTitle = lastGender === "male" ? "哥哥" : "姐姐"
  const youngerTitle = lastGender === "male" ? "弟弟" : "妹妹"
  const titles = []
  const notes = []

  if (selfGender === "unknown" || (selfGender === "male" && lastGender === "male") || (selfGender === "female" && lastGender === "female")) {
    titles.push("我")
  }

  const startsWithOlder = codes[0] === "ob" || codes[0] === "os"
  if (startsWithOlder) {
    titles.push(youngerTitle)
    notes.push("可能是你本人，也可能是另一位" + youngerTitle + "，需根据具体年龄判断")
  } else {
    titles.push(olderTitle)
    notes.push("可能是你本人，也可能是另一位" + olderTitle + "，需根据具体年龄判断")
  }

  return {
    matched: true, titles, confidence: "ambiguous", notes,
    _debug: { resolverPath: "sibling-resolver", matchSource: "sibling-resolver" }
  }
}

/* ==================== 父母-子女 ==================== */

function resolveParentChild(codes, options) {
  const child = codes[1]
  const selfGender = options.selfGender || "unknown"
  const isSon = child === "s"

  if (isSon) {
    const titles = selfGender === "female" ? ["哥哥", "弟弟"] : ["我", "哥哥", "弟弟"]
    const notes = selfGender === "female" ? [] : ["可能是你本人或你的兄弟"]
    return {
      matched: true, titles, confidence: titles.includes("我") ? "ambiguous" : "exact", notes,
      _debug: { resolverPath: "parent-child-resolver", matchSource: "parent-child-resolver" }
    }
  } else {
    const titles = selfGender === "male" ? ["姐姐", "妹妹"] : ["我", "姐姐", "妹妹"]
    const notes = selfGender === "male" ? [] : ["可能是你本人或你的姐妹"]
    return {
      matched: true, titles, confidence: titles.includes("我") ? "ambiguous" : "exact", notes,
      _debug: { resolverPath: "parent-child-resolver", matchSource: "parent-child-resolver" }
    }
  }
}

/* ==================== 子女-父母 ==================== */

function resolveChildParent(codes, options) {
  const child = codes[0], parent = codes[1]
  const selfGender = options.selfGender || "unknown"
  const isSon = child === "s"

  const build = (meTitle, otherTitle) => {
    if (selfGender !== "unknown") {
      const title = (selfGender === "male") === (isSon ? parent === "f" : parent === "f") ? meTitle : otherTitle
      return { matched: true, titles: [title], confidence: "exact", notes: [], _debug: { resolverPath: "child-parent-resolver", matchSource: "child-parent-resolver" } }
    }
    return { matched: true, titles: [meTitle, otherTitle], confidence: "ambiguous", notes: ["性别未知，无法确定是你本人还是" + otherTitle], _debug: { resolverPath: "child-parent-resolver", matchSource: "child-parent-resolver" } }
  }

  if (isSon) {
    if (parent === "f") return build("我", "丈夫")
    return build("我", "妻子")
  } else {
    if (parent === "f") return build("我", "丈夫")
    return build("我", "妻子")
  }
}

/* ==================== 词典查找 ==================== */

function filterTitles(titles, region, relativeAge) {
  return titles.filter(t => {
    if (t.region && region !== "general" && t.region !== region) return false
    if (t.ageCondition && relativeAge !== "unknown" && t.ageCondition !== relativeAge) return false
    return true
  })
}

function resolveFromDictionary(codes, options) {
  const { region = "general", relativeAge = "unknown" } = options
  const key = codes.join("-")
  const entry = DICTIONARY[key]

  if (!entry) return null

  const filtered = filterTitles(entry.titles, region, relativeAge)
  const titles = filtered.map(t => t.name)
  const notes = [...(entry.notes || [])]

  const hasAgeFiltered = entry.titles.some(t => t.ageCondition)
  if (hasAgeFiltered && relativeAge === "unknown" && !notes.includes("需要根据对方年龄判断")) {
    notes.push("需要根据对方年龄判断")
  }

  return {
    matched: true,
    titles: titles.length ? titles : entry.titles.map(t => t.name),
    confidence: entry.confidence || "exact",
    notes,
    _debug: { resolverPath: "dictionary", matchSource: entry.confidence === "ambiguous" ? "dictionary-ambiguous" : "dictionary-exact" }
  }
}

/* ==================== 描述性 fallback ==================== */

function descriptiveFallback(codes, options) {
  for (let len = codes.length - 1; len >= 1; len--) {
    const prefix = codes.slice(0, len)
    const prefixResult = resolveFromDictionary(prefix, options)
    if (prefixResult) {
      const suffix = codes.slice(len)
      const suffixTokens = suffix.map(c => CODE_TO_TOKEN[c] || c)
      const desc = prefixResult.titles[0] + "的" + suffixTokens.join("的")
      return {
        matched: true,
        titles: [desc],
        confidence: "fallback",
        notes: ["该关系通常没有稳定通用亲属称谓"],
        _debug: { resolverPath: "descriptive-fallback", matchSource: "descriptive-fallback", fallbackReason: `最长前缀匹配: ${prefix.join(",")}` }
      }
    }
  }

  const tokens = codes.map(c => CODE_TO_TOKEN[c] || c)
  return {
    matched: false,
    titles: [tokens.join("的") + "（暂无稳定常用称呼）"],
    confidence: "fallback",
    notes: ["该关系可能没有通用称谓或词典尚未覆盖"],
    _debug: { resolverPath: "raw-fallback", matchSource: "raw-fallback", fallbackReason: "词典及描述性 fallback 均未命中" }
  }
}

/* ==================== 主入口 ==================== */

export function resolveRelationship(codes, options = {}) {
  if (!codes.length) {
    return { matched: true, titles: ["我"], confidence: "exact", notes: [], _debug: { resolverPath: "empty", matchSource: "empty-chain" } }
  }

  const chainType = classifyChain(codes)

  let result = null

  switch (chainType) {
    case "ancestor":
      result = resolveAncestorChain(codes, options)
      break
    case "descendant":
      result = resolveDescendantChain(codes, options)
      break
    case "sibling":
      result = resolveSiblingChain(codes, options)
      break
    case "parent_child":
      result = resolveParentChild(codes, options)
      break
    case "child_parent":
      result = resolveChildParent(codes, options)
      break
  }

  if (result) return result

  result = resolveFromDictionary(codes, options)
  if (result) return result

  return descriptiveFallback(codes, options)
}
