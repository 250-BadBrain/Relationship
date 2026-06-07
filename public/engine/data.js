export const CODE_INFO = {
  f:  { name: "爸爸", gender: "male",   generation: 1 },
  m:  { name: "妈妈", gender: "female", generation: 1 },
  ob: { name: "哥哥", gender: "male",   generation: 0 },
  lb: { name: "弟弟", gender: "male",   generation: 0 },
  os: { name: "姐姐", gender: "female", generation: 0 },
  ls: { name: "妹妹", gender: "female", generation: 0 },
  h:  { name: "丈夫", gender: "male",   generation: 0 },
  w:  { name: "妻子", gender: "female", generation: 0 },
  s:  { name: "儿子", gender: "male",   generation: -1 },
  d:  { name: "女儿", gender: "female", generation: -1 }
}

export const MALE_CODES = new Set(["f", "ob", "lb", "h", "s"])
export const FEMALE_CODES = new Set(["m", "os", "ls", "w", "d"])
export const SIBLING_CODES = new Set(["ob", "os", "lb", "ls"])
export const PARENT_CODES = new Set(["f", "m"])
export const CHILD_CODES = new Set(["s", "d"])

export const TOKEN_TO_CODE = {
  爸爸: "f", 妈妈: "m",
  哥哥: "ob", 姐姐: "os", 弟弟: "lb", 妹妹: "ls",
  丈夫: "h", 妻子: "w",
  儿子: "s", 女儿: "d"
}

export const CODE_TO_TOKEN = {
  f: "爸爸", m: "妈妈",
  ob: "哥哥", os: "姐姐", lb: "弟弟", ls: "妹妹",
  h: "丈夫", w: "妻子",
  s: "儿子", d: "女儿"
}

export const BASIC_TOKENS = ["爸爸", "妈妈", "哥哥", "姐姐", "弟弟", "妹妹", "丈夫", "妻子", "儿子", "女儿"]

export const ANCESTOR_PREFIXES = [, "", "", "曾", "高", "天", "烈", "太", "远", "鼻"]
export const DESCENDANT_PREFIXES = [, "", "", "曾", "玄", "来", "晜", "仍", "云", "耳"]

const T = (name, opts = {}) => ({ name, ...opts })

/* ==================== 直系 ==================== */
const DIRECT_MAP = {
  "f":     { titles: [T("爸爸")], confidence: "exact", notes: [] },
  "m":     { titles: [T("妈妈")], confidence: "exact", notes: [] },
  "f-f":   { titles: [T("爷爷")], confidence: "exact", notes: [] },
  "f-m":   { titles: [T("奶奶")], confidence: "exact", notes: [] },
  "m-f":   { titles: [T("外公"), T("姥爷", { region: "north" })], confidence: "exact", notes: [] },
  "m-m":   { titles: [T("外婆"), T("姥姥", { region: "north" })], confidence: "exact", notes: [] },
  "s":     { titles: [T("儿子")], confidence: "exact", notes: [] },
  "d":     { titles: [T("女儿")], confidence: "exact", notes: [] },
  "s-s":   { titles: [T("孙子")], confidence: "exact", notes: [] },
  "s-d":   { titles: [T("孙女")], confidence: "exact", notes: [] },
  "d-s":   { titles: [T("外孙")], confidence: "exact", notes: [] },
  "d-d":   { titles: [T("外孙女")], confidence: "exact", notes: [] },
}

/* ==================== 兄弟姐妹 ==================== */
const SIBLING_MAP = {
  "ob":    { titles: [T("哥哥")], confidence: "exact", notes: [] },
  "lb":    { titles: [T("弟弟")], confidence: "exact", notes: [] },
  "os":    { titles: [T("姐姐")], confidence: "exact", notes: [] },
  "ls":    { titles: [T("妹妹")], confidence: "exact", notes: [] },
}

/* ==================== 父系旁系 ==================== */
const PATERNAL_MAP = {
  "f-ob":  { titles: [T("伯父"), T("伯伯")], confidence: "exact", notes: [] },
  "f-lb":  { titles: [T("叔叔")], confidence: "exact", notes: [] },
  "f-os":  { titles: [T("姑妈"), T("姑姑")], confidence: "exact", notes: [] },
  "f-ls":  { titles: [T("姑妈"), T("姑姑")], confidence: "exact", notes: [] },
  "f-ob-w": { titles: [T("伯母")], confidence: "exact", notes: [] },
  "f-lb-w": { titles: [T("婶婶")], confidence: "exact", notes: [] },
  "f-os-h": { titles: [T("姑父")], confidence: "exact", notes: [] },
  "f-ls-h": { titles: [T("姑父")], confidence: "exact", notes: [] },
}

