import { describe, it, expect } from 'vitest';
import {
  buildHtml,
  compileMarkdown,
  parseMarkdown,
  splitIntoSlides,
  classifySlideLayout,
  getTheme,
  listThemes,
} from '../../src/core/index.js';

describe('md2slide core pipeline', () => {
  it('splits standard Markdown automatically by H1 and H2 while supporting manual --- breaks', () => {
    const md = `---
title: 测试文稿
author: cy
---

# 封面标题

副标题说明

## 第一页正文

- 要点一
- 要点二

---

无标题手动分页内容

## 总结

- 结论一
`;

    const parsed = parseMarkdown(md);
    expect(parsed.meta.title).toBe('测试文稿');
    expect(parsed.meta.author).toBe('cy');

    const slides = splitIntoSlides(parsed.nodes, 'auto');
    expect(slides).toHaveLength(4);
    expect(classifySlideLayout(slides[0], slides.length)).toBe('cover');
    expect(classifySlideLayout(slides[1], slides.length)).toBe('content');
    expect(classifySlideLayout(slides[2], slides.length)).toBe('content');
    expect(classifySlideLayout(slides[3], slides.length)).toBe('takeaway');
  });

  it('supports directives placed right before a heading break and extracts speaker notes', () => {
    const md = `# 封面

<!-- layout: two-cols -->
## 对比页

左栏内容

<!-- col -->

右栏内容

<!-- note: 记得放慢语速讲清对比 -->
`;

    const { nodes } = parseMarkdown(md);
    const slides = splitIntoSlides(nodes, 'auto');
    expect(slides).toHaveLength(2);
    expect(slides[1].directives.layout).toBe('two-cols');
    expect(slides[1].notes).toEqual(['记得放慢语速讲清对比']);
    expect(classifySlideLayout(slides[1], slides.length)).toBe('two-cols');
  });

  it('classifies diagram, table, quote, media-split, code-focus and section layouts accurately', () => {
    const md = `# 封面

# 第二章

章节引导语

## 流程图

\`\`\`mermaid
flowchart LR
  A --> B
\`\`\`

## 图文页

一段解释文字

![图](./demo.png)

## 表格页

| A | B |
|---|---|
| 1 | 2 |

## 代码页

\`\`\`ts
const x = 1;
\`\`\`

## 金句

> 少即是多
`;

    const { nodes } = parseMarkdown(md);
    const slides = splitIntoSlides(nodes, 'auto');
    const layouts = slides.map((s) => classifySlideLayout(s, slides.length));
    expect(layouts).toEqual([
      'cover',
      'section',
      'diagram',
      'media-split',
      'table',
      'code-focus',
      'quote',
    ]);
  });

  it('compiles dual themes with distinct chrome and mermaid handDrawn config', async () => {
    const md = `# 双主题验证

## 架构图

\`\`\`mermaid
flowchart LR
  A[输入] --> B[输出]
\`\`\`

公式：$E = mc^2$

![示例](./local.svg)
`;

    const resolver = () => 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=';

    const editorial = await buildHtml(md, {
      theme: 'editorial-light',
      resolveAsset: resolver,
      assets: { playerScript: '/*p*/', playerCss: '/*c*/', mermaidScript: '/*m*/', katexCss: '/*k*/' },
    });
    expect(editorial.deck.themeId).toBe('editorial-light');
    expect(editorial.deck.features.hasMermaid).toBe(true);
    expect(editorial.deck.features.hasMath).toBe(true);
    expect(editorial.html).toContain('data-theme="editorial-light"');
    expect(editorial.html).toContain('ed-chrome-footer');
    expect(editorial.html).toContain('"look":"classic"');
    expect(editorial.html).toContain('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=');

    const handdrawn = await buildHtml(md, {
      theme: 'handdrawn-paper',
      resolveAsset: resolver,
      assets: { playerScript: '/*p*/', playerCss: '/*c*/', mermaidScript: '/*m*/', katexCss: '/*k*/' },
    });
    expect(handdrawn.deck.themeId).toBe('handdrawn-paper');
    expect(handdrawn.html).toContain('data-theme="handdrawn-paper"');
    expect(handdrawn.html).toContain('hd-chrome-page');
    expect(handdrawn.html).toContain('hd-corner-tr');
    expect(handdrawn.html).toContain('"look":"handDrawn"');
  });

  it('omits Mermaid and KaTeX assets when document does not use them', async () => {
    const { html, deck } = await buildHtml('# 简单页\n\n## 正文\n\n纯文字内容', {
      assets: {
        playerScript: '/*player*/',
        playerCss: '/*css*/',
      },
    });
    expect(deck.features.hasMermaid).toBe(false);
    expect(deck.features.hasMath).toBe(false);
    expect(html).not.toContain('mermaid.min');
    expect(html).not.toContain('KaTeX_Main');
    expect(html).not.toContain('data:font/woff2');
  });

  it('throws clear error on unknown theme and handles empty markdown safely', async () => {
    expect(() => getTheme('non-existent')).toThrow(/Unknown theme/);
    expect(listThemes().map((t) => t.id)).toEqual([
      'editorial-light',
      'handdrawn-paper',
      'handdrawn-eink',
      'aurora-dark',
    ]);

    const eink = await buildHtml('# 墨水屏测试\n\n## 正文\n\n电纸书手绘测试', {
      theme: 'handdrawn-eink',
      assets: { playerScript: '/*p*/', playerCss: '/*c*/' },
    });
    expect(eink.html).toContain('data-theme="handdrawn-eink"');
    expect(eink.html).toContain('eink-mode-pill');

    const aurora = await buildHtml('# 深空极光测试\n\n## 正文\n\n深空极光风验证', {
      theme: 'aurora-dark',
      assets: { playerScript: '/*p*/', playerCss: '/*c*/' },
    });
    expect(aurora.html).toContain('data-theme="aurora-dark"');
    expect(aurora.html).toContain('au-chrome-ring');

    const empty = await compileMarkdown('   \n---\n  ');
    expect(empty.slides).toHaveLength(0);
  });

  it('supports toc, steps, cards, takeaway bar, column polarity, section numeral and numeric nowrap', async () => {
    const md = `# 封面

## 本课目录

- 01 需求采访 [LIVE 01]
- 02 架构分层 [LIVE 02]

# 01 破题与方法

## 四步流程

### STEP 01 初始化

建目录存档

### STEP 02 定规则

写清约束

### STEP 03 出样稿

跑通一页

> 先跑通最小可用，再逐步加规则。

<!-- layout: two-cols -->
## 方案对比

### 传统误区

- 返工 19 轮花掉 6000 积分

<!-- col -->

### 推荐方案

- 仅需 4 轮节省 49 倍成本

> 规则写死才能稳稳交卷。
`;

    const deck = await compileMarkdown(md, { theme: 'aurora-dark' });
    expect(deck.slides.map((s) => s.layout)).toEqual([
      'cover',
      'toc',
      'section',
      'steps',
      'two-cols',
    ]);
    expect(deck.slides[1].bodyHtml).toContain('slide-toc-tag');
    expect(deck.slides[2].bodyHtml).toContain('slide-section-num');
    expect(deck.slides[3].bodyHtml).toContain('slide-step-arrow');
    expect(deck.slides[3].bodyHtml).toContain('slide-takeaway-bar');
    expect(deck.slides[4].bodyHtml).toContain('is-negative');
    expect(deck.slides[4].bodyHtml).toContain('is-positive');
    expect(deck.slides[4].bodyHtml).toContain('<span class="md2-nowrap">49 倍</span>');
    expect(deck.slides[4].bodyHtml).toContain('<span class="md2-nowrap">6000 积分</span>');
  });

  it('deduplicates cover subtitle when frontmatter subtitle matches first body paragraph', async () => {
    const md = `---
subtitle: 相同副标题
---

# 主标题

相同副标题
`;
    const deck = await compileMarkdown(md);
    const matches = deck.slides[0].bodyHtml.match(/相同副标题/g) ?? [];
    expect(matches).toHaveLength(1);
  });

  it('embeds mobile portrait flow reading mode toggle and screen-only CSS without affecting print rules', async () => {
    const { html } = await buildHtml('# 移动端测试\n\n## 正文\n\n- 条目一');
    expect(html).toContain('id="md2slide-mobile-mode"');
    expect(html).toContain('md2slide-mobile-flow');
    expect(html).toContain('@media screen and (max-width: 640px)');
    expect(html).toContain('body > :not(.md2slide-viewport)');
  });
});
