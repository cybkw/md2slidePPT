import type { ThemePack } from '../types.js';
import { tokensCss } from './tokens.css.js';
import { layoutsCss } from './layouts.css.js';

export const auroraDarkTheme: ThemePack = {
  id: 'aurora-dark',
  name: 'Aurora Dark（深空极光风）',
  description:
    '深空黑蓝底 + 唯一极光青高光（60-30-10 法则），配超大章节序号、正反语义对比卡与底部结论锚点条。',
  shikiTheme: 'vitesse-dark',
  mermaidConfig: {
    theme: 'base',
    look: 'classic',
    flowchart: {
      htmlLabels: false,
      padding: 18,
    },
    themeVariables: {
      background: '#0d1224',
      primaryColor: '#122238',
      primaryTextColor: '#e6edf3',
      primaryBorderColor: '#38f9d7',
      secondaryColor: '#182038',
      secondaryBorderColor: '#64748b',
      tertiaryColor: '#112a36',
      lineColor: '#38f9d7',
      textColor: '#e6edf3',
      fontFamily: "'PingFang SC', 'Microsoft YaHei UI', system-ui, sans-serif",
      fontSize: '14px',
    },
  },
  tokensCss,
  layoutsCss,
  renderChrome({ index }) {
    return `<div class="au-chrome-ring" aria-hidden="true"></div><div class="au-chrome-page">${index + 1}</div>`;
  },
};
