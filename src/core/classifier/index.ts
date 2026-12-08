import type { SlideLayout } from '../types.js';
import type { MdastNode } from '../parser/index.js';
import { extractPlainText, parseHtmlComment } from '../parser/index.js';
import type { RawSlide } from '../splitter/index.js';

const TAKEAWAY_PATTERN =
  /^(总结|结语|小结|本课小结|核心结论|要点回顾|关键结论|行动建议|展望|感谢|谢谢|summary|takeaway|takeaways|conclusion|key\s+points?|thanks?|q\s*&\s*a)/i;

const TOC_PATTERN = /^(目录|本课目录|课程目录|大纲|内容大纲|contents?|agenda|outline)$/i;

const STEP_HEADING_PATTERN = /^(?:step\s*0?\d|第\s*[0-9一二三四五六七八九十]+\s*步|0?\d[\.\s、·])/i;

function countImages(node: MdastNode): number {
  if (node.type === 'image') return 1;
  if (!Array.isArray(node.children)) return 0;
  return node.children.reduce((sum, child) => sum + countImages(child), 0);
}

function isPureImageParagraph(node: MdastNode): boolean {
  if (node.type !== 'paragraph' || !Array.isArray(node.children)) return false;
  const meaningful = node.children.filter(
    (c) => !(c.type === 'text' && typeof c.value === 'string' && c.value.trim() === ''),
  );
  return meaningful.length === 1 && meaningful[0].type === 'image';
}

function hasColBreak(nodes: MdastNode[]): boolean {
  return nodes.some(
    (n) =>
      n.type === 'html' &&
      typeof n.value === 'string' &&
      parseHtmlComment(n.value)?.kind === 'col-break',
  );
}

/**
 * Classifies a slide into a semantic layout based on its AST structure.
 * Explicit `<!-- layout: ... -->` directives always take precedence.
 */
export function classifySlideLayout(slide: RawSlide, totalSlides: number): SlideLayout {
  if (slide.directives.layout) {
    return slide.directives.layout;
  }

  const { nodes, index } = slide;

  if (hasColBreak(nodes)) {
    return 'two-cols';
  }

  const firstHeading = nodes.find((n) => n.type === 'heading' && (n.depth === 1 || n.depth === 2));
  const firstHeadingDepth = firstHeading?.depth;
  const firstHeadingText = firstHeading ? extractPlainText(firstHeading).trim() : '';

  const bodyNodes = nodes.filter((n) => n !== firstHeading);

  // Strip trailing takeaway blockquote when evaluating structural body features
  const coreBodyNodes =
    bodyNodes.length >= 2 && bodyNodes[bodyNodes.length - 1].type === 'blockquote'
      ? bodyNodes.slice(0, -1)
      : bodyNodes;

  const h3Nodes = coreBodyNodes.filter((n) => n.type === 'heading' && n.depth === 3);
  const hasMermaid = coreBodyNodes.some(
    (n) => n.type === 'code' && typeof n.lang === 'string' && n.lang.toLowerCase() === 'mermaid',
  );
  const hasCode = coreBodyNodes.some(
    (n) => n.type === 'code' && (!n.lang || n.lang.toLowerCase() !== 'mermaid'),
  );
  const hasTable = coreBodyNodes.some((n) => n.type === 'table');
  const hasList = coreBodyNodes.some((n) => n.type === 'list');
  const hasBlockquote = bodyNodes.some((n) => n.type === 'blockquote');
  const totalImages = coreBodyNodes.reduce((sum, n) => sum + countImages(n), 0);
  const pureImageBlocks = coreBodyNodes.filter(isPureImageParagraph).length;

  // 1. Cover slide: first slide with H1 and lightweight metadata/subtitle
  if (
    index === 0 &&
    firstHeadingDepth === 1 &&
    !hasCode &&
    !hasMermaid &&
    !hasTable &&
    !hasList &&
    bodyNodes.length <= 3
  ) {
    return 'cover';
  }

  // 2. Section divider slide: non-first slide with H1 and minimal intro
  if (
    index > 0 &&
    firstHeadingDepth === 1 &&
    !hasCode &&
    !hasMermaid &&
    !hasTable &&
    !hasList &&
    totalImages === 0 &&
    bodyNodes.length <= 2
  ) {
    return 'section';
  }

  // 3. Table of contents slide
  if (
    firstHeadingText &&
    TOC_PATTERN.test(firstHeadingText) &&
    hasList &&
    !hasCode &&
    !hasTable &&
    !hasMermaid
  ) {
    return 'toc';
  }

  // 4. Diagram slide (Mermaid)
  if (hasMermaid) {
    return 'diagram';
  }

  // 5. Table slide
  if (hasTable) {
    return 'table';
  }

  // 6. Quote slide (only when blockquote is the primary content, not a trailing takeaway bar)
  if (hasBlockquote && !hasCode && !hasList && totalImages === 0 && bodyNodes.length <= 2 && h3Nodes.length === 0) {
    return 'quote';
  }

  // 7. Media split slide: one image + accompanying text/list
  if (totalImages === 1 && pureImageBlocks === 1 && coreBodyNodes.length >= 2 && !hasCode) {
    return 'media-split';
  }

  // 8. Steps / Cards layouts derived from 3–4 H3 sections
  if (h3Nodes.length >= 3 && h3Nodes.length <= 4 && !hasTable && !hasMermaid) {
    const allStepLike = h3Nodes.every((h) => STEP_HEADING_PATTERN.test(extractPlainText(h).trim()));
    return allStepLike ? 'steps' : 'cards';
  }

  // 9. Code focus slide
  if (hasCode) {
    return 'code-focus';
  }

  // 10. Final takeaway slide
  if (
    index === totalSlides - 1 &&
    totalSlides > 2 &&
    firstHeadingText &&
    TAKEAWAY_PATTERN.test(firstHeadingText)
  ) {
    return 'takeaway';
  }

  return 'content';
}