/* ==================== 母系旁系 ==================== */
const MATERNAL_MAP = {
  "m-ob":  { titles: [T("舅舅")], confidence: "exact", notes: [] },
  "m-lb":  { titles: [T("舅舅")], confidence: "exact", notes: [] },
  "m-os":  { titles: [T("姨妈"), T("阿姨")], confidence: "exact", notes: [] },
  "m-ls":  { titles: [T("姨妈"), T("阿姨")], confidence: "exact", notes: [] },
  "m-ob-w": { titles: [T("舅妈")], confidence: "exact", notes: [] },
  "m-lb-w": { titles: [T("舅妈")], confidence: "exact", notes: [] },
  "m-os-h": { titles: [T("姨父")], confidence: "exact", notes: [] },
  "m-ls-h": { titles: [T("姨父")], confidence: "exact", notes: [] },
}

/* ==================== 配偶 ==================== */
const SPOUSE_MAP = {
  "h":     { titles: [T("丈夫")], confidence: "exact", notes: [] },
  "w":     { titles: [T("妻子")], confidence: "exact", notes: [] },
}

/* ==================== 平辈晚辈 ==================== */
const NIECE_NEPHEW_MAP = {
  "ob-s":  { titles: [T("侄子")], confidence: "exact", notes: [] },
  "ob-d":  { titles: [T("侄女")], confidence: "exact", notes: [] },
  "lb-s":  { titles: [T("侄子")], confidence: "exact", notes: [] },
  "lb-d":  { titles: [T("侄女")], confidence: "exact", notes: [] },
  "os-s":  { titles: [T("外甥")], confidence: "exact", notes: [] },
  "os-d":  { titles: [T("外甥女")], confidence: "exact", notes: [] },
  "ls-s":  { titles: [T("外甥")], confidence: "exact", notes: [] },
  "ls-d":  { titles: [T("外甥女")], confidence: "exact", notes: [] },
}

/* ==================== 姻亲 ==================== */
const INLAW_MAP = {
  "h-f":   { titles: [T("公公")], confidence: "exact", notes: [] },
  "h-m":   { titles: [T("婆婆")], confidence: "exact", notes: [] },
  "w-f":   { titles: [T("岳父")], confidence: "exact", notes: [] },
  "w-m":   { titles: [T("岳母")], confidence: "exact", notes: [] },
  "s-w":   { titles: [T("儿媳")], confidence: "exact", notes: [] },
  "d-h":   { titles: [T("女婿")], confidence: "exact", notes: [] },
  "ob-w":  { titles: [T("嫂子")], confidence: "exact", notes: [] },
  "lb-w":  { titles: [T("弟媳")], confidence: "exact", notes: [] },
  "os-h":  { titles: [T("姐夫")], confidence: "exact", notes: [] },
  "ls-h":  { titles: [T("妹夫")], confidence: "exact", notes: [] },
  "w-ob":  { titles: [T("大舅子")], confidence: "exact", notes: [] },
  "w-lb":  { titles: [T("小舅子")], confidence: "exact", notes: [] },
  "w-os":  { titles: [T("大姨子")], confidence: "exact", notes: [] },
  "w-ls":  { titles: [T("小姨子")], confidence: "exact", notes: [] },
  "h-ob":  { titles: [T("大伯子")], confidence: "exact", notes: [] },
  "h-lb":  { titles: [T("小叔子")], confidence: "exact", notes: [] },
  "h-os":  { titles: [T("大姑姐")], confidence: "exact", notes: [] },
  "h-ls":  { titles: [T("小姑子")], confidence: "exact", notes: [] },
}

