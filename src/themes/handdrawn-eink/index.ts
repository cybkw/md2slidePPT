import type { ThemePack } from '../types.js';
import { tokensCss } from './tokens.css.js';
import { layoutsCss } from './layouts.css.js';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const EINK_CORNER_DOTS = `<svg class="eink-corner-dots" width="44" height="18" viewBox="0 0 44 18" fill="none" aria-hidden="true">
  <g fill="#4b4c47">
    <circle cx="4" cy="4" r="1.2"/><circle cx="14" cy="4" r="1.2"/><circle cx="24" cy="4" r="1.2"/><circle cx="34" cy="4" r="1.2"/>
    <circle cx="4" cy="14" r="1.2"/><circle cx="14" cy="14" r="1.2"/><circle cx="24" cy="14" r="1.2"/><circle cx="34" cy="14" r="1.2"/>
  </g>
</svg>`;

export const handdrawnEinkTheme: ThemePack = {
  id: 'handdrawn-eink',
  name: 'Handdrawn E-Ink（仿墨水屏手绘风）',
  description:
    '仿电纸书墨水屏手绘讲义风：哑光灰白电子纸底纹、纯黑白灰墨线与铅笔排线、零彩色干扰与手绘 Mermaid。',
  source: 'E-Ink adaptation inspired by helloianneo/ian-handdrawn-ppt (MIT)',
  shikiTheme: 'vitesse-light',
  mermaidConfig: {
    theme: 'base',
    look: 'handDrawn',
    handDrawnSeed: 11,
    flowchart: {
      htmlLabels: false,
      padding: 18,
    },
    themeVariables: {
      background: '#eaebe4',
      primaryColor: '#d8dad2',
      primaryTextColor: '#171716',
      primaryBorderColor: '#171716',
      secondaryColor: '#e2e4dc',
      secondaryBorderColor: '#171716',
      tertiaryColor: '#eaebe4',
      tertiaryBorderColor: '#171716',
      lineColor: '#171716',
      textColor: '#171716',
      clusterBkg: '#eaebe4',
      clusterBorder: '#4b4c47',
      fontFamily: "'LXGW WenKai', 'Kaiti SC', 'PingFang SC', 'Microsoft YaHei UI', sans-serif",
      fontSize: '14px',
    },
  },
  tokensCss,
  layoutsCss,
  renderChrome({ index, total, deckTitle }) {
    const pageNum = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    const footerTitle = deckTitle ? escapeHtml(deckTitle) : 'E-INK NOTEBOOK';
    return [
      `<div class="eink-chrome-top"><span class="eink-chrome-left"><span>${pageNum}</span><span class="eink-mode-pill">E-INK</span></span>${EINK_CORNER_DOTS}</div>`,
      `<div class="eink-chrome-bottom"><span>${footerTitle}</span><span>← / → 翻页 · N 备注 · F 全屏</span></div>`,
    ].join('\n');
  },
};
