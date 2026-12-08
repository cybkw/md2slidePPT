import type { SlideLayout } from '../types.js';
import type { MdastNode } from '../parser/index.js';
import { extractPlainText, parseHtmlComment } from '../parser/index.js';
import type { RawSlide } from '../splitter/index.js';

const TAKEAWAY_PATTERN =
  /^(总结|结语|小结|核心结论|要点回顾|关键结论|行动建议|展望|感谢|谢谢|summary|takeaway|takeaways|conclusion|key\s+points?|thanks?|q\s*&\s*a)/i;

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

  const hasMermaid = bodyNodes.some(
    (n) => n.type === 'code' && typeof n.lang === 'string' && n.lang.toLowerCase() === 'mermaid',
  );
  const hasCode = bodyNodes.some(
    (n) => n.type === 'code' && (!n.lang || n.lang.toLowerCase() !== 'mermaid'),
  );
  const hasTable = bodyNodes.some((n) => n.type === 'table');
  const hasList = bodyNodes.some((n) => n.type === 'list');
  const hasBlockquote = bodyNodes.some((n) => n.type === 'blockquote');
  const totalImages = bodyNodes.reduce((sum, n) => sum + countImages(n), 0);
  const pureImageBlocks = bodyNodes.filter(isPureImageParagraph).length;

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

  // 3. Diagram slide (Mermaid)
  if (hasMermaid) {
    return 'diagram';
  }

  // 4. Table slide
  if (hasTable) {
    return 'table';
  }

  // 5. Quote slide
  if (hasBlockquote && !hasCode && !hasList && totalImages === 0 && bodyNodes.length <= 2) {
    return 'quote';
  }

  // 6. Media split slide: one image + accompanying text/list
  if (totalImages === 1 && pureImageBlocks === 1 && bodyNodes.length >= 2 && !hasCode) {
    return 'media-split';
  }

  // 7. Code focus slide
  if (hasCode) {
    return 'code-focus';
  }

  // 8. Final takeaway slide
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
