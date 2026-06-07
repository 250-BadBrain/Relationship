import { calculateRelationship, normalizeCodes } from "../public/engine/index.js"

const TESTS = [
  // === 基础 ===
  { input: ["爸爸"],                      expect: ["爸爸"], desc: "爸爸 => 爸爸" },
  { input: ["妈妈"],                      expect: ["妈妈"], desc: "妈妈 => 妈妈" },
  { input: ["妈妈", "妈妈"],              expect: ["外婆", "姥姥"], desc: "妈妈的妈妈 => 外婆/姥姥" },
  { input: ["爸爸", "哥哥"],              expect: ["伯父", "伯伯"], desc: "爸爸的哥哥 => 伯父/伯伯" },
  { input: ["爸爸", "弟弟"],              expect: ["叔叔"], desc: "爸爸的弟弟 => 叔叔" },
  { input: ["妈妈", "哥哥"],              expect: ["舅舅"], desc: "妈妈的哥哥 => 舅舅" },
  { input: ["妈妈", "姐姐"],              expect: ["姨妈", "阿姨"], desc: "妈妈的姐姐 => 姨妈/阿姨" },
  { input: ["爸爸", "姐姐", "儿子"],      expect: ["表兄", "表弟"], desc: "爸爸的姐姐的儿子 => 表兄/表弟" },
  { input: ["爸爸", "哥哥", "女儿"],      expect: ["堂姐", "堂妹"], desc: "爸爸的哥哥的女儿 => 堂姐/堂妹" },
  { input: ["妻子", "哥哥"],              expect: ["大舅子"], desc: "妻子的哥哥 => 大舅子" },
  { input: ["丈夫", "妹妹"],              expect: ["小姑子"], desc: "丈夫的妹妹 => 小姑子" },
  { input: ["儿子", "妻子"],              expect: ["儿媳"], desc: "儿子的妻子 => 儿媳" },
  { input: ["女儿", "丈夫"],              expect: ["女婿"], desc: "女儿的丈夫 => 女婿" },
  { input: ["哥哥", "儿子"],              expect: ["侄子"], desc: "哥哥的儿子 => 侄子" },
  { input: ["姐姐", "儿子"],              expect: ["外甥"], desc: "姐姐的儿子 => 外甥" },
  { input: ["丈夫", "妻子"],              expect: ["我"], desc: "丈夫的妻子 => 我" },
  { input: ["妻子", "丈夫"],              expect: ["我"], desc: "妻子的丈夫 => 我" },
  { input: ["妈妈", "丈夫"],              expect: ["爸爸"], opts: {selfGender:"male"}, check: (r) => r.forward.titles.includes("爸爸") && !r.warnings.some(w => w.includes("性别语义冲突")), desc: "妈妈的丈夫(男用户) => 爸爸且不误报性别冲突" },
  { input: ["爸爸", "妻子"],              expect: ["妈妈"], opts: {selfGender:"female"}, check: (r) => r.forward.titles.includes("妈妈") && !r.warnings.some(w => w.includes("性别语义冲突")), desc: "爸爸的妻子(女用户) => 妈妈且不误报性别冲突" },
  { input: ["丈夫", "丈夫"],              expectMatch: true, check: (r) => r.warnings.some(w => w.includes("男性的丈夫")), desc: "丈夫的丈夫 => 提示性别语义冲突" },
  { input: ["妻子", "妻子"],              expectMatch: true, check: (r) => r.warnings.some(w => w.includes("女性的妻子")), desc: "妻子的妻子 => 提示性别语义冲突" },
  { input: ["爸爸", "爸爸"],              expect: ["爷爷"], desc: "爸爸的爸爸 => 爷爷" },
  { input: ["爸爸", "妈妈"],              expect: ["奶奶"], desc: "爸爸的妈妈 => 奶奶" },
  { input: ["妈妈", "爸爸"],              expect: ["外公", "姥爷"], desc: "妈妈的爸爸 => 外公/姥爷" },
  { input: ["爸爸", "姐姐"],              expect: ["姑妈", "姑姑"], desc: "爸爸的姐姐 => 姑妈/姑姑" },
  { input: ["哥哥", "女儿"],              expect: ["侄女"], desc: "哥哥的女儿 => 侄女" },
  { input: ["妹妹", "儿子"],              expect: ["外甥"], desc: "妹妹的儿子 => 外甥" },

  // === 直系祖先（动态生成） ===
  { input: ["爸爸", "爸爸", "爸爸"],      expect: ["曾祖父", "太爷爷"], desc: "爸爸的爸爸的爸爸 => 曾祖父/太爷爷" },
  { input: ["爸爸", "爸爸", "妈妈"],      expect: ["曾祖母", "太奶奶"], desc: "爸爸的爸爸的妈妈 => 曾祖母/太奶奶" },
  { input: ["爸爸", "妈妈", "爸爸"],      expect: ["曾外祖父"], desc: "爸爸的妈妈的父亲 => 曾外祖父" },
  { input: ["妈妈", "爸爸", "爸爸"],      expect: ["外曾祖父"], desc: "妈妈的爸爸的爸爸 => 外曾祖父" },
  { input: ["妈妈", "妈妈", "爸爸"],      expect: ["外曾外祖父"], desc: "妈妈的妈妈的爸爸 => 外曾外祖父" },
  { input: ["妈妈", "妈妈", "妈妈"],      expect: ["外曾外祖母"], desc: "妈妈的妈妈的妈妈 => 外曾外祖母" },
  { input: ["爸爸", "爸爸", "爸爸", "爸爸"], expect: ["高祖父"], desc: "四代祖先 => 高祖父" },
  { input: ["爸爸", "爸爸", "爸爸", "爸爸", "爸爸"], expect: ["天祖父"], desc: "五代祖先 => 天祖父" },

  // === 直系后代（动态生成） ===
  { input: ["儿子", "儿子", "儿子"],      expect: ["曾孙"], desc: "儿子的儿子的儿子 => 曾孙" },
  { input: ["儿子", "儿子", "儿子", "儿子"], expect: ["玄孙"], desc: "儿子的儿子的儿子的儿子 => 玄孙" },
  { input: ["儿子", "儿子", "女儿"],      expect: ["曾孙女"], desc: "儿子的儿子的女儿 => 曾孙女" },
  { input: ["儿子", "女儿", "儿子"],      expect: ["曾外孙"], desc: "儿子的女儿的儿子 => 曾外孙" },
  { input: ["女儿", "女儿", "儿子"],      expect: ["外曾外孙"], desc: "女儿的女儿的儿子 => 外曾外孙" },
  { input: ["女儿", "女儿", "女儿"],      expect: ["外曾外孙女"], desc: "女儿的女儿的女儿 => 外曾外孙女" },
  { input: ["儿子", "儿子", "儿子", "儿子", "儿子"], expect: ["来孙"], desc: "五代后代 => 来孙" },

  // === 同辈链 ===
  { input: ["妹妹", "弟弟"],              expect: ["弟弟"], opts: {}, desc: "妹妹的弟弟 => 弟弟" },
  { input: ["弟弟", "妹妹"],              expect: ["妹妹"], desc: "弟弟的妹妹 => 妹妹" },
  { input: ["哥哥", "姐姐"],              expect: ["姐姐"], desc: "哥哥的姐姐 => 姐姐" },
  { input: ["姐姐", "哥哥"],              expect: ["哥哥"], desc: "姐姐的哥哥 => 哥哥" },
  { input: ["哥哥", "弟弟"],              expect: ["我", "弟弟"], opts: {selfGender:"male"}, desc: "哥哥的弟弟(男) => 我/弟弟" },
  { input: ["哥哥", "弟弟"],              expect: ["弟弟"], opts: {selfGender:"female"}, desc: "哥哥的弟弟(女) => 弟弟" },
  { input: ["妹妹", "姐姐"],              expect: ["我", "姐姐"], opts: {selfGender:"female"}, desc: "妹妹的姐姐(女) => 我/姐姐" },
  { input: ["妹妹", "姐姐"],              expect: ["姐姐"], opts: {selfGender:"male"}, desc: "妹妹的姐姐(男) => 姐姐" },
  { input: ["哥哥", "妹妹"],              expect: ["我", "妹妹"], opts: {selfGender:"female"}, desc: "哥哥的妹妹(女) => 我/妹妹" },
  { input: ["姐姐", "弟弟"],              expect: ["我", "弟弟"], opts: {selfGender:"male"}, desc: "姐姐的弟弟(男) => 我/弟弟" },
  { input: ["弟弟", "哥哥"],              expect: ["我", "哥哥"], opts: {selfGender:"male"}, desc: "弟弟的哥哥(男) => 我/哥哥" },
  { input: ["妹妹", "弟弟"],              expect: ["弟弟"], desc: "妹妹的弟弟 => 弟弟 (确认)" },

  // === 父母子女 ===
  { input: ["爸爸", "儿子"],              expect: ["我", "哥哥", "弟弟"], opts: {selfGender:"male"}, desc: "爸爸的儿子(男) => 我/哥哥/弟弟" },
  { input: ["爸爸", "儿子"],              expect: ["哥哥", "弟弟"], opts: {selfGender:"female"}, desc: "爸爸的儿子(女) => 哥哥/弟弟" },
  { input: ["爸爸", "女儿"],              expect: ["我", "姐姐", "妹妹"], opts: {selfGender:"female"}, desc: "爸爸的女儿(女) => 我/姐姐/妹妹" },
  { input: ["爸爸", "女儿"],              expect: ["姐姐", "妹妹"], opts: {selfGender:"male"}, desc: "爸爸的女儿(男) => 姐姐/妹妹" },
  { input: ["妈妈", "儿子"],              expect: ["我", "哥哥", "弟弟"], opts: {selfGender:"male"}, desc: "妈妈的 sons(男) => 我/哥哥/弟弟" },
  { input: ["妈妈", "儿子"],              expect: ["哥哥", "弟弟"], opts: {selfGender:"female"}, desc: "妈妈的 sons(女) => 哥哥/弟弟" },

  // === 子女父母 ===
  { input: ["儿子", "爸爸"],              expect: ["我"], opts: {selfGender:"male"}, desc: "儿子的爸爸(男) => 我" },
  { input: ["儿子", "爸爸"],              expect: ["丈夫"], opts: {selfGender:"female"}, desc: "儿子的爸爸(女) => 丈夫" },
  { input: ["儿子", "妈妈"],              expect: ["我"], opts: {selfGender:"female"}, desc: "儿子的妈妈(女) => 我" },
  { input: ["儿子", "妈妈"],              expect: ["妻子"], opts: {selfGender:"male"}, desc: "儿子的妈妈(男) => 妻子" },
  { input: ["女儿", "爸爸"],              expect: ["我"], opts: {selfGender:"male"}, desc: "女儿的爸爸(男) => 我" },
  { input: ["女儿", "妈妈"],              expect: ["我"], opts: {selfGender:"female"}, desc: "女儿的妈妈(女) => 我" },

  // === 旁系扩展 ===
  { input: ["爸爸", "爸爸", "哥哥"],      expect: ["伯祖父", "伯公"], desc: "爷爷的哥哥 => 伯祖父/伯公" },
  { input: ["爸爸", "妈妈", "哥哥"],      expect: ["舅爷", "舅公"], desc: "奶奶的哥哥 => 舅爷/舅公" },
  { input: ["妈妈", "妈妈", "哥哥"],      expect: ["舅外公"], desc: "外婆的哥哥 => 舅外公" },
  { input: ["爸爸", "爸爸", "儿子"],      expect: ["爸爸", "伯父", "叔叔"], desc: "爷爷的儿子 => 爸爸/伯父/叔叔" },
  { input: ["爸爸", "妈妈", "女儿"],      expect: ["姑妈", "姑姑"], desc: "奶奶的女儿 => 姑妈/姑姑" },
  { input: ["妈妈", "爸爸", "儿子"],      expect: ["舅舅"], desc: "外公的儿子 => 舅舅" },
  { input: ["妈妈", "妈妈", "女儿"],      expect: ["妈妈", "姨妈", "阿姨"], desc: "外婆的女儿 => 妈妈/姨妈/阿姨" },
  { input: ["哥哥", "儿子", "儿子"],      expect: ["侄孙"], desc: "侄子的儿子 => 侄孙" },
  { input: ["姐姐", "女儿", "女儿"],      expect: ["外甥外孙女"], desc: "外甥女的女儿 => 外甥外孙女" },
  { input: ["妻子", "姐姐", "丈夫"],      expect: ["连襟"], desc: "妻子的姐姐的丈夫 => 连襟" },
  { input: ["丈夫", "哥哥", "妻子"],      expect: ["妯娌", "嫂子"], opts: {selfGender:"female"}, desc: "丈夫的哥哥的妻子 => 妯娌/嫂子" },
  { input: ["妻子", "儿子"],              expect: ["儿子", "继子"], opts: {selfGender:"male"}, desc: "妻子的儿子 => 儿子/继子" },
  { input: ["丈夫", "女儿"],              expect: ["女儿", "继女"], opts: {selfGender:"female"}, desc: "丈夫的女儿 => 女儿/继女" },

  // === 父/母的兄弟姐妹的孩子（堂表） ===
  { input: ["爸爸", "哥哥", "儿子"],      expect: ["堂兄", "堂弟"], opts: {relativeAge:"unknown"}, desc: "爸爸的哥哥的儿子 => 堂兄/堂弟" },
  { input: ["妈妈", "哥哥", "女儿"],      expect: ["表姐", "表妹"], opts: {relativeAge:"unknown"}, desc: "妈妈的哥哥的女儿 => 表姐/表妹" },
  { input: ["妈妈", "姐姐", "儿子"],      expect: ["表兄", "表弟"], opts: {relativeAge:"unknown"}, desc: "妈妈的姐姐的儿子 => 表兄/表弟" },
  { input: ["妈妈", "妹妹", "女儿"],      expect: ["表姐", "表妹"], opts: {relativeAge:"unknown"}, desc: "妈妈的妹妹的女儿 => 表姐/表妹" },
  { input: ["爸爸", "姐姐", "女儿"],      expect: ["表姐", "表妹"], desc: "爸爸的姐姐的女儿 => 表姐/表妹" },

  // === 描述性 fallback ===
  { input: ["妹妹", "丈夫", "爸爸"],      expectMatch: true, check: (r) => r.forward.titles[0].includes("妹夫"), desc: "妹妹的丈夫的爸爸 => 妹夫的爸爸" },
  { input: ["哥哥", "妻子", "妈妈"],      expectMatch: true, check: (r) => r.forward.titles[0].includes("嫂子"), desc: "哥哥的妻子的妈妈 => 嫂子的妈妈" },
  { input: ["妹妹", "丈夫", "哥哥"],      expectMatch: true, check: (r) => r.forward.titles[0].includes("妹夫") && r.forward.titles[0].includes("哥哥"), desc: "妹妹的丈夫的哥哥 => 妹夫的哥哥" },

  // === 归一化验证 ===
  { normalize: ["s","w"], expectNorm: ["s","w"], desc: "s,w 不归一化" },
  { normalize: ["d","h"], expectNorm: ["d","h"], desc: "d,h 不归一化" },
  { normalize: ["ob","f"], expectNorm: ["f"], desc: "ob,f => f" },
  { normalize: ["ob","m"], expectNorm: ["m"], desc: "ob,m => m" },
  { normalize: ["f","w"], expectNorm: ["m"], desc: "f,w => m" },
  { normalize: ["m","h"], expectNorm: ["f"], desc: "m,h => f" },
]

