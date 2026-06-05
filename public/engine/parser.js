import { TOKEN_TO_CODE } from "./data.js"

export function parseTokens(tokens) {
  const codes = []
  for (const token of tokens) {
    const code = TOKEN_TO_CODE[token]
    if (!code) {
      throw new Error(`无法识别关系词：「${token}」`)
    }
    codes.push(code)
  }
  return codes
}

export function splitInput(text) {
  const trimmed = text.trim()
  if (!trimmed) return []
  return trimmed.split("的").filter(Boolean)
}
