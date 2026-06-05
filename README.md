# 中文亲属关系计算器

纯前端中文亲属关系计算器。支持通过按钮选择关系链，计算"我称呼 TA"和"TA 称呼我"。

## 项目结构

```
Relationship/
├── public/                        # Cloudflare Pages 生产发布目录
│   ├── index.html                 # 生产页面（不含测试脚本）
│   ├── app.js                     # UI 逻辑（DOM、事件绑定、渲染）
│   ├── styles.css                 # 页面样式
│   └── engine/                    # 核心计算引擎（唯一源码）
│       ├── data.js                # 基础关系、称呼词典
│       ├── parser.js              # 中文输入转 code
│       ├── normalize.js           # 关系链归一化
│       ├── resolver.js            # 正向称呼解析
│       ├── reverse.js             # 反向称呼解析
│       ├── index.js               # 统一入口 calculateRelationship()
│       └── stats.js               # 统计收集器
├── tests/                         # 测试代码（不进入生产环境）
│   ├── tests.js                   # 81 条标准测试
│   └── randomTests.js             # 压力/极端/反向/fallback 测试
├── datasets/                      # 测试数据集
├── docs/                          # 文档
├── index.html                     # 开发版入口（加载测试脚本）
├── test.html                      # 本地测试页（按钮触发全部测试）
├── .gitignore
├── CHANGELOG.md
├── LICENSE
└── README.md
```

- `public/` 是唯一的生产代码目录，Cloudflare Pages 直接发布此目录
- `tests/` 仅用于本地开发测试，不进入生产环境
- 整个项目只有一份 `app.js`、`styles.css`、`engine/`，均位于 `public/` 下

## 本地开发

```bash
# 启动 HTTP 服务器（ES Module 需要）
npx serve .
# 或
python -m http.server 8080
```

打开 `http://localhost:8080/` 使用开发版（含测试脚本）。

打开 `http://localhost:8080/test.html` 运行测试套件（按钮触发）。

### 控制台测试

```js
window.runRelationshipTests()   // 81 条标准测试
window.runStressTest(10000)     // 10000 次压力测试
window.runLoopTests()           // 死循环检测
window.runExtremeTests()        // 极端关系测试
window.runReverseTests()        // 反向称呼测试
window.runFallbackTests()       // 描述性 fallback 测试
window.showRelationshipStats()  // 统计报告
window.generateCoverageReport() // 覆盖率报告
```

## 部署到 Cloudflare Pages

| 配置项 | 值 |
|---|---|
| Framework preset | **None** |
| Build command | **（留空）** |
| Build output directory | **public** |

部署步骤：

1. 将本仓库推送到 GitHub
2. 在 Cloudflare Dashboard 中创建 Pages 项目
3. 选择 GitHub 仓库
4. Framework preset 选择 **None**
5. Build command **留空**
6. Build output directory 填写 **public**
7. 点击部署

之后每次推送 main 分支，Cloudflare Pages 自动将 `public/` 目录部署到生产环境。无需任何构建步骤。

## 设计说明

- 纯 HTML/CSS/JavaScript，无后端，无构建工具，无 npm 依赖
- ES Module 组织代码，`engine/` 中各模块职责清晰
- 称呼词典采用数据表驱动（14 个分类 Map）
- 直系祖先/后代基于辈分规则动态生成（支持至第 9 代）
- sibling 链基于 age offset 推导长幼关系
- 未命中的关系链通过最长前缀匹配生成描述性称呼
