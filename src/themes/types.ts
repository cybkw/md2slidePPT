import type { SlideLayout } from '../core/types.js';

export interface ThemeChromeContext {
  index: number;
  total: number;
  layout: SlideLayout;
  deckTitle?: string;
  ratio: string;
}

export interface ThemePack {
  id: string;
  name: string;
  description: string;
  source?: string;
  shikiTheme: string;
  mermaidConfig: Record<string, unknown>;
  tokensCss: string;
  layoutsCss: string;
  renderChrome?: (ctx: ThemeChromeContext) => string;
}
