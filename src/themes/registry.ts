import type { ThemePack } from './types.js';
import { editorialLightTheme } from './editorial-light/index.js';
import { handdrawnPaperTheme } from './handdrawn-paper/index.js';
import { handdrawnEinkTheme } from './handdrawn-eink/index.js';
import { auroraDarkTheme } from './aurora-dark/index.js';

export const DEFAULT_THEME_ID = 'editorial-light';

const THEME_MAP = new Map<string, ThemePack>([
  [editorialLightTheme.id, editorialLightTheme],
  [handdrawnPaperTheme.id, handdrawnPaperTheme],
  [handdrawnEinkTheme.id, handdrawnEinkTheme],
  [auroraDarkTheme.id, auroraDarkTheme],
]);

export function listThemes(): ThemePack[] {
  return Array.from(THEME_MAP.values());
}

export function getTheme(id?: string): ThemePack {
  const key = (id ?? DEFAULT_THEME_ID).trim();
  const found = THEME_MAP.get(key);
  if (!found) {
    const available = Array.from(THEME_MAP.keys()).join(', ');
    throw new Error(`Unknown theme "${key}". Available themes: ${available}`);
  }
  return found;
}