function run() {
  let passed = 0
  let failed = 0
  const results = []

  for (const t of TESTS) {
    try {
      if (t.normalize) {
        const n = normalizeCodes(t.normalize)
        const ok = JSON.stringify(n) === JSON.stringify(t.expectNorm)
        if (ok) { passed++; results.push(`✓ ${t.desc}`) }
        else { failed++; results.push(`✗ ${t.desc} —— 期待 [${t.expectNorm.join(", ")}]，得到 [${n.join(", ")}]`) }
      } else if (t.check) {
        const result = calculateRelationship(t.input, t.opts || {})
        if (t.expectMatch !== undefined && result.forward.matched !== t.expectMatch) {
          failed++; results.push(`✗ ${t.desc} —— matched=${result.forward.matched}`)
        } else if (t.check(result)) {
          passed++; results.push(`✓ ${t.desc}`)
        } else {
          failed++; results.push(`✗ ${t.desc} —— check 失败: ${JSON.stringify(result.forward.titles)}`)
        }
      } else {
        const result = calculateRelationship(t.input, t.opts || { region: "general" })
        const got = result.forward.titles
        const match = t.expect.some(e => got.includes(e))
        if (match) { passed++; results.push(`✓ ${t.desc}`) }
        else { failed++; results.push(`✗ ${t.desc} —— 期待包含 [${t.expect.join(", ")}]，实际得到 [${got.join(", ")}]`) }
      }
    } catch (e) {
      failed++
      results.push(`✗ ${t.desc} —— 报错：${e.message}`)
    }
  }

  results.push("")
  results.push(`通过：${passed} / ${TESTS.length}，失败：${failed}`)
  console.log(results.join("\n"))
  return { passed, failed, total: TESTS.length }
}

if (typeof window !== "undefined") {
  window.runRelationshipTests = run
}

export default run
