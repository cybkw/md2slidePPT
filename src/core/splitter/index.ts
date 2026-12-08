import type { SlideDirectives } from '../types.js';
import type { MdastNode } from '../parser/index.js';
import { parseHtmlComment } from '../parser/index.js';

export interface RawSlide {
  index: number;
  nodes: MdastNode[];
  notes: string[];
  directives: SlideDirectives;
}

interface DraftSlide {
  nodes: MdastNode[];
  notes: string[];
  directives: SlideDirectives;
}

function createDraft(): DraftSlide {
  return { nodes: [], notes: [], directives: {} };
}

function hasVisibleNodes(draft: DraftSlide): boolean {
  return draft.nodes.some((node) => {
    if (node.type === 'html' && typeof node.value === 'string') {
      const intent = parseHtmlComment(node.value);
      return intent === null;
    }
    return true;
  });
}

function isHeadingBreak(node: MdastNode): boolean {
  return node.type === 'heading' && (node.depth === 1 || node.depth === 2);
}

/**
 * Splits a flat mdast node stream into logical slides.
 * - `---` (thematicBreak) always starts a new slide.
 * - In `auto` mode (default), `#` and `##` headings also start a new slide
 *   whenever the current slide already contains visible content.
 * - Directives placed immediately above a heading break attach to the upcoming slide.
 */
export function splitIntoSlides(
  nodes: MdastNode[],
  paginate: 'auto' | 'manual' = 'auto',
): RawSlide[] {
  const drafts: DraftSlide[] = [];
  let current = createDraft();
  let pendingDirectives: SlideDirectives | null = null;

  const flushCurrent = () => {
    if (hasVisibleNodes(current)) {
      drafts.push(current);
    }
    current = createDraft();
  };

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];

    // Manual horizontal rule break
    if (node.type === 'thematicBreak') {
      flushCurrent();
      pendingDirectives = null;
      continue;
    }

    // Intercept HTML comments (directives, speaker notes, col-break)
    if (node.type === 'html' && typeof node.value === 'string') {
      const intent = parseHtmlComment(node.value);
      if (intent) {
        if (intent.kind === 'note') {
          current.notes.push(intent.text);
          continue;
        }
        if (intent.kind === 'directives') {
          // If placed right before an auto heading break and current slide already has content,
          // attach these directives to the upcoming slide.
          const nextNode = nodes[i + 1];
          if (
            paginate === 'auto' &&
            hasVisibleNodes(current) &&
            nextNode &&
            isHeadingBreak(nextNode)
          ) {
            pendingDirectives = { ...(pendingDirectives ?? {}), ...intent.directives };
          } else {
            Object.assign(current.directives, intent.directives);
          }
          continue;
        }
        if (intent.kind === 'col-break') {
          current.nodes.push(node);
          continue;
        }
        // Unknown pure HTML comments are omitted from rendered output
        continue;
      }
    }

    // Automatic heading-based pagination (# and ##)
    if (paginate === 'auto' && isHeadingBreak(node) && hasVisibleNodes(current)) {
      flushCurrent();
      if (pendingDirectives) {
        Object.assign(current.directives, pendingDirectives);
        pendingDirectives = null;
      }
    }

    current.nodes.push(node);
  }

  flushCurrent();

  return drafts.map((draft, index) => ({
    index,
    nodes: draft.nodes,
    notes: draft.notes,
    directives: draft.directives,
  }));
}
