# md2slide

一句命令将普通 Markdown 转换为单文件离线 HTML 幻灯片。坚持「内容与视觉分离」，通过克制的色彩、清晰的字体层级与大留白让观众聚焦核心信息，内置**极简杂志风**与**手绘技术笔记风**两套开箱即用主题。

## 核心功能

- **普通 Markdown 直接出片**：默认按 `#`（封面/章节）与 `##`（正文页）自动分页，同时兼容 `---` 手动分页。
- **智能版式 + 低侵入控制**：自动识别封面、章节、正文、图文混排、流程图、表格、代码、金句与总结页；支持标准 HTML 注释 `<!-- layout: two-cols -->`、`<!-- col -->`、`<!-- note: ... -->` 微调版式与演讲者备注，不污染原稿可读性。
- **三内置风格主题**：
  - `editorial-light`（默认）：极简编辑部杂志风，暖象牙纸底、衬线与无衬线层级、赤陶细线点缀。
  - `handdrawn-paper`：手绘技术笔记风，近白暖纸、细墨线、四色淡彩马克笔、四角淡灰构造线与 Mermaid 原生手绘模式（`look: 'handDrawn'`）。
  - `handdrawn-eink`：仿墨水屏手绘风，哑光灰白电子纸微粒底纹、严格黑白灰墨线与铅笔排线、零彩色干扰。
- **单文件离线交付**：样式、Shiki 静态代码高亮、KaTeX 离线公式、按需内联 Mermaid、本地图片 Base64 与 ~3.8 KB 极简播放器全部打包进单个 `.html` 文件，断网双击即播。
- **多画幅比例**：支持 `16:9`（默认）、`4:3`、`3:4` 竖屏模式，基于固定逻辑画布等比缩放。

## 快速开始

运行前提：Node.js >= 20

```bash
npm install
npm run build
```

生成双主题示例样稿：

```bash
npm run demo
```

生成文件位于 `examples/out/demo-editorial.html` 与 `examples/out/demo-handdrawn.html`，直接用任意现代浏览器双击打开即可演示。

## 使用说明

```bash
# 最简用法：使用默认杂志风 + 16:9，在同目录生成 deck.html
node dist/cli/index.js ./examples/demo.md

# 指定手绘技术笔记风或仿墨水屏手绘风主题与输出路径
node dist/cli/index.js ./examples/demo.md -o ./out/handdrawn.html --theme handdrawn-paper
node dist/cli/index.js ./examples/ai-model-tier-cost-guide.md -o ./out/eink.html --theme handdrawn-eink

# 切换 3:4 竖屏图文卡片比例
node dist/cli/index.js ./examples/demo.md -o ./out/portrait.html --ratio 3:4

# 查看所有内置主题
node dist/cli/index.js themes
```

演示快捷键：
- `←` / `→` / `Space` / `PageUp` / `PageDown`：翻页
- `F`：进入或退出全屏
- `N`：展开或收起当前页演讲者备注抽屉

## 相关文档

- [项目规范](AGENTS.md)
- [日常改字与换风格工作流](workflows/deck-iteration.md)
- [项目进度与验证](ROADMAP.md)
- [开源署名与致谢](NOTICE.md)

## 许可证

MIT
