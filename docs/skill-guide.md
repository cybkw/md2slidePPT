# md2slide Skill 技能包使用教程

本教程面向希望在自己的 AI 编程助手或写作助手（Claude Code、Codex CLI、Antigravity、Cursor、WorkBuddy 等）中直接使用 `md2slide` 的所有用户，涵盖**安装配置、日常对话口令、Markdown 排版技巧、新增自定义风格与常见排错**。

---

## 一、这个 Skill 能帮你做什么？

装上 `md2slide` Skill 后，你只需要用大白话跟 AI 对话，它就会自动遵循一套完整的工程化出片闭环：

1. **整理文稿**：把你的笔记、长文或提纲压缩为结构清晰的普通 Markdown（自动按 `#`/`##` 分页，配齐目录、对比卡、步骤流、结论条与演讲者备注）。
2. **一键双格式编译**：调用本地 `md2slide` CLI 生成**单个可离线打开的 `.html` 演示文稿**（自动内联图片、代码高亮、公式与 Mermaid 图表），加 `--pdf` 或 `-o xxx.pdf` 还可同步静默导出与画布 1:1 精确对齐的高清矢量 PDF。
3. **三关自动验收**：自动调用 `md2slide-check` 启动无头 Edge/Chrome 逐页测量是否溢屏、撞底栏、裂图或字号小于 `18px`，并截屏自查，有问题先自修再交付。
4. **零改字换肤**：随时一句口令在 `editorial-light`、`handdrawn-paper`、`handdrawn-eink`、`aurora-dark` 4 套风格或 `16:9` / `4:3` / `3:4` 比例间无损切换。

---

## 二、安装指南（2 分钟配齐）

运行前提：本机已安装 **Node.js 20+**；若需启用自动化视觉验收，需本机已安装 **Microsoft Edge** 或 **Google Chrome**。

### 第 1 步：安装命令行工具（推荐全局安装）

全局安装后，无论你在电脑上的哪个文件夹启动 AI 助手，Skill 都能直接调用 `md2slide` 和 `md2slide-check`：

```bash
npm install -g git+https://github.com/cybkw/md2slidePPT.git
```

验证安装成功：

```bash
md2slide --version
md2slide themes
```

> 若更习惯本地克隆开发（例如打算新增自己的主题包），也可以直接克隆仓库并构建：
> ```bash
> git clone https://github.com/cybkw/md2slidePPT.git
> cd md2slidePPT
> npm install
> npm run build
> ```
> 并可选设置环境变量 `MD2SLIDE_HOME` 指向该克隆目录。

### 第 2 步：安装 `md2slide` Skill 技能包

仓库中的标准技能包位于 `skills/md2slide/`（包含 `SKILL.md` 及两份按需参考文档），按你使用的工具任选其一安装：

#### 方式 A：通过 `npx skills` 一键安装（推荐）

```bash
npx skills add cybkw/md2slidePPT
```

#### 方式 B：手动复制到对应 AI 工具的技能目录

先将仓库克隆到本地，再把 `skills/md2slide` 整个文件夹复制（或软链接）到你的工具目录：

- **通用 / Codex / Antigravity / 多工具共享全局目录**：`~/.agents/skills/md2slide/`
- **Claude Code 全局目录**：`~/.claude/skills/md2slide/`
- **单项目级启用**：`<你的项目根目录>/.agents/skills/md2slide/` 或 `<你的项目根目录>/.claude/skills/md2slide/`

Windows PowerShell 复制示例：

```powershell
git clone https://github.com/cybkw/md2slidePPT.git
New-Item -ItemType Directory -Force -Path "$HOME\.agents\skills" | Out-Null
Copy-Item -Recurse -Force ".\md2slidePPT\skills\md2slide" "$HOME\.agents\skills\md2slide"
```

macOS / Linux 软链示例（随仓库 `git pull` 自动更新）：

```bash
git clone https://github.com/cybkw/md2slidePPT.git
mkdir -p ~/.agents/skills
ln -s "$(pwd)/md2slidePPT/skills/md2slide" ~/.agents/skills/md2slide
```

安装完成后重启或新开一个 AI 会话，输入「列出可用的 md2slide 主题」或直接套用下方实战口令即可触发。

---

## 三、6 个开箱即用的实战对话口令

### 1. 把一篇现成长文/笔记变成教程向 HTML PPT
```text
用 md2slide 技能，把 ./article.md 整理成 10 到 12 页的教程向 HTML PPT：
- 保留原文核心数据和案例，不要编造事实
- 风格选 handdrawn-eink（仿墨水屏手绘风）
- 每页配简短演讲者备注，关键干货页底部加一句结论锚点
- 输出到 ./out/tutorial.html，并跑完 md2slide-check 三关验收且看图确认无溢屏后再汇报
```

### 2. 零改文字，一键切换其他风格、竖屏比例并导出 PDF
```text
用 md2slide 把刚才那份 ./tutorial-slides.md 分别再生成深空极光风（aurora-dark）和极简杂志风（editorial-light）两版并同步导出高清 PDF（--pdf），不要修改原文，再顺手出一版 3:4 竖屏 PDF。
```

