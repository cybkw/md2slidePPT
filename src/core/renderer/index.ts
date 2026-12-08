import { unified } from 'unified';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import katex from 'katex';
import { codeToHtml } from 'shiki';
import type {
  AssetResolver,
  DeckMeta,
  RenderedSlide,
  SlideFeatures,
  SlideLayout,
} from '../types.js';
import type { MdastNode, MdastRoot } from '../parser/index.js';
import { extractPlainText, parseHtmlComment } from '../parser/index.js';
import type { RawSlide } from '../splitter/index.js';

export interface RenderSlideOptions {
  layout: SlideLayout;
  totalSlides: number;
  shikiTheme: string;
  deckMeta: DeckMeta;
  resolveAsset?: AssetResolver;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cloneNode<T>(node: T): T {
  return JSON.parse(JSON.stringify(node)) as T;
}

function isPureImageParagraph(node: MdastNode): boolean {
  if (node.type !== 'paragraph' || !Array.isArray(node.children)) return false;
  const meaningful = node.children.filter(
    (c) => !(c.type === 'text' && typeof c.value === 'string' && c.value.trim() === ''),
  );
  return meaningful.length === 1 && meaningful[0].type === 'image';
}

async function highlightCode(code: string, lang: string, shikiTheme: string): Promise<string> {
  const safeLang = lang.trim().toLowerCase() || 'text';
  try {
    return await codeToHtml(code, {
      lang: safeLang,
      theme: shikiTheme,
    });
  } catch {
    return await codeToHtml(code, {
      lang: 'text',
      theme: shikiTheme,
    });
  }
}

async function transformNodesForHtml(
  nodes: MdastNode[],
  shikiTheme: string,
  features: SlideFeatures,
  resolveAsset?: AssetResolver,
): Promise<MdastNode[]> {
  const cloned = cloneNode(nodes);

  const walk = async (node: MdastNode): Promise<MdastNode> => {
    // Code blocks & Mermaid diagrams
    if (node.type === 'code') {
      const codeText = typeof node.value === 'string' ? node.value : '';
      const lang = typeof node.lang === 'string' ? node.lang.trim() : '';

      if (lang.toLowerCase() === 'mermaid') {
        features.hasMermaid = true;
        return {
          type: 'html',
          value: `<div class="slide-mermaid-wrap"><pre class="mermaid">${escapeHtml(codeText)}</pre></div>`,
        };
      }

      features.hasCode = true;
      const highlighted = await highlightCode(codeText, lang, shikiTheme);
      const badge = lang ? `<span class="slide-code-lang">${escapeHtml(lang)}</span>` : '';
      return {
        type: 'html',
        value: `<div class="slide-code-block">${badge}${highlighted}</div>`,
      };
    }

    // Block math $$...$$
    if (node.type === 'math') {
      features.hasMath = true;
      const latex = typeof node.value === 'string' ? node.value : '';
      const rendered = katex.renderToString(latex, {
        displayMode: true,
        throwOnError: false,
      });
      return {
        type: 'html',
        value: `<div class="slide-math-block">${rendered}</div>`,
      };
    }

    // Inline math $...$
    if (node.type === 'inlineMath') {
      features.hasMath = true;
      const latex = typeof node.value === 'string' ? node.value : '';
      const rendered = katex.renderToString(latex, {
        displayMode: false,
        throwOnError: false,
      });
      return {
        type: 'html',
        value: `<span class="slide-math-inline">${rendered}</span>`,
      };
    }

    // Local image asset resolution (e.g., to Base64 Data URL)
    if (node.type === 'image' && typeof node.url === 'string' && resolveAsset) {
      const resolved = await resolveAsset(node.url);
      if (resolved) {
        node.url = resolved;
      }
      return node;
    }

    if (Array.isArray(node.children)) {
      const nextChildren: MdastNode[] = [];
      for (const child of node.children) {
        nextChildren.push(await walk(child));
      }
      node.children = nextChildren;
    }

    return node;
  };

  const result: MdastNode[] = [];
  for (const node of cloned) {
    result.push(await walk(node));
  }
  return result;
}

async function nodesToHtml(
  nodes: MdastNode[],
  shikiTheme: string,
  features: SlideFeatures,
  resolveAsset?: AssetResolver,
): Promise<string> {
  if (!nodes.length) return '';
  const transformed = await transformNodesForHtml(nodes, shikiTheme, features, resolveAsset);
  const root: MdastRoot = { type: 'root', children: transformed };

  const processor = unified()
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeStringify, { allowDangerousHtml: true });

