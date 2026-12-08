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
  sectionIndex?: number;
  resolveAsset?: AssetResolver;
}

const POSITIVE_HINT =
  /(?:推荐|建议|正解|正确|好指令|新方案|优势|工作流|黄金平衡|项目思维|顾问式|✓|✔|✅)/i;
const NEGATIVE_HINT =
  /(?:避坑|误区|错误|坏指令|传统|否决|痛点|反例|盲开|死磕|缺结构|绑样式|×|✗|❌)/i;

// Prevent awkward line breaks between numbers and short Chinese/symbol units (e.g. "49 倍", "6000 积分", "95%")
const NUM_UNIT_REGEX =
  /(\d+(?:[.,–—-]\d+)?(?:\s*[+＋])?\s*(?:倍|轮|份|项|条|页|个|步|次|组|集|字|分|元|美元|万元|亿元|万|亿|积分|分钟|小时|天|周|月|年|%|px|KB|MB|GB|ms|s|x))/gi;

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

function detectColumnPolarity(nodes: MdastNode[]): 'positive' | 'negative' | 'neutral' {
  const heading = nodes.find((n) => n.type === 'heading');
  const sampleText = heading
    ? extractPlainText(heading)
    : nodes.slice(0, 2).map(extractPlainText).join(' ');

  const hasNeg = NEGATIVE_HINT.test(sampleText);
  const hasPos = POSITIVE_HINT.test(sampleText);
  if (hasNeg && !hasPos) return 'negative';
  if (hasPos && !hasNeg) return 'positive';
  return 'neutral';
}

/**
 * Wraps numeric + unit spans in `<span class="md2-nowrap">` inside rendered HTML text nodes,
 * skipping `<pre>`, `<code>`, `<svg>`, and `<script>` blocks.
 */
export function applyNumericNoWrap(html: string): string {
  const skipTags = new Set(['pre', 'code', 'svg', 'script', 'style']);
  const tokens = html.split(/(<[^>]+>)/g);
  const stack: string[] = [];

  return tokens
    .map((token) => {
      if (token.startsWith('<')) {
        const closeMatch = /^<\/([a-zA-Z0-9-]+)/.exec(token);
        if (closeMatch) {
          const tag = closeMatch[1].toLowerCase();
          const idx = stack.lastIndexOf(tag);
          if (idx >= 0) stack.splice(idx, 1);
          return token;
        }
        const openMatch = /^<([a-zA-Z0-9-]+)/.exec(token);
        if (openMatch && !token.endsWith('/>')) {
          const tag = openMatch[1].toLowerCase();
          if (skipTags.has(tag)) stack.push(tag);
        }
        return token;
      }

      if (stack.length > 0 || !token.trim()) return token;
      return token.replace(NUM_UNIT_REGEX, '<span class="md2-nowrap">$1</span>');
    })
    .join('');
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
  const rawHtml = String(processor.stringify(hast as never));
  return applyNumericNoWrap(rawHtml);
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

  const h3Indices = bodyNodes
    .map((n, idx) => (n.type === 'heading' && n.depth === 3 ? idx : -1))
    .filter((idx) => idx > 0);
  if (h3Indices.length >= 1) {
    const cut = h3Indices[0];
    return [bodyNodes.slice(0, cut), bodyNodes.slice(cut)];
  }

  const mid = Math.ceil(bodyNodes.length / 2);
  return [bodyNodes.slice(0, mid), bodyNodes.slice(mid)];
}

interface CardGroup {
  title: string;
  badge?: string;
  bodyNodes: MdastNode[];
  polarity: 'positive' | 'negative' | 'neutral';
}

