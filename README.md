# md2slide

一句命令（或一句自然语言对话），将普通 Markdown 转换为**单文件离线 HTML 幻灯片**。坚持「内容与视觉分离」，改文字只动 `.md`、换风格只切 Theme Pack，内置 **4 套克制高颜值主题**、**零依赖自动化三关验收脚本**，并封装为开放标准的 **Agent Skill 技能包**供所有人免费使用。

## 核心亮点

- **普通 Markdown 零改造出片**：沿用 `#`（封面/章节）与 `##`（正文页）自然分页，兼容 `---` 手动分页；布局与演讲者备注使用标准 HTML 注释，完全不破坏原文在 Obsidian / Typora / GitHub 中的可读性。
- **4 套内置风格一键切换**：同一份 `.md` 零改字切换极简杂志风、手绘技术笔记风、仿墨水屏手绘风、深空极光风，并支持 `16:9` / `4:3` / `3:4` 竖屏画幅。
- **单文件离线 HTML ＋ 静默高清 PDF 双交付**：样式、Shiki 静态代码高亮、KaTeX 离线公式（内联 `.woff2`）、按需内联 Mermaid（支持手绘模式）、本地相对路径图片 Base64 与 **~5.2 KB 极简原生播放器**（含轻量级手机竖屏流式阅读模式）全部打包进单个 `.html`，断网双击即播；支持 `--pdf` / `-o out.pdf` / `md2slide pdf` 零新增依赖静默导出精确画布矢量 PDF。
- **零依赖自动化三关验收**：自带 `md2slide-check`（`scripts/check-slides.mjs`），基于本机 Edge/Chrome CDP 自动校验零溢屏、不撞底栏、零裂图、正文计算字号 `>= 18px` 并支持批量截屏。
- **开箱即用的 Agent Skill**：仓库内置标准 `skills/md2slide/` 技能包，兼容 Claude Code、Codex、Antigravity、Cursor、WorkBuddy 等主流 AI 编程与写作助手。

## 四套内置主题一览

| 主题 ID | 视觉定位 | 配色与设计语言 | 图表与代码风格 |
| --- | --- | --- | --- |
| `editorial-light`（默认） | 极简杂志风 | 暖象牙白 `#F7F5F0` + 赤陶细线 `#9E3B2E` + 衬线/无衬线字阶 | 经典几何 Mermaid + 浅纸代码高亮 |
| `handdrawn-paper` | 手绘技术笔记风 | 近白暖纸 `#FBFAF5` + 细墨线 + 四色淡彩马克笔 + 四角淡灰构造线 | 原生 `handDrawn` 手绘 Mermaid |
| `handdrawn-eink` | 仿墨水屏手绘风 | 哑光电子纸 `#EAEBE4` + 纯黑白灰阶 + 反白对比胶囊 | 黑白手绘 Mermaid + 全灰阶代码块 |
| `aurora-dark` | 深空极光风 | 60-30-10 深空黑蓝 `#050510` + 唯一极光青 `#38f9d7` + 星环微光 | 深空极光 Mermaid + 终端风格深色代码 |

---

## 方式一：作为 AI Agent Skill 技能包使用（推荐）

运行前提：`Node.js >= 20`（执行自动视觉验收需本机安装 Edge 或 Chrome）。

### 1. 安装 Skill 技能包

任选以下一种方式即可接入你的 AI 助手：

```bash
# 方式 A：通过 skills CLI 一键安装（支持 Claude Code / Codex / Cursor / Antigravity 等）
npx skills add cybkw/md2slidePPT

# 方式 B：手动克隆仓库并复制/软链 skills/md2slide 到全局技能目录
git clone https://github.com/cybkw/md2slidePPT.git
# macOS / Linux：
ln -s "$(pwd)/md2slidePPT/skills/md2slide" ~/.agents/skills/md2slide
# Windows PowerShell（管理员或开启开发者模式，亦可用 Copy-Item -Recurse）：
Copy-Item -Recurse .\md2slidePPT\skills\md2slide "$HOME\.agents\skills\md2slide"
```

### 2. 安装命令行执行底座（让 Skill 在任意目录直接出片）

```bash
npm install -g git+https://github.com/cybkw/md2slidePPT.git
```

安装完成后即全局拥有 `md2slide` 与 `md2slide-check` 两个命令。

### 3. 直接用自然语言让 AI 出片

- 「用 `md2slide` 技能，把 `./notes.md` 整理成 10 页教程向 HTML PPT，用仿墨水屏手绘风，并跑完三关验收确认零溢屏。」
- 「把刚才这份 PPT 一键换成深空极光风 `aurora-dark` 再出一版，不要改原文。」
- 「把第 4 页改成左右正反对比，底部加一句总结锚点，重新生成并检查截图。」