  const hast = await processor.run(root as never);
  return String(processor.stringify(hast as never));
}

function splitTwoColumns(bodyNodes: MdastNode[]): [MdastNode[], MdastNode[]] {
  const breakIdx = bodyNodes.findIndex(
    (n) =>
      n.type === 'html' &&
      typeof n.value === 'string' &&
      parseHtmlComment(n.value)?.kind === 'col-break',
  );

  if (breakIdx !== -1) {
    return [bodyNodes.slice(0, breakIdx), bodyNodes.slice(breakIdx + 1)];
  }

  // Fallback: split at second H3 if present
  const h3Indices = bodyNodes
    .map((n, idx) => (n.type === 'heading' && n.depth === 3 ? idx : -1))
    .filter((idx) => idx > 0);
  if (h3Indices.length >= 1) {
    const cut = h3Indices[0];
    return [bodyNodes.slice(0, cut), bodyNodes.slice(cut)];
  }

  // Fallback: balanced midpoint split
  const mid = Math.ceil(bodyNodes.length / 2);
  return [bodyNodes.slice(0, mid), bodyNodes.slice(mid)];
}

export async function renderSlide(
  slide: RawSlide,
  options: RenderSlideOptions,
): Promise<RenderedSlide> {
  const { layout, totalSlides, shikiTheme, deckMeta, resolveAsset } = options;
  const features: SlideFeatures = {
    hasCode: false,
    hasMermaid: false,
    hasMath: false,
  };

  // Extract slide heading (first H1 or H2)
  const headingIdx = slide.nodes.findIndex(
    (n) => n.type === 'heading' && (n.depth === 1 || n.depth === 2),
  );
  const headingNode = headingIdx >= 0 ? slide.nodes[headingIdx] : undefined;
  const title = headingNode ? extractPlainText(headingNode).trim() : undefined;

  let bodyNodes = slide.nodes.filter((_, idx) => idx !== headingIdx);
  let subtitle = slide.directives.subtitle;

  // On cover slides, allow frontmatter subtitle or first short paragraph as subtitle
  if (layout === 'cover') {
    if (!subtitle && deckMeta.subtitle) {
      subtitle = deckMeta.subtitle;
      if (
        bodyNodes.length > 0 &&
        bodyNodes[0].type === 'paragraph' &&
        extractPlainText(bodyNodes[0]).trim() === subtitle
      ) {
        bodyNodes = bodyNodes.slice(1);
      }
    } else if (
      !subtitle &&
      bodyNodes.length > 0 &&
      bodyNodes[0].type === 'paragraph' &&
      !isPureImageParagraph(bodyNodes[0])
    ) {
      subtitle = extractPlainText(bodyNodes[0]).trim();
      bodyNodes = bodyNodes.slice(1);
    }
  } else if (layout === 'section' && !subtitle && bodyNodes.length > 0 && bodyNodes[0].type === 'paragraph') {
    subtitle = extractPlainText(bodyNodes[0]).trim();
    bodyNodes = bodyNodes.slice(1);
  }

  const parts: string[] = [];

  if (layout === 'cover') {
    const extraHtml = await nodesToHtml(bodyNodes, shikiTheme, features, resolveAsset);
    const metaItems = [deckMeta.author, deckMeta.date].filter(Boolean);
    const metaHtml = metaItems.length
      ? `<div class="slide-cover-meta">${metaItems.map((m) => `<span>${escapeHtml(m!)}</span>`).join('<span class="slide-meta-dot">·</span>')}</div>`
      : '';

    parts.push(`<div class="slide-cover-inner">`);
    parts.push(`<div class="slide-cover-rule"></div>`);
    if (title) parts.push(`<h1 class="slide-cover-title">${escapeHtml(title)}</h1>`);
    if (subtitle) parts.push(`<p class="slide-cover-subtitle">${escapeHtml(subtitle)}</p>`);
    if (extraHtml) parts.push(`<div class="slide-cover-extra">${extraHtml}</div>`);
    if (metaHtml) parts.push(metaHtml);
    parts.push(`</div>`);
  } else if (layout === 'section') {
    const extraHtml = await nodesToHtml(bodyNodes, shikiTheme, features, resolveAsset);
    parts.push(`<div class="slide-section-inner">`);
    parts.push(`<div class="slide-section-rule"></div>`);
    if (title) parts.push(`<h1 class="slide-section-title">${escapeHtml(title)}</h1>`);
    if (subtitle) parts.push(`<p class="slide-section-subtitle">${escapeHtml(subtitle)}</p>`);
    if (extraHtml) parts.push(`<div class="slide-section-extra">${extraHtml}</div>`);
    parts.push(`</div>`);
  } else {
    // Standard header + structured semantic body
    if (title || subtitle) {
      parts.push(`<header class="slide-header">`);
      if (title) parts.push(`<h2 class="slide-title">${escapeHtml(title)}</h2>`);
      parts.push(`<div class="slide-title-underline" aria-hidden="true"></div>`);
      if (subtitle) parts.push(`<p class="slide-subtitle">${escapeHtml(subtitle)}</p>`);
      parts.push(`</header>`);
    }

    if (layout === 'two-cols') {
      const [leftNodes, rightNodes] = splitTwoColumns(bodyNodes);
      const leftHtml = await nodesToHtml(leftNodes, shikiTheme, features, resolveAsset);
      const rightHtml = await nodesToHtml(rightNodes, shikiTheme, features, resolveAsset);
      parts.push(
        `<div class="slide-body slide-two-cols">` +
          `<div class="slide-col slide-col-left">${leftHtml}</div>` +
          `<div class="slide-col-divider" aria-hidden="true"></div>` +
          `<div class="slide-col slide-col-right">${rightHtml}</div>` +
          `</div>`,
      );
    } else if (layout === 'media-split') {
      const imgIdx = bodyNodes.findIndex(isPureImageParagraph);
      const mediaNodes = imgIdx >= 0 ? [bodyNodes[imgIdx]] : [];
      const textNodes = bodyNodes.filter((_, idx) => idx !== imgIdx);
      const textHtml = await nodesToHtml(textNodes, shikiTheme, features, resolveAsset);
      const mediaHtml = await nodesToHtml(mediaNodes, shikiTheme, features, resolveAsset);
      parts.push(
        `<div class="slide-body slide-media-split">` +
          `<div class="slide-text-pane">${textHtml}</div>` +
          `<div class="slide-media-pane">${mediaHtml}</div>` +
          `</div>`,
      );
    } else {
      const cleanBodyNodes = bodyNodes.filter(
        (n) =>
          !(
            n.type === 'html' &&
            typeof n.value === 'string' &&
            parseHtmlComment(n.value)?.kind === 'col-break'
          ),
      );
      const bodyHtml = await nodesToHtml(cleanBodyNodes, shikiTheme, features, resolveAsset);
      parts.push(`<div class="slide-body">${bodyHtml}</div>`);
    }
  }

  return {
    index: slide.index,
    total: totalSlides,
    layout,
    title,
    subtitle,
    bodyHtml: parts.join('\n'),
    notes: slide.notes.join('\n\n'),
    directives: slide.directives,
    features,
  };
}
