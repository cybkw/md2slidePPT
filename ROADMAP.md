# md2slide ROADMAP

> 本项目进度快照源；同一事项只留一个当前状态，历史「下一步」不构成授权。

## 当前阶段

v0.1（CLI 一句命令生成单文件离线 HTML PPT，内置杂志风与手绘风双主题）已跑通并完成视觉截图验收。

## 进行中

- 无

## 待办

- v0.2：新增 `--pdf` 参数，基于同一洁净打印文档实现一键静默导出像素级矢量 PDF，并支持构建期 Mermaid 静态 SVG 预渲染
- v0.3：复用 `src/core` 与 `src/themes` 封装 Electron 桌面工作台（左编辑右实时预览、拖拽导入、一键导出 HTML/PDF 与 Windows/macOS 安装包分发）
- 按需接入更多外部风格 Theme Pack，并补充单页溢出提示与更多版式测试用例

## 阻塞与待确认

- 无

## 最近完成

- 2026-12-08 15:46：封装对外开放的标准 Agent Skill 技能包 `skills/md2slide/`（含 `SKILL.md` 与两份按需参考文档），补齐 `LICENSE`（MIT）与 `package.json` 公开分发配置（`files` / `prepare` / `md2slide-check` 双 bin），重写面向公开用户的 `README.md` 并新增 `docs/skill-guide.md` 完整使用教程
- 2026-12-08 14:58：完成全套主题与内核升级——新增 `aurora-dark` 深空极光风主题、`toc` / `steps` / `cards` 教学版式、章节超大水印序号、底部结论锚点条、正反双栏强对比、数字单位防拆行及零依赖三关自动验收脚本 `scripts/check-slides.mjs`
- 2026-12-08 14:42：沉淀可复用工作流规则 `workflows/deck-iteration.md`（覆盖日常改字重出片、换风格/新增 Theme Pack 规范与 4 项已验证视觉雷区），同步更新 `AGENTS.md`、`.gitignore`（忽略 `examples/out/`）与 `README.md`
- 2026-12-08 14:33：新增 `handdrawn-eink` 仿墨水屏手绘主题，并基于《别全程开顶配模型了，日常干活成本能差 49 倍》制作 12 页教程向离线 HTML PPT（含 3 张定制黑白灰仿墨水屏手绘示意图 Base64 内联）
- 2026-12-08 11:51：完成项目初始化（Git、`package.json`、`tsconfig.json`、`tsup.config.ts`、`vitest.config.ts`、`AGENTS.md`、`README.md`、`ROADMAP.md`、`NOTICE.md`）
- 2026-12-08 11:50：落地 3 层核心架构（`src/core` 转换内核、`src/themes` 双主题包、`src/player` 极简原生播放器、`src/cli` 命令行入口）与双主题示例样稿 `examples/demo.md`
- 2026-12-08 11:49：修复截图验收中发现的 3 项视觉问题（封面 Frontmatter 副标题去重、Mermaid 在缩放容器下的中文节点裁切、块级 KaTeX 公式右侧多余垂直滚动条）

## 最近验证

- 2026-12-08 14:59：全量运行 `npm run typecheck`、`npm run demo`（4 主题样稿）、`npm test`（8/8 通过）与 `scripts/check-slides.mjs` 对全部 4 主题样稿及 12 页仿墨水屏教程稿逐页自动检测，零溢屏、零裂图、字号全部 `>= 18px`，并目视验收 `aurora-dark`、`handdrawn-paper`、`handdrawn-eink` 关键页截图
- 2026-12-08 14:34：对 `examples/out/ai-model-tier-cost-guide-eink.html` 关键页（含 3 张手绘示意图、封面、账单表、双栏对比、三档表、起手提示词代码块、结语）完成 Edge headless 截图目视验收，并复验双栏底边距、表格下间距与示意图底色融合修复；`npm run typecheck`、`npm run build`、`npm test`（7/7）全通过
- 2026-12-08 11:50：对 `examples/out/demo-editorial.html` 与 `examples/out/demo-handdrawn.html` 使用本机 Edge headless 渲染封面、双栏、图文混排、Mermaid（`classic` / `handDrawn`）、代码+LaTeX 公式、表格等页面截图并目视验收，全部显示完整、无裁切与多余滚动条
- 2026-12-08 11:49：`npm run typecheck`、`npm run build`、`npm test`（7/7 单测通过）与双主题 CLI 生成均通过；局限：尚未在 macOS 字体环境与 3:4 竖屏下做实机截图抽检