function splitIntoCardGroups(bodyNodes: MdastNode[]): { introNodes: MdastNode[]; groups: CardGroup[] } {
  const h3Indices = bodyNodes
    .map((n, idx) => (n.type === 'heading' && n.depth === 3 ? idx : -1))
    .filter((idx) => idx >= 0);

  if (h3Indices.length === 0) {
    // Fallback: treat top-level list items as cards
    const listNode = bodyNodes.find((n) => n.type === 'list' && Array.isArray(n.children));
    if (listNode && Array.isArray(listNode.children)) {
      const introNodes = bodyNodes.filter((n) => n !== listNode);
      const groups: CardGroup[] = listNode.children.map((item, idx) => {
        const text = extractPlainText(item).trim();
        const splitMatch = /^([^：:]+)[：:]\s*([\s\S]+)$/.exec(text);
        return {
          title: splitMatch ? splitMatch[1].trim() : `要点 ${String(idx + 1).padStart(2, '0')}`,
          bodyNodes: splitMatch
            ? [{ type: 'paragraph', children: [{ type: 'text', value: splitMatch[2].trim() }] }]
            : (item.children ?? []),
          polarity: detectColumnPolarity([item]),
        };
      });
      return { introNodes, groups };
    }
    return { introNodes: bodyNodes, groups: [] };
  }

  const introNodes = bodyNodes.slice(0, h3Indices[0]);
  const groups: CardGroup[] = [];

  for (let i = 0; i < h3Indices.length; i++) {
    const start = h3Indices[i];
    const end = i + 1 < h3Indices.length ? h3Indices[i + 1] : bodyNodes.length;
    const rawTitle = extractPlainText(bodyNodes[start]).trim();
    const slice = bodyNodes.slice(start + 1, end);

    // Optional inline badge syntax inside H3: "标题 [标签]" or "标题｜标签"
    let title = rawTitle;
    let badge: string | undefined;
    const bracketMatch = /^(.+?)\s*\[([^\]]+)\]\s*$/.exec(rawTitle);
    const pipeMatch = /^(.+?)\s*[|｜]\s*(.+)$/.exec(rawTitle);
    if (bracketMatch) {
      title = bracketMatch[1].trim();
      badge = bracketMatch[2].trim();
    } else if (pipeMatch) {
      title = pipeMatch[1].trim();
      badge = pipeMatch[2].trim();
    }

    groups.push({
      title,
      badge,
      bodyNodes: slice,
      polarity: detectColumnPolarity([bodyNodes[start], ...slice]),
    });
  }

  return { introNodes, groups };
}

function parseSectionNumber(title?: string, fallbackIndex?: number): { num: string; cleanTitle: string } {
  if (!title) {
    return { num: String(fallbackIndex ?? 1).padStart(2, '0'), cleanTitle: '' };
  }
  const match = /^(?:0?(\d{1,2})\s*[\.\s、:：-]\s*|第\s*([0-9]+)\s*[章节部分]\s*[\.\s、:：-]?\s*)(.+)$/.exec(
    title.trim(),
  );
  if (match) {
    const parsedNum = match[1] ?? match[2] ?? String(fallbackIndex ?? 1);
    return { num: parsedNum.padStart(2, '0'), cleanTitle: match[3].trim() };
  }
  return { num: String(fallbackIndex ?? 1).padStart(2, '0'), cleanTitle: title };
}

function parseTocItem(raw: string, idx: number): { num: string; text: string; tag?: string } {
  let text = raw.trim();
  let num = String(idx + 1).padStart(2, '0');
  let tag: string | undefined;

  const numMatch = /^(0?\d{1,2})\s+(.+)$/.exec(text);
  if (numMatch) {
    num = numMatch[1].padStart(2, '0');
    text = numMatch[2].trim();
  }

  const tagMatch = /^(.+?)\s*\[([^\]]+)\]\s*$/.exec(text);
  if (tagMatch) {
    text = tagMatch[1].trim();
    tag = tagMatch[2].trim();
  }

  return { num, text, tag };
}

