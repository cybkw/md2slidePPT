# md2slide 日常改字与风格切换工作流

本文件沉淀本项目面向「高频改字 + 偶尔换风格」的可复用约束与执行标准，供日常迭代与 AI 协作直接套用。

---

## 一、核心解耦原则（内容与视觉彻底分离）

1. **改字只动 Markdown**：日常增删文案、调页序、补演讲者备注只编辑 `.md` 原稿，不在正文里内联 `<style>`、硬编码颜色或像素尺寸。
2. **换风格只切 Theme Pack**：视觉调整统一通过 `--theme <id>` 或 Frontmatter `theme:` 切换主题包，不把特定主题的排版判断硬编码进 `src/core/`。
3. **普通 Markdown 保持可读**：布局覆盖与备注只使用标准 HTML 注释（`<!-- layout: ... -->`、`<!-- col -->`、`<!-- note: ... -->`），确保源文件放回笔记软件仍干净可读。

---

## 二、流程 A：日常改字与快速重出片

### 1. 文稿写作约束（防止排版变形）
- **自然分页**：`#` 自动起封面或章节页（非首页 `#` 自动展示超大水印章节序号），`##` 自动起正文页；需强制分页时用 `---`。
- **高频教学版式速查**：
  - 目录页：`## 本课目录` + 列表项（支持 `01 标题 [右侧胶囊标签]`）自动走 `toc`。
  - 横向步进流程 / 三列卡片：页内写 3–4 个 `### 01 ...`（或 `### STEP 01 ...`）自动走 `steps` / `cards`，标题末尾可用 `[标签]` 添加胶囊徽章。
  - 双栏正反对比：`<!-- layout: two-cols -->` + `<!-- col -->`；标题含「避坑/误区/传统/反例」或「推荐/正解/工作流」时自动套用强弱对比视觉（墨水屏自动切虚线灰框 vs 加粗黑框+反白胶囊）。
  - 底部结论锚点条：多块正文页尾放一段 `> 一句话总结`，自动固定在页底成为结论锚点条。
  - 居中示意图页：写 `<!-- layout: diagram -->` 后放 1 张图片与 1 句说明，图下不额外加「FIG 01 / 图 1」附注。
  - 演讲者备注：写 `<!-- note: 备注内容 -->`，演示时按 `N` 键开关查看。
- **字号与防拆行护栏**：常规正文 `>= 20px`，双栏/卡片/表格 `>= 18px`；数字与中文单位（如 `49 倍`、`6000 积分`）由渲染器自动锁定同行不拆分。

### 2. 一键重出片与最小验证
```bash
# 仅修改 .md 文稿时无需重编译 TS，直接出片
node dist/cli/index.js ./your-deck.md -o ./examples/out/your-deck.html --theme editorial-light

# 仅换风格（零改文稿）
node dist/cli/index.js ./your-deck.md -o ./examples/out/your-deck-handdrawn.html --theme handdrawn-paper
node dist/cli/index.js ./your-deck.md -o ./examples/out/your-deck-eink.html --theme handdrawn-eink
node dist/cli/index.js ./your-deck.md -o ./examples/out/your-deck-aurora.html --theme aurora-dark

# 自动化三关验收（测溢屏、底栏碰撞、裂图、>= 18px 字号底线 + 批量截屏）
npm run check -- ./examples/out/your-deck.html --screenshots .tmp/check/your-deck

# 仅换画幅比例（16:9 / 4:3 / 3:4）
node dist/cli/index.js ./your-deck.md -o ./examples/out/your-deck-portrait.html --ratio 3:4

# 同步静默导出高清矢量 PDF（支持 --pdf / -o xxx.pdf / md2slide pdf）
node dist/cli/index.js ./your-deck.md -o ./examples/out/your-deck.html --theme handdrawn-eink --pdf
node dist/cli/index.js ./your-deck.md -o ./examples/out/your-deck.pdf --theme aurora-dark
node dist/cli/index.js pdf ./examples/out/your-deck.html -o ./examples/out/your-deck.pdf
```
- **验收要点**：打开生成 HTML 快速翻阅改动页，核对三项——标题无孤立尾字折行、双栏/表格未触碰页脚线、图片与代码块无横向/纵向多余滚动条；若导出 PDF，确认实际页数与幻灯片页数严格 1:1（无尾页空白）且深色/纸张底色完整保留。

---

## 三、流程 B：换风格与接入新 Theme Pack

当需要引入新的外部 Skill 或视觉规范作为主题时，按以下 5 步执行：

1. **新建独立主题目录**：`src/themes/<theme-id>/`，拆分 `tokens.css.ts`（色板、字体栈、留白变量）、`layouts.css.ts`（各语义版式与 `3:4` 竖屏适配）、`index.ts`（导出符合 `ThemePack` 契约的对象）。
2. **锁定页壳与视觉层级**：通过 `renderChrome()` 统一页码位置、角标与眉/底栏；非封面正文页锁死同一标题光学字号，克制色彩数量，以留白和字阶引导视线。
3. **联动代码与图表风格**：
   - 在 `shikiTheme` 绑定与底色协调的代码高亮主题（浅色纸底避免突兀深黑代码块；墨水屏类主题可对 `pre.shiki` 施加去饱和处理）。
   - 在 `mermaidConfig` 同步色板与笔触模式（几何风用 `look: 'classic'`，手绘风用 `look: 'handDrawn'`），且必须保留 `flowchart: { htmlLabels: false, padding: 18 }`。
4. **注册与补测**：
   - 在 `src/themes/registry.ts` 注册新主题，同步更新 `src/cli/index.ts` 帮助文案、`AGENTS.md` 与 `README.md`；
   - 若视觉体系改编自开源项目或外部 Skill，在 `NOTICE.md` 与主题 `source` 字段补齐来源署名；
   - 在 `tests/core/pipeline.test.ts` 补充主题注册与特征渲染断言。
5. **真机浏览器截图验收（必做门禁）**：
   - 运行 `npm run typecheck && npm run build && npm test`；
   - 使用本机 Edge/Chrome headless 截取封面、双栏、图文/示意图、Mermaid、代码+公式、表格等关键页（截图放 `.tmp/verify/`）并亲自目视检查通过后才算完成。

---

## 四、已踩过的视觉与渲染雷区（禁止回退）

- **Mermaid 中文节点裁切**：`src/player/runtime.ts` 必须在 `mermaid.run()` 前临时恢复舞台 `scale(1)` 并设 `htmlLabels: false`，渲染完成后再恢复缩放。
- **KaTeX 块级公式多余滚动条**：`.slide-math-block` 必须同时设置 `overflow-x: auto; overflow-y: hidden;` 并压缩 `.katex-display` 上下边距。
- **手绘插图融合失效**：在浅灰/暖纸底色上使用 `mix-blend-mode: multiply` 融合手绘插图时，**不要**在同一 `<img>` 上叠加 CSS `filter`（`filter` 会创建独立层叠上下文导致 `multiply` 失效，重新露出矩形白底边）。
- **CSS 加载一致性**：主题样式统一使用 `*.css.ts` 导出字符串，避免 `tsup`、`tsx`、`vitest` 之间因 `.css` 加载器差异出错。
- **PDF 导出尾页空白**：Mermaid v11 运行后会在 `document.body` 末尾注入 `<div class="mermaidTooltip">`；`src/player/runtime.css` 的 `@media print` 必须使用 `body > :not(.md2slide-viewport) { display: none !important; }` 隐藏非舞台直系节点，避免打印多出 1 页空白尾页。