/* ==================== 堂表 ==================== */
const COUSIN_MAP = {
  "f-ob-s": { titles: [T("堂兄", { ageCondition: "younger" }), T("堂弟", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "f-lb-s": { titles: [T("堂兄", { ageCondition: "younger" }), T("堂弟", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "f-ob-d": { titles: [T("堂姐", { ageCondition: "younger" }), T("堂妹", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "f-lb-d": { titles: [T("堂姐", { ageCondition: "younger" }), T("堂妹", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "f-os-s": { titles: [T("表兄", { ageCondition: "younger" }), T("表弟", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "f-ls-s": { titles: [T("表兄", { ageCondition: "younger" }), T("表弟", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "f-os-d": { titles: [T("表姐", { ageCondition: "younger" }), T("表妹", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "f-ls-d": { titles: [T("表姐", { ageCondition: "younger" }), T("表妹", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "m-ob-s": { titles: [T("表兄", { ageCondition: "younger" }), T("表弟", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "m-lb-s": { titles: [T("表兄", { ageCondition: "younger" }), T("表弟", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "m-ob-d": { titles: [T("表姐", { ageCondition: "younger" }), T("表妹", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "m-lb-d": { titles: [T("表姐", { ageCondition: "younger" }), T("表妹", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "m-os-s": { titles: [T("表兄", { ageCondition: "younger" }), T("表弟", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "m-ls-s": { titles: [T("表兄", { ageCondition: "younger" }), T("表弟", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "m-os-d": { titles: [T("表姐", { ageCondition: "younger" }), T("表妹", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
  "m-ls-d": { titles: [T("表姐", { ageCondition: "younger" }), T("表妹", { ageCondition: "older" })], confidence: "ambiguous", notes: ["需要根据对方年龄判断"] },
}

/* ==================== 祖辈旁系 ==================== */
const ANCESTOR_BRANCH_MAP = {
  "f-f-ob": { titles: [T("伯祖父"), T("伯公")], confidence: "exact", notes: [] },
  "f-f-lb": { titles: [T("叔祖父"), T("叔公")], confidence: "exact", notes: [] },
  "f-f-os": { titles: [T("姑奶奶")], confidence: "exact", notes: [] },
  "f-f-ls": { titles: [T("姑奶奶")], confidence: "exact", notes: [] },
  "f-m-ob": { titles: [T("舅爷"), T("舅公")], confidence: "exact", notes: [] },
  "f-m-lb": { titles: [T("舅爷"), T("舅公")], confidence: "exact", notes: [] },
  "f-m-os": { titles: [T("姨奶奶")], confidence: "exact", notes: [] },
  "f-m-ls": { titles: [T("姨奶奶")], confidence: "exact", notes: [] },
  "m-f-ob": { titles: [T("外伯祖父"), T("外舅公")], confidence: "exact", notes: [] },
  "m-f-lb": { titles: [T("外叔祖父"), T("外舅公")], confidence: "exact", notes: [] },
  "m-f-os": { titles: [T("外姑奶奶")], confidence: "exact", notes: [] },
  "m-f-ls": { titles: [T("外姑奶奶")], confidence: "exact", notes: [] },
  "m-m-ob": { titles: [T("舅外公")], confidence: "exact", notes: [] },
  "m-m-lb": { titles: [T("舅外公")], confidence: "exact", notes: [] },
  "m-m-os": { titles: [T("姨外婆")], confidence: "exact", notes: [] },
  "m-m-ls": { titles: [T("姨外婆")], confidence: "exact", notes: [] },
}

/* ==================== 祖辈旁系配偶 ==================== */
const ANCESTOR_SPOUSE_MAP = {
  "f-f-ob-w": { titles: [T("伯祖母"), T("伯婆")], confidence: "exact", notes: [] },
  "f-f-lb-w": { titles: [T("叔祖母"), T("叔婆")], confidence: "exact", notes: [] },
  "f-f-os-h": { titles: [T("姑爷爷"), T("姑祖父")], confidence: "exact", notes: [] },
  "f-f-ls-h": { titles: [T("姑爷爷"), T("姑祖父")], confidence: "exact", notes: [] },
  "f-m-ob-w": { titles: [T("舅婆"), T("舅祖母")], confidence: "exact", notes: [] },
  "f-m-lb-w": { titles: [T("舅婆"), T("舅祖母")], confidence: "exact", notes: [] },
  "f-m-os-h": { titles: [T("姨爷爷"), T("姨祖父")], confidence: "exact", notes: [] },
  "f-m-ls-h": { titles: [T("姨爷爷"), T("姨祖父")], confidence: "exact", notes: [] },
  "m-m-ob-w": { titles: [T("舅外婆")], confidence: "exact", notes: [] },
  "m-m-lb-w": { titles: [T("舅外婆")], confidence: "exact", notes: [] },
  "m-m-os-h": { titles: [T("姨外公")], confidence: "exact", notes: [] },
  "m-m-ls-h": { titles: [T("姨外公")], confidence: "exact", notes: [] },
}

/* ==================== 堂表下一代 ==================== */
const COUSIN_CHILD_MAP = {
  "f-ob-s-s": { titles: [T("堂侄")], confidence: "exact", notes: [] },
  "f-ob-s-d": { titles: [T("堂侄女")], confidence: "exact", notes: [] },
  "f-ob-d-s": { titles: [T("堂外甥")], confidence: "exact", notes: [] },
  "f-ob-d-d": { titles: [T("堂外甥女")], confidence: "exact", notes: [] },
  "f-lb-s-s": { titles: [T("堂侄")], confidence: "exact", notes: [] },
  "f-lb-s-d": { titles: [T("堂侄女")], confidence: "exact", notes: [] },
  "f-lb-d-s": { titles: [T("堂外甥")], confidence: "exact", notes: [] },
  "f-lb-d-d": { titles: [T("堂外甥女")], confidence: "exact", notes: [] },
  "m-ob-s-s": { titles: [T("表侄")], confidence: "exact", notes: [] },
  "m-ob-s-d": { titles: [T("表侄女")], confidence: "exact", notes: [] },
  "m-ob-d-s": { titles: [T("表外甥")], confidence: "exact", notes: [] },
  "m-ob-d-d": { titles: [T("表外甥女")], confidence: "exact", notes: [] },
  "m-lb-s-s": { titles: [T("表侄")], confidence: "exact", notes: [] },
  "m-lb-s-d": { titles: [T("表侄女")], confidence: "exact", notes: [] },
  "m-lb-d-s": { titles: [T("表外甥")], confidence: "exact", notes: [] },
  "m-lb-d-d": { titles: [T("表外甥女")], confidence: "exact", notes: [] },
  "m-os-s-s": { titles: [T("表侄")], confidence: "exact", notes: [] },
  "m-os-s-d": { titles: [T("表侄女")], confidence: "exact", notes: [] },
  "m-os-d-s": { titles: [T("表外甥")], confidence: "exact", notes: [] },
  "m-os-d-d": { titles: [T("表外甥女")], confidence: "exact", notes: [] },
  "m-ls-s-s": { titles: [T("表侄")], confidence: "exact", notes: [] },
  "m-ls-s-d": { titles: [T("表侄女")], confidence: "exact", notes: [] },
  "m-ls-d-s": { titles: [T("表外甥")], confidence: "exact", notes: [] },
  "m-ls-d-d": { titles: [T("表外甥女")], confidence: "exact", notes: [] },
  "f-os-s-s": { titles: [T("表侄")], confidence: "exact", notes: [] },
  "f-os-s-d": { titles: [T("表侄女")], confidence: "exact", notes: [] },
  "f-os-d-s": { titles: [T("表外甥")], confidence: "exact", notes: [] },
  "f-os-d-d": { titles: [T("表外甥女")], confidence: "exact", notes: [] },
  "f-ls-s-s": { titles: [T("表侄")], confidence: "exact", notes: [] },
  "f-ls-s-d": { titles: [T("表侄女")], confidence: "exact", notes: [] },
  "f-ls-d-s": { titles: [T("表外甥")], confidence: "exact", notes: [] },
  "f-ls-d-d": { titles: [T("表外甥女")], confidence: "exact", notes: [] },
}

/* ==================== 侄甥下一代 ==================== */
const NIECE_NEPHEW_CHILD_MAP = {
  "ob-s-s": { titles: [T("侄孙")], confidence: "exact", notes: [] },
  "ob-s-d": { titles: [T("侄孙女")], confidence: "exact", notes: [] },
  "ob-d-s": { titles: [T("侄外孙")], confidence: "exact", notes: [] },
  "ob-d-d": { titles: [T("侄外孙女")], confidence: "exact", notes: [] },
  "lb-s-s": { titles: [T("侄孙")], confidence: "exact", notes: [] },
  "lb-s-d": { titles: [T("侄孙女")], confidence: "exact", notes: [] },
  "lb-d-s": { titles: [T("侄外孙")], confidence: "exact", notes: [] },
  "lb-d-d": { titles: [T("侄外孙女")], confidence: "exact", notes: [] },
  "os-s-s": { titles: [T("外甥孙")], confidence: "exact", notes: [] },
  "os-s-d": { titles: [T("外甥孙女")], confidence: "exact", notes: [] },
  "os-d-s": { titles: [T("外甥外孙")], confidence: "exact", notes: [] },
  "os-d-d": { titles: [T("外甥外孙女")], confidence: "exact", notes: [] },
  "ls-s-s": { titles: [T("外甥孙")], confidence: "exact", notes: [] },
  "ls-s-d": { titles: [T("外甥孙女")], confidence: "exact", notes: [] },
  "ls-d-s": { titles: [T("外甥外孙")], confidence: "exact", notes: [] },
  "ls-d-d": { titles: [T("外甥外孙女")], confidence: "exact", notes: [] },
}

/* ==================== 姻亲补充 ==================== */
const EXTRA_INLAW_MAP = {
  "w-os-h": { titles: [T("连襟")], confidence: "exact", notes: [] },
  "w-ls-h": { titles: [T("连襟")], confidence: "exact", notes: [] },
  "h-ob-w": { titles: [T("妯娌"), T("嫂子")], confidence: "exact", notes: [] },
  "h-lb-w": { titles: [T("妯娌"), T("弟媳")], confidence: "exact", notes: [] },
}

export const DICTIONARY = Object.assign({},
  DIRECT_MAP, SIBLING_MAP, PATERNAL_MAP, MATERNAL_MAP, SPOUSE_MAP,
  NIECE_NEPHEW_MAP, INLAW_MAP, COUSIN_MAP,
  ANCESTOR_BRANCH_MAP, ANCESTOR_SPOUSE_MAP,
  COUSIN_CHILD_MAP, NIECE_NEPHEW_CHILD_MAP, EXTRA_INLAW_MAP
)