### 3. 日常局部改字与精准微调（不误伤其他页）
```text
只修改 ./tutorial-slides.md 第 5 页的右侧文案，改成左右正反对比（左避坑、右推荐），重新生成 HTML 并只复验第 5 页截图，确保没有溢屏和折行异常。
```

### 4. 把会议纪要或项目方案快速排成汇报 PPT
```text
请根据下面这段项目复盘材料，用 md2slide 生成一套 editorial-light 杂志风汇报 PPT：包含封面、目录页、三步落地卡片、核心数据对比表和总结页，并跑完自动验收。
```

### 5. 单独对已有 HTML PPT 跑三关体检
```text
用 md2slide-check 检查 ./out/deck.html，把截图存到 .tmp/check/deck/，帮我列出所有溢屏、撞底栏或字号小于 18px 的页面并给出最小修改建议。
```

### 6. 丢一张风格参考图，扩展你自己的第 5 套主题（需克隆仓库）
```text
参考我发给你的这张视觉参考图，按 md2slide 技能里的 Theme Pack 规范，在 src/themes/ 下新增一套名为 minimalist-warm 的主题包：
- 遵守 60-30-10 配色原则与 >= 18px 字号底线
- 同步配置协调的 shikiTheme 与 mermaidConfig
- 补齐单测、生成示例样稿并跑完三关自动验收和截图检查
```

---

## 四、把普通 Markdown 排好看的 5 条实用习惯

1. **一页只讲一件事**：遇到超长段落或超过 5 条要点，拆成两页比硬缩字号耐看十倍。
2. **善用「底部结论条」收口**：在双栏、步骤卡、表格或流程图页末尾加一行 `> 一句话核心判断`，渲染器会自动把它钉在底部形成视觉锚点。
3. **正反对比直接写清关键词**：双栏小标题包含「避坑 / 误区 / 传统 / 反例」与「推荐 / 正解 / 工作流」时，主题会自动拉强正反视觉对比（仿墨水屏下自动切换为「虚线灰框 vs 加粗黑框＋黑白反白胶囊」）。
4. **本地图片用相对路径即可**：在 `.md` 里写 `![说明](./images/arch.png)`，`md2slide` 会自动读取并 Base64 内联进单文件 `.html`，发给别人断网也能看。
5. **代码、Mermaid、公式按需写**：文稿里没用到 Mermaid 或 LaTeX 时，打包器不会内联任何多余脚本和字体，导出文件可轻至 ~20 KB。

---

## 五、常见问题与排错（FAQ）

**Q1：运行 `md2slide-check` 提示「未找到本机 Edge 或 Chrome」？**
设置环境变量 `CHROME_PATH` 指向你的浏览器可执行文件后再运行：
```powershell
# Windows PowerShell
$env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
md2slide-check ./out/deck.html
```
```bash
# macOS / Linux
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" md2slide-check ./out/deck.html
```

**Q2：为什么有的单文件 HTML 只有 20 KB，有的有 3.8 MB？**
打包器采用**按需内联**策略：纯文字/代码高亮文稿约 20–40 KB；当文稿包含 Mermaid 流程图或 LaTeX 数学公式时，为确保 100% 离线不依赖外网 CDN，会自动把本地 `mermaid.min.js`（约 2.8 MB）与 KaTeX `.woff2` 字体内联进 HTML。

**Q3：想允许表格使用更小字号，怎么调验收阈值？**
通过 `--min-font` 覆盖默认 `18px` 底线，例如：
```bash
md2slide-check ./out/deck.html --min-font 16
```

**Q4：如何导出高清矢量 PDF？**
v0.2 已内置零依赖静默 PDF 导出（复用本机 Edge/Chrome CDP，支持 `16:9` / `4:3` / `3:4` 精确画布尺寸、保留深色/纸张/墨水屏背景色、公式、代码高亮与 Mermaid 矢量图）：
```bash
# 编译 HTML 的同时导出同名 PDF
md2slide ./deck.md --theme aurora-dark --pdf

# 直接输出 PDF（不保留中间 HTML）
md2slide ./deck.md --theme handdrawn-eink -o ./out/deck.pdf

# 把已生成的 HTML 幻灯片转为 PDF
md2slide pdf ./out/deck.html -o ./out/deck.pdf
```
若本机浏览器安装在自定义路径，可通过 `--browser <path>` 或环境变量 `CHROME_PATH` 指定。

**Q5：发到手机上看会不会字太小？**
不会。单文件 HTML 播放器已内置轻量级**手机竖屏流式阅读模式**：在手机竖屏（宽 `<= 640px`）打开时自动切换为单列卡片上下滑动阅读，双栏和步骤卡自动纵向堆叠，表格/代码/Mermaid 图表支持局部横向滑动；底部悬浮条可随时点「原画幅」切回传统幻灯片比例，横屏旋转、桌面放映和 PDF 导出不受任何影响。若要分享竖屏 PDF，直接加 `--ratio 3:4 --pdf` 即可。
