import type { ThemePack } from '../types.js';
import { tokensCss } from './tokens.css.js';
import { layoutsCss } from './layouts.css.js';

const CORNER_MARKS_SVG = `
<svg class="hd-corner-tr" width="54" height="36" viewBox="0 0 54 36" fill="none" aria-hidden="true">
  <g fill="#8c8679">
    <circle cx="6" cy="6" r="1.2"/><circle cx="18" cy="6" r="1.2"/><circle cx="30" cy="6" r="1.2"/><circle cx="42" cy="6" r="1.2"/>
    <circle cx="6" cy="18" r="1.2"/><circle cx="18" cy="18" r="1.2"/><circle cx="30" cy="18" r="1.2"/><circle cx="42" cy="18" r="1.2"/>
    <circle cx="18" cy="30" r="1.2"/><circle cx="30" cy="30" r="1.2"/><circle cx="42" cy="30" r="1.2"/>
  </g>
</svg>
<svg class="hd-corner-bl" width="64" height="16" viewBox="0 0 64 16" fill="none" aria-hidden="true">
  <path d="M2 12 L58 12" stroke="#9e988c" stroke-width="1"/>
  <path d="M6 12 L6 7 M16 12 L16 9 M26 12 L26 6 M36 12 L36 9 M46 12 L46 7 M56 12 L56 9" stroke="#9e988c" stroke-width="1"/>
</svg>
<svg class="hd-corner-br" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
  <path d="M24 6 L24 24 L6 24" stroke="#9e988c" stroke-width="1" stroke-dasharray="3 3"/>
</svg>`;

export const handdrawnPaperTheme: ThemePack = {
  id: 'handdrawn-paper',
  name: 'Handdrawn Paper（手绘技术笔记风）',
  description:
    '转译自 ian-handdrawn-ppt Visual DNA V6：近白暖纸、细墨线、淡彩马克笔、四角极淡构造线与 Mermaid 手绘模式。',
  source: 'Adapted from helloianneo/ian-handdrawn-ppt (MIT)',
  shikiTheme: 'vitesse-light',
  mermaidConfig: {
    theme: 'base',
    look: 'handDrawn',
    handDrawnSeed: 7,
    flowchart: {
      htmlLabels: false,
      padding: 18,
    },
    themeVariables: {
      background: '#fbfaf5',
      primaryColor: '#d9e8f6',
      primaryTextColor: '#111111',
      primaryBorderColor: '#111111',
      secondaryColor: '#dcead6',
      secondaryBorderColor: '#111111',
      tertiaryColor: '#f5deb8',
      tertiaryBorderColor: '#111111',
      lineColor: '#111111',
      textColor: '#111111',
      clusterBkg: '#fbfaf5',
      clusterBorder: '#5f5a50',
      fontFamily: "'LXGW WenKai', 'Kaiti SC', 'PingFang SC', 'Microsoft YaHei UI', sans-serif",
      fontSize: '14px',
    },
  },
  tokensCss,
  layoutsCss,
  renderChrome({ index, total }) {
    const pageNum = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    return `<div class="hd-chrome-page">${pageNum}</div>${CORNER_MARKS_SVG}`;
  },
};
