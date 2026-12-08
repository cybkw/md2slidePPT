# md2slide 项目规范

## 项目定位与核心功能

基于 Node.js 20+ 与 TypeScript 的单文件离线 HTML 演示文稿生成器，将普通 Markdown 自动排成克制的杂志风或手绘技术笔记风幻灯片，并预留向静默 PDF 导出与 Electron 桌面端演进的清晰分层边界。

- 普通 Markdown 零改造自动分页（`#` / `##`，兼容 `---` 手动分页）与语义版式推断
- 四内置主题包：`editorial-light`（极简杂志风）、`handdrawn-paper`（手绘技术笔记风）、`handdrawn-eink`（仿墨水屏手绘风）与 `aurora-dark`（深空极光风）
- 单文件离线 HTML 与静默矢量 PDF 双交付：静态代码高亮（Shiki）、离线公式（KaTeX）、按需内联 Mermaid（支持 `handDrawn` 手绘模式）、本地图片 Base64 内联、极简原生播放器（~5.2 KB，内置轻量级手机竖屏流式阅读模式）、零依赖 CDP 静默 PDF 导出（`src/cli/pdf.ts`）与自动化三关验收脚本（`scripts/check-slides.mjs`）

## 核心目录结构

```text
md2slide/
├── src/
│   ├── core/          # 纯 TS 转换内核（parser / splitter / classifier / renderer / bundler）
│   ├── themes/        # 可插拔 Theme Pack（editorial-light / handdrawn-paper / handdrawn-eink / aurora-dark / registry）
│   ├── player/        # 离线单文件 HTML 内联的极简原生播放器（零前端框架）
│   └── cli/           # CLI 命令入口与本地相对路径图片解析器
├── scripts/           # 自动化三关验收脚本（check-slides.mjs：溢屏 / 字号底线 / 截图）
├── skills/            # 对外开放的标准 Agent Skill 技能包（skills/md2slide/）
├── examples/          # 示例样稿与本地演示输出（examples/out/ 已忽略不入库）
├── tests/             # Vitest 单元测试
├── workflows/         # 项目专属 AI 工作流规则（日常改字与风格切换 SOP）
└── docs/              # 现行产品与使用教程文档（skill-guide.md 等）
```

## 文档入口

- 项目说明与使用手册：`README.md`
- 开放 Skill 安装与使用教程：`docs/skill-guide.md`
- 开放 Skill 入口：`skills/md2slide/SKILL.md`
- 当前进度与验证快照：`ROADMAP.md`
- 日常改字与换风格工作流：`workflows/deck-iteration.md`
- 第三方视觉体系与开源署名：`NOTICE.md`

## 约定与注意事项

- **包管理与模块规范**：使用 `npm` 与 Node ESM（`type: "module"`），相对导入保留 `.js` 扩展名；构建产物统一输出至 `dist/`（不手动编辑 `dist/`）。
- **核心与平台解耦**：`src/core/` 与 `src/themes/` 不直接依赖 Electron、React 或 CLI 文件系统读写；本地图片读取通过 `CompileOptions.resolveAsset` 注入。
- **内容与风格分离**：日常改字仅编辑 `.md` 原稿（布局与备注用标准 HTML 注释）；换风格或新增主题只通过 `src/themes/` 的 `ThemePack` 扩展，详见 `workflows/deck-iteration.md`。
- **单文件播放器体积纪律**：`src/player/` 保持纯原生 TypeScript/CSS，不得引入 React 或重型 UI 库，避免导出 HTML 膨胀。
- **常见雷区**：
  - Mermaid 测量文字宽高会受父容器 `transform: scale(...)` 影响；`src/player/runtime.ts` 在运行 `mermaid.run()` 前必须先临时恢复 `scale(1)` 并使用 `htmlLabels: false`，否则中文节点右侧会被裁切。
  - 主题 CSS 放在 `*.css.ts` 模块中导出，避免 `tsup`、`tsx` 与 `vitest` 之间因 `.css` 加载器差异导致路径或导入失败。
  - `.slide-math-block` 必须同时设置 `overflow-x: auto; overflow-y: hidden;` 并压缩 `.katex-display` 上下边距，避免块级公式右侧出现多余垂直滚动条。
  - 使用 `mix-blend-mode: multiply` 将手绘插图融入纸底时，禁止在同一 `<img>` 元素上叠加 CSS `filter`（会破坏混合上下文露出底色矩形边）。
  - Mermaid v11 会在 `document.body` 末尾追加 `.mermaidTooltip` 节点；`src/player/runtime.css` 的 `@media print` 必须通过 `body > :not(.md2slide-viewport) { display: none !important; }` 隐藏非舞台直系节点，否则导出 PDF 会多出 1 页空白尾页。

## 项目红线

- 不在单文件导出 HTML 中引入外部 CDN 依赖（字体、脚本、图片必须本地可离线渲染或安全降级）。
- 新增或修改主题视觉规范时，不破坏 `ThemePack` 统一契约，不把特定主题逻辑硬编码进 `src/core/`。
- 涉及主题样式或播放器视觉改动后，必须用真实浏览器渲染关键页截图并目视验收。

## 常用命令与验证

安装与构建：

```bash
npm install
npm run build
```

日常局部改动（定向快验）：

```bash
npm run typecheck
npx vitest run tests/core/pipeline.test.ts
```

全量校验与双主题样稿生成：

```bash
npm run typecheck
npm run build
npm test
npm run demo
npm run check -- examples/out/demo-aurora.html
```
