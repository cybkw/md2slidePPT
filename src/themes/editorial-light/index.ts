import type { ThemePack } from '../types.js';
import { tokensCss } from './tokens.css.js';
import { layoutsCss } from './layouts.css.js';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export const editorialLightTheme: ThemePack = {
  id: 'editorial-light',
  name: 'Editorial Light（杂志风）',
  description: '极简编辑部杂志风：暖象牙纸底、衬线与无衬线清晰层级、赤陶细线点缀与克制留白。',
  shikiTheme: 'vitesse-light',
  mermaidConfig: {
    theme: 'base',
    look: 'classic',
    flowchart: {
      htmlLabels: false,
      padding: 18,
    },
    themeVariables: {
      background: '#fbfaf7',
      primaryColor: '#efece5',
      primaryTextColor: '#181816',
      primaryBorderColor: '#8c887e',
      secondaryColor: '#f7f5f0',
      tertiaryColor: '#f3e7e4',
      lineColor: '#5c5a54',
      textColor: '#181816',
      fontFamily: "'PingFang SC', 'Microsoft YaHei UI', system-ui, sans-serif",
      fontSize: '14px',
    },
  },
  tokensCss,
  layoutsCss,
  renderChrome({ index, total, layout, deckTitle, ratio }) {
    const pageNum = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    if (layout === 'cover') {
      return `<div class="ed-chrome-footer"><span class="ed-chrome-mark"></span><span>${pageNum}</span></div>`;
    }
    const headerTitle = deckTitle ? escapeHtml(deckTitle) : 'PRESENTATION';
    return [
      `<div class="ed-chrome-header"><span>${headerTitle}</span><span>${escapeHtml(ratio)}</span></div>`,
      `<div class="ed-chrome-footer"><span class="ed-chrome-mark"></span><span>${pageNum}</span></div>`,
    ].join('\n');
  },
};
