import { calculateRelationship } from "./engine/index.js"
import { BASIC_TOKENS } from "./engine/data.js"

let state = { tokens: [] }

const $ = (id) => document.getElementById(id)

const els = {
  quickBtns: $("quickButtons"),
  relationInput: $("relationInput"),
  selfGender: $("selfGender"),
  relativeAge: $("relativeAge"),
  region: $("region"),
  calcBtn: $("calcBtn"),
  reverseBtn: $("reverseBtn"),
  undoBtn: $("undoBtn"),
  clearBtn: $("clearBtn"),
  chainDisplay: $("chainDisplay"),
  codesDisplay: $("codesDisplay"),
  forwardResult: $("forwardResult"),
  reverseResult: $("reverseResult"),
  warnings: $("warnings")
}

const BASIC_CODE_MAP = {
  爸爸: "f", 妈妈: "m",
  哥哥: "ob", 姐姐: "os", 弟弟: "lb", 妹妹: "ls",
  丈夫: "h", 妻子: "w",
  儿子: "s", 女儿: "d"
}

function init() {
  for (const [key, el] of Object.entries(els)) {
    if (!el) {
      console.warn(`[app] DOM element #${key} not found`)
    }
  }
  renderQuickButtons()
  bindEvents()
  if (els.relationInput) {
    els.relationInput.placeholder = "点击上方按钮组成关系链"
  }
}

function renderQuickButtons() {
  els.quickBtns.innerHTML = ""
  BASIC_TOKENS.forEach(text => {
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "quick-btn"
    btn.textContent = text
    btn.dataset.relation = text
    btn.addEventListener("click", () => {
      const gender = els.selfGender.value
      if (text === "丈夫" && gender === "male") return
      if (text === "妻子" && gender === "female") return
      state.tokens.push(text)
      syncInput()
    })
    els.quickBtns.appendChild(btn)
  })
  refreshGenderSensitiveButtons()
}

function refreshGenderSensitiveButtons() {
  const gender = els.selfGender.value
  els.quickBtns.querySelectorAll(".quick-btn").forEach(btn => {
    const rel = btn.dataset.relation
    btn.disabled = (rel === "丈夫" && gender === "male") || (rel === "妻子" && gender === "female")
  })
}

function syncInput() {
  els.relationInput.value = state.tokens.join("的")
}

function getOptions() {
  return {
    selfGender: els.selfGender.value,
    relativeAge: els.relativeAge.value,
    region: els.region.value
  }
}

function bindEvents() {
  els.selfGender.addEventListener("change", () => {
    refreshGenderSensitiveButtons()
    validateGenderConflict()
  })

  els.relationInput.addEventListener("input", () => {
    const text = els.relationInput.value.trim()
    if (!text) {
      state.tokens = []
      return
    }
    const raw = text.split("的").filter(Boolean)
    const valid = raw.every(t => BASIC_CODE_MAP[t] !== undefined)
    if (valid) {
      state.tokens = raw
    }
  })

  els.relationInput.addEventListener("blur", () => {
    validateInput()
    syncInput()
  })

  els.calcBtn.addEventListener("click", compute)
  els.reverseBtn.addEventListener("click", compute)
  els.undoBtn.addEventListener("click", undo)
  els.clearBtn.addEventListener("click", clearAll)
}

function validateInput() {
  const text = els.relationInput.value.trim()
  if (!text) return true
  const raw = text.split("的").filter(Boolean)
  const invalid = raw.filter(t => BASIC_CODE_MAP[t] === undefined)
  if (invalid.length) {
    return false
  }
  return true
}

function validateGenderConflict() {
  const gender = els.selfGender.value
  const hasHusband = state.tokens.includes("丈夫")
  const hasWife = state.tokens.includes("妻子")
  if (gender === "male" && hasHusband) {
    return "您为男性，不能选择「丈夫」"
  }
  if (gender === "female" && hasWife) {
    return "您为女性，不能选择「妻子」"
  }
  return null
}

function compute() {
  const tokens = state.tokens
  if (!tokens.length) {
    showError("请先选择关系")
    return
  }

  const genderConflict = validateGenderConflict()
  if (genderConflict) {
    showError(genderConflict)
    return
  }

  try {
    const options = getOptions()
    const result = calculateRelationship(tokens, options)

    els.chainDisplay.textContent = tokens.join(" 的 ") || "我"
    els.codesDisplay.textContent = "归一化 code：" + (result.normalizedCodes.length ? result.normalizedCodes.join(" → ") : "（空，表示我本人）")

    renderTitles(els.forwardResult, result.forward.titles, result.forward.notes, result.forward.confidence)
    renderTitles(els.reverseResult, result.reverse.titles, result.reverse.notes, result.reverse.confidence)

    renderWarnings([...result.warnings, ...result.forward.notes.filter(n => !result.warnings.includes(n)), ...result.reverse.notes.filter(n => !result.warnings.includes(n))])

    els.chainDisplay.classList.remove("muted")
    els.codesDisplay.classList.remove("muted")
  } catch (e) {
    showError(e.message)
  }
}

function renderTitles(container, titles, notes, confidence) {
  container.classList.remove("muted", "tag-error", "tag-ambiguous")
  container.innerHTML = ""

  if (!titles.length) {
    container.classList.add("muted")
    container.textContent = "无结果"
    return
  }

  titles.forEach(text => {
    const span = document.createElement("span")
    span.className = "tag"
    if (confidence === "ambiguous") span.classList.add("tag-ambiguous")
    if (confidence === "fallback") span.classList.add("tag-error")
    span.textContent = text
    container.appendChild(span)
  })

  if (notes.length) {
    notes.forEach(text => {
      const span = document.createElement("span")
      span.className = "tag tag-note"
      span.textContent = `⚠ ${text}`
      container.appendChild(span)
    })
  }
}

function renderWarnings(messages) {
  els.warnings.innerHTML = ""
  if (!messages.length) {
    els.warnings.classList.add("hidden")
    return
  }
  els.warnings.classList.remove("hidden")
  const unique = [...new Set(messages)]
  unique.forEach(msg => {
    const div = document.createElement("div")
    div.className = "warning-item"
    div.textContent = `⚠ ${msg}`
    els.warnings.appendChild(div)
  })
}

function showError(msg) {
  els.chainDisplay.classList.add("muted")
  els.chainDisplay.textContent = msg
  els.codesDisplay.classList.add("muted")
  els.codesDisplay.textContent = ""
  els.forwardResult.classList.add("muted")
  els.forwardResult.textContent = "计算失败"
  els.reverseResult.classList.add("muted")
  els.reverseResult.textContent = "计算失败"
  els.warnings.classList.add("hidden")
}

function undo() {
  if (!state.tokens.length) return
  state.tokens.pop()
  syncInput()
}

function clearAll() {
  state.tokens = []
  syncInput()
  els.chainDisplay.classList.add("muted")
  els.chainDisplay.textContent = "尚未输入"
  els.codesDisplay.classList.add("muted")
  els.codesDisplay.textContent = ""
  els.forwardResult.classList.add("muted")
  els.forwardResult.textContent = "等待计算"
  els.reverseResult.classList.add("muted")
  els.reverseResult.textContent = "等待计算"
  els.warnings.classList.add("hidden")
}

init()
