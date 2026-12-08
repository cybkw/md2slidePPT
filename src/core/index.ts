import { parseMarkdown } from './parser/index.js';
import { splitIntoSlides } from './splitter/index.js';
import { classifySlideLayout } from './classifier/index.js';
import { renderSlide } from './renderer/index.js';
import { bundleSingleFileHtml } from './bundler/index.js';
import { resolveRuntimeBundleAssets } from './bundler/runtime-assets.js';
import { DEFAULT_THEME_ID, getTheme, listThemes } from '../themes/registry.js';
import {
  CANVAS_SIZES,
  type AspectRatio,
  type BuildHtmlOptions,
  type BuildHtmlResult,
  type CompiledDeck,
  type CompileOptions,
  type SlideFeatures,
} from './types.js';

export * from './types.js';
export { getTheme, listThemes, DEFAULT_THEME_ID } from '../themes/registry.js';
export type { ThemePack, ThemeChromeContext } from '../themes/types.js';
export { parseMarkdown } from './parser/index.js';
export { splitIntoSlides } from './splitter/index.js';
export { classifySlideLayout } from './classifier/index.js';
export { bundleSingleFileHtml } from './bundler/index.js';

export async function compileMarkdown(
  markdown: string,
  options: CompileOptions = {},
): Promise<CompiledDeck> {
  const { meta, nodes } = parseMarkdown(markdown);

  const themeId = options.theme ?? meta.theme ?? DEFAULT_THEME_ID;
  const theme = getTheme(themeId);
  const ratio: AspectRatio = options.ratio ?? meta.ratio ?? '16:9';
  const paginate = options.paginate ?? meta.paginate ?? 'auto';
  const canvas = CANVAS_SIZES[ratio];

  const rawSlides = splitIntoSlides(nodes, paginate);
  const totalSlides = rawSlides.length;

  const slides = [];
  const deckFeatures: SlideFeatures = {
    hasCode: false,
    hasMermaid: false,
    hasMath: false,
  };

  let sectionCounter = 0;
  for (const raw of rawSlides) {
    const layout = classifySlideLayout(raw, totalSlides);
    if (layout === 'section') sectionCounter += 1;
    const rendered = await renderSlide(raw, {
      layout,
      totalSlides,
      shikiTheme: theme.shikiTheme,
      deckMeta: meta,
      sectionIndex: sectionCounter,
      resolveAsset: options.resolveAsset,
    });

    if (rendered.features.hasCode) deckFeatures.hasCode = true;
    if (rendered.features.hasMermaid) deckFeatures.hasMermaid = true;
    if (rendered.features.hasMath) deckFeatures.hasMath = true;

    slides.push(rendered);
  }

  return {
    meta,
    themeId: theme.id,
    ratio,
    canvas,
    slides,
    features: deckFeatures,
  };
}

export async function buildHtml(
  markdown: string,
  options: BuildHtmlOptions = {},
): Promise<BuildHtmlResult> {
  const deck = await compileMarkdown(markdown, options);
  const theme = getTheme(deck.themeId);
  const assets = resolveRuntimeBundleAssets(deck.features, options.assets);
  const html = bundleSingleFileHtml(deck, theme, assets);

  return { html, deck };
}