完整安装适配指南、8 条实战口令与自定义主题教程，详见 **[Skill 技能包完整使用教程](docs/skill-guide.md)**。

---

## 方式二：作为独立 CLI 工具使用

```bash
git clone https://github.com/cybkw/md2slidePPT.git
cd md2slidePPT
npm install
npm run build

# 一键生成 4 套内置风格的示例样稿（输出至 examples/out/）
npm run demo
```

常用命令：

```bash
# 1. 最简用法：默认杂志风 + 16:9，在同目录生成同名 .html
md2slide ./deck.md

# 2. 指定输出路径、主题与画幅比例
md2slide ./deck.md -o ./out/handdrawn.html --theme handdrawn-paper
md2slide ./deck.md -o ./out/eink.html --theme handdrawn-eink
md2slide ./deck.md -o ./out/aurora.html --theme aurora-dark
md2slide ./deck.md -o ./out/portrait.html --ratio 3:4

# 3. 静默导出高清矢量 PDF（零新增 npm 依赖，自动复用本机 Edge/Chrome）
md2slide ./deck.md -o ./out/aurora.html --theme aurora-dark --pdf       # 同时输出 .html 与 .pdf
md2slide ./deck.md -o ./out/eink-portrait.pdf --theme handdrawn-eink --ratio 3:4  # 直接输出 .pdf
md2slide pdf ./out/aurora.html -o ./out/aurora.pdf                      # 从已有 HTML 转 PDF

# 4. 列出全部内置主题
md2slide themes

# 5. 运行三关自动化验收（溢屏 / 底栏碰撞 / 裂图 / >=18px 字号底线 + 截屏）
md2slide-check ./out/aurora.html --screenshots ./.tmp/check/aurora
```

> 若未全局安装，可将上述 `md2slide` 替换为 `node dist/cli/index.js`，将 `md2slide-check` 替换为 `npm run check --`。

---

## Markdown 写作与版式速查

在普通 Markdown 中只需极少量低侵入注释即可触发高频教学版式：

```markdown
---
title: 我的演示文稿
subtitle: 副标题说明
author: 作者名
date: 2026-12-08
theme: aurora-dark
ratio: 16:9
---

# 主标题（首页自动识别为封面）

## 本课目录

- 01 第一部分标题 [标签一]
- 02 第二部分标题 [标签二]

# 01 章节过渡页（自动显示超大水印序号）

<!-- layout: two-cols -->
## 方案对比

### 传统误区
- 痛点一
- 痛点二

<!-- col -->

### 推荐方案
- 优势一（数字与单位如 49 倍、95% 自动防拆行）
- 优势二

> 放在多块正文页尾的引用，会自动变成底部「一句话结论锚点条」。

<!-- note: 这里的演讲者备注在页面中隐藏，演示时按 N 键即可展开查看。 -->
```

- **自动步进流程 / 卡片**：同一页内写 3–4 个 `### 01 ...`（或 `### STEP 01 ...`）小节，自动排成横向箭头步进卡 `steps` 或并排卡片 `cards`（标题末尾加 `[标签]` 可生成右上角胶囊徽章）。
- **居中大图页**：在页内加 `<!-- layout: diagram -->` 放 1 张图片与 1 句说明。
- **左文右图混排**：一页内包含文字 + 1 张独立图片时自动触发 `media-split`。

## 离线放映快捷键

直接用任意现代浏览器双击生成的 `.html` 文件：

- `←` / `→` / `Space` / `PageUp` / `PageDown`：上下翻页（横屏/原画幅移动端支持左右滑动）
- `Home` / `End`：跳转首页 / 末页
- `F`：进入或退出全屏演示
- `N`：展开或收起当前页演讲者备注抽屉
- **手机竖屏自动流式阅读**：在窄屏竖屏手机（`<= 640px`）打开 HTML 时自动切换为上下滑动的单列卡片流（双栏/步骤自动堆叠、表格/代码/流程图支持局部横向滑动），底部悬浮条可一键切回「原画幅」或查看当前页备注；横屏、桌面放映与 PDF 导出保持 100% 原画幅不变。

## 演进路线与相关文档

当前版本为 **v0.2（CLI + 4 套主题 + 三关验收 + 静默高清 PDF 导出 + 开放 Skill 包）**，后续规划见进度台账（v0.3 桌面可视化工作台）：

- [Skill 技能包完整使用教程](docs/skill-guide.md)
- [日常改字与换风格工作流](workflows/deck-iteration.md)
- [项目开发规范（AI 入口）](AGENTS.md)
- [项目进度与验证记录](ROADMAP.md)
- [开源署名与致谢](NOTICE.md)

## 许可证

[MIT](LICENSE)
