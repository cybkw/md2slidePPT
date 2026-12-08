import type { BundleAssets, CompiledDeck } from '../types.js';
import type { ThemePack } from '../../themes/types.js';

function escapeAttr(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function safeInlineScript(code: string): string {
  return code.replace(/<\/script/gi, '<\\/script');
}

export function bundleSingleFileHtml(
  deck: CompiledDeck,
  theme: ThemePack,
  assets: BundleAssets,
): string {
  const docTitle = deck.meta.title || deck.slides[0]?.title || 'md2slide Deck';

  const slidesMarkup = deck.slides
    .map((slide, idx) => {
      const chromeHtml = theme.renderChrome
        ? theme.renderChrome({
            index: idx,
            total: deck.slides.length,
            layout: slide.layout,
            deckTitle: deck.meta.title || deck.slides[0]?.title,
            ratio: deck.ratio,
          })
        : '';

      const classes = [
        'md2slide-slide',
        `layout-${slide.layout}`,
        `ratio-${deck.ratio.replace(':', '-')}`,
        slide.directives.align ? `align-${slide.directives.align}` : '',
        slide.directives.className ?? '',
        idx === 0 ? 'is-active' : '',
      ]
        .filter(Boolean)
        .join(' ');

      return [
        `<section class="${escapeAttr(classes)}" data-index="${idx}" data-layout="${escapeAttr(slide.layout)}" data-notes="${escapeAttr(slide.notes)}" aria-hidden="${idx === 0 ? 'false' : 'true'}">`,
        chromeHtml,
        `<div class="slide-canvas-content">${slide.bodyHtml}</div>`,
        `</section>`,
      ].join('\n');
    })
    .join('\n');

  const runtimeConfig = {
    canvasWidth: deck.canvas.width,
    canvasHeight: deck.canvas.height,
    hasMermaid: deck.features.hasMermaid,
    mermaidConfig: theme.mermaidConfig,
  };

  const styles = [
    assets.playerCss,
    `:root { --canvas-width: ${deck.canvas.width}px; --canvas-height: ${deck.canvas.height}px; }`,
    theme.tokensCss,
    theme.layoutsCss,
    assets.katexCss ?? '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const mermaidScriptTag =
    deck.features.hasMermaid && assets.mermaidScript
      ? `<script>${safeInlineScript(assets.mermaidScript)}</script>`
      : '';

  return `<!DOCTYPE html>
<html lang="zh-CN" data-theme="${escapeAttr(theme.id)}" data-ratio="${escapeAttr(deck.ratio)}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="generator" content="md2slide" />
<title>${escapeHtml(docTitle)}</title>
<style>
${styles}
</style>
</head>
<body>
<main class="md2slide-viewport">
  <div id="md2slide-stage" role="region" aria-label="Slide Deck">
${slidesMarkup}
  </div>
</main>

<div class="md2slide-progress" aria-hidden="true">
  <div id="md2slide-progress-bar"></div>
</div>

<aside id="md2slide-notes-drawer" aria-label="演讲者备注">
  <div class="md2slide-notes-label">Speaker Notes · 按 N 关闭</div>
  <p id="md2slide-notes-body"></p>
</aside>

<nav id="md2slide-hud" aria-label="演示控制">
  <button id="md2slide-prev" type="button" title="上一页 (←)">←</button>
  <span id="md2slide-counter">01 / ${String(deck.slides.length).padStart(2, '0')}</span>
  <button id="md2slide-next" type="button" title="下一页 (→ / Space)">→</button>
  <button id="md2slide-notes-toggle" type="button" title="演讲者备注 (N)">备注</button>
  <button id="md2slide-mobile-mode" type="button" title="切换手机阅读模式 / 原画幅">原画幅</button>
  <button id="md2slide-fullscreen" type="button" title="全屏演示 (F)">全屏</button>
</nav>

<script>window.__MD2SLIDE_CONFIG__ = ${safeInlineScript(JSON.stringify(runtimeConfig))};</script>
${mermaidScriptTag}
<script>${safeInlineScript(assets.playerScript)}</script>
</body>
</html>
`;
}
