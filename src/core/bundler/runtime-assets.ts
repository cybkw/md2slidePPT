import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import type { BundleAssets } from '../types.js';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

let cachedKatexCss: string | null = null;
let cachedMermaidJs: string | null = null;
let cachedPlayerCss: string | null = null;
let cachedPlayerJs: string | null = null;

function findProjectRoot(): string {
  let dir = __dirname;
  for (let i = 0; i < 6; i++) {
    if (fs.existsSync(path.join(dir, 'package.json'))) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return process.cwd();
}

export function loadPlayerCss(): string {
  if (cachedPlayerCss !== null) return cachedPlayerCss;
  const root = findProjectRoot();
  const candidates = [
    path.join(root, 'src', 'player', 'runtime.css'),
    path.join(root, 'dist', 'player', 'runtime.css'),
  ];
  for (const file of candidates) {
    if (fs.existsSync(file)) {
      cachedPlayerCss = fs.readFileSync(file, 'utf-8');
      return cachedPlayerCss;
    }
  }
  return '';
}

export function loadPlayerScript(): string {
  if (cachedPlayerJs !== null) return cachedPlayerJs;
  const root = findProjectRoot();
  const distPlayer = path.join(root, 'dist', 'player', 'runtime.js');
  if (fs.existsSync(distPlayer)) {
    cachedPlayerJs = fs.readFileSync(distPlayer, 'utf-8');
    return cachedPlayerJs;
  }
  return '/* Build player first with npm run build */';
}

/**
 * Loads KaTeX CSS and inlines referenced .woff2 fonts as Base64 Data URLs
 * so mathematical notation renders offline without external CDN or missing glyphs.
 */
export function loadInlinedKatexCss(): string {
  if (cachedKatexCss !== null) return cachedKatexCss;

  const katexPkg = require.resolve('katex/package.json');
  const katexDistDir = path.join(path.dirname(katexPkg), 'dist');
  const cssPath = path.join(katexDistDir, 'katex.min.css');
  let css = fs.readFileSync(cssPath, 'utf-8');

  // Keep only woff2 font entries (modern browsers all support woff2) and inline them
  css = css.replace(
    /src:url\(fonts\/([^)]+\.woff2)\) format\("woff2"\)(?:,url\(fonts\/[^)]+\) format\("[^"]+"\))*/g,
    (_match, fontFile: string) => {
      const fullPath = path.join(katexDistDir, 'fonts', fontFile);
      if (!fs.existsSync(fullPath)) return '';
      const b64 = fs.readFileSync(fullPath).toString('base64');
      return `src:url("data:font/woff2;base64,${b64}") format("woff2")`;
    },
  );

  cachedKatexCss = css;
  return cachedKatexCss;
}

export function loadMermaidScript(): string {
  if (cachedMermaidJs !== null) return cachedMermaidJs;
  const mermaidPkg = require.resolve('mermaid/package.json');
  const scriptPath = path.join(path.dirname(mermaidPkg), 'dist', 'mermaid.min.js');
  cachedMermaidJs = fs.readFileSync(scriptPath, 'utf-8');
  return cachedMermaidJs;
}

export function resolveRuntimeBundleAssets(
  features: { hasMermaid: boolean; hasMath: boolean },
  overrides?: Partial<BundleAssets>,
): BundleAssets {
  return {
    playerCss: overrides?.playerCss ?? loadPlayerCss(),
    playerScript: overrides?.playerScript ?? loadPlayerScript(),
    katexCss:
      overrides?.katexCss ?? (features.hasMath ? loadInlinedKatexCss() : undefined),
    mermaidScript:
      overrides?.mermaidScript ?? (features.hasMermaid ? loadMermaidScript() : undefined),
  };
}