export async function renderSlide(
  slide: RawSlide,
  options: RenderSlideOptions,
): Promise<RenderedSlide> {
  const { layout, totalSlides, shikiTheme, deckMeta, sectionIndex, resolveAsset } = options;
  const features: SlideFeatures = {
    hasCode: false,
    hasMermaid: false,
    hasMath: false,
  };

  const headingIdx = slide.nodes.findIndex(
    (n) => n.type === 'heading' && (n.depth === 1 || n.depth === 2),
  );
  const headingNode = headingIdx >= 0 ? slide.nodes[headingIdx] : undefined;
  const title = headingNode ? extractPlainText(headingNode).trim() : undefined;

  let bodyNodes = slide.nodes.filter((_, idx) => idx !== headingIdx);
  let subtitle = slide.directives.subtitle;

  // Extract optional trailing takeaway bar (last blockquote on multi-block non-quote/cover/section slides)
  let takeawayNode: MdastNode | null = null;
  if (
    layout !== 'cover' &&
    layout !== 'section' &&
    layout !== 'quote' &&
    bodyNodes.length >= 2 &&
    bodyNodes[bodyNodes.length - 1].type === 'blockquote'
  ) {
    takeawayNode = bodyNodes[bodyNodes.length - 1];
    bodyNodes = bodyNodes.slice(0, -1);
  }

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
    if (title) parts.push(`<h1 class="slide-cover-title">${applyNumericNoWrap(escapeHtml(title))}</h1>`);
    if (subtitle) parts.push(`<p class="slide-cover-subtitle">${applyNumericNoWrap(escapeHtml(subtitle))}</p>`);
    if (extraHtml) parts.push(`<div class="slide-cover-extra">${extraHtml}</div>`);
    if (metaHtml) parts.push(metaHtml);
    parts.push(`</div>`);
  } else if (layout === 'section') {
    const extraHtml = await nodesToHtml(bodyNodes, shikiTheme, features, resolveAsset);
    const { num, cleanTitle } = parseSectionNumber(title, sectionIndex);
    parts.push(`<div class="slide-section-inner">`);
    parts.push(`<div class="slide-section-num" aria-hidden="true">${escapeHtml(num)}</div>`);
    parts.push(`<div class="slide-section-rule"></div>`);
    if (cleanTitle) {
      parts.push(`<h1 class="slide-section-title">${applyNumericNoWrap(escapeHtml(cleanTitle))}</h1>`);
    }
    if (subtitle) parts.push(`<p class="slide-section-subtitle">${applyNumericNoWrap(escapeHtml(subtitle))}</p>`);
    if (extraHtml) parts.push(`<div class="slide-section-extra">${extraHtml}</div>`);
    parts.push(`</div>`);
  } else if (layout === 'toc') {
    const listNode = bodyNodes.find((n) => n.type === 'list' && Array.isArray(n.children));
    const items = listNode?.children ?? [];
    const tocItemsHtml = items
      .map((item, idx) => {
        const parsed = parseTocItem(extractPlainText(item), idx);
        const tagHtml = parsed.tag
          ? `<span class="slide-toc-tag">${escapeHtml(parsed.tag)}</span>`
          : '';
        return (
          `<li class="slide-toc-item">` +
          `<span class="slide-toc-num">${escapeHtml(parsed.num)}</span>` +
          `<span class="slide-toc-text">${applyNumericNoWrap(escapeHtml(parsed.text))}</span>` +
          tagHtml +
          `</li>`
        );
      })
      .join('\n');

    parts.push(`<div class="slide-toc-grid">`);
    parts.push(`<div class="slide-toc-aside">`);
    parts.push(`<h2 class="slide-toc-title">${escapeHtml(title ?? '目录')}</h2>`);
    parts.push(`<div class="slide-title-underline" aria-hidden="true"></div>`);
    if (subtitle) parts.push(`<p class="slide-subtitle">${escapeHtml(subtitle)}</p>`);
    parts.push(`</div>`);
    parts.push(`<ol class="slide-toc-list">${tocItemsHtml}</ol>`);
    parts.push(`</div>`);
  } else {
    if (title || subtitle) {
      parts.push(`<header class="slide-header">`);
      if (title) parts.push(`<h2 class="slide-title">${applyNumericNoWrap(escapeHtml(title))}</h2>`);
      parts.push(`<div class="slide-title-underline" aria-hidden="true"></div>`);
      if (subtitle) parts.push(`<p class="slide-subtitle">${applyNumericNoWrap(escapeHtml(subtitle))}</p>`);
      parts.push(`</header>`);
    }

    if (layout === 'two-cols') {
      const [leftNodes, rightNodes] = splitTwoColumns(bodyNodes);
      const leftPolarity = detectColumnPolarity(leftNodes);
      const rightPolarity = detectColumnPolarity(rightNodes);
      const leftHtml = await nodesToHtml(leftNodes, shikiTheme, features, resolveAsset);
      const rightHtml = await nodesToHtml(rightNodes, shikiTheme, features, resolveAsset);
      parts.push(
        `<div class="slide-body slide-two-cols">` +
          `<div class="slide-col slide-col-left is-${leftPolarity}">${leftHtml}</div>` +
          `<div class="slide-col-divider" aria-hidden="true"></div>` +
          `<div class="slide-col slide-col-right is-${rightPolarity}">${rightHtml}</div>` +
          `</div>`,
      );
    } else if (layout === 'cards' || layout === 'steps') {
      const { introNodes, groups } = splitIntoCardGroups(bodyNodes);
      const introHtml = introNodes.length
        ? `<div class="slide-cards-intro">${await nodesToHtml(introNodes, shikiTheme, features, resolveAsset)}</div>`
        : '';

      const renderedCards: string[] = [];
      for (let i = 0; i < groups.length; i++) {
        const g = groups[i];
        const cardHtml = await nodesToHtml(g.bodyNodes, shikiTheme, features, resolveAsset);
        const stepNum = String(i + 1).padStart(2, '0');
        const isLastHighlight =
          g.polarity === 'positive' ||
          (g.polarity === 'neutral' &&
            layout === 'cards' &&
            i === groups.length - 1 &&
            groups.every((x) => x.polarity !== 'positive'));

        const cardClasses = [
          'slide-card',
          `is-${g.polarity}`,
          isLastHighlight ? 'is-featured' : '',
        ]
          .filter(Boolean)
          .join(' ');

        const badgeHtml = g.badge
          ? `<span class="slide-card-badge">${escapeHtml(g.badge)}</span>`
          : layout === 'steps'
            ? `<span class="slide-card-step">STEP ${stepNum}</span>`
            : `<span class="slide-card-num">${stepNum}</span>`;

        const arrowHtml =
          layout === 'steps' && i < groups.length - 1
            ? `<div class="slide-step-arrow" aria-hidden="true">→</div>`
            : '';

        renderedCards.push(
          `<article class="${cardClasses}">` +
            `<div class="slide-card-head">${badgeHtml}<h3 class="slide-card-title">${applyNumericNoWrap(escapeHtml(g.title))}</h3></div>` +
            `<div class="slide-card-content">${cardHtml}</div>` +
            `</article>${arrowHtml}`,
        );
      }

      const containerClass =
        layout === 'steps'
          ? `slide-steps-grid cols-${groups.length}`
          : `slide-cards-grid cols-${groups.length}`;

      parts.push(
        `<div class="slide-body slide-deck-cards">${introHtml}<div class="${containerClass}">${renderedCards.join('\n')}</div></div>`,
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

    if (takeawayNode) {
      const takeawayInner = await nodesToHtml(
        takeawayNode.children ?? [],
        shikiTheme,
        features,
        resolveAsset,
      );
      parts.push(`<footer class="slide-takeaway-bar">${takeawayInner}</footer>`);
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
