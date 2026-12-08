import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkFrontmatter from 'remark-frontmatter';
import remarkMath from 'remark-math';
import yaml from 'js-yaml';
import type { AspectRatio, DeckMeta, SlideDirectives, SlideLayout } from '../types.js';
import { VALID_LAYOUTS } from '../types.js';

export interface MdastNode {
  type: string;
  depth?: number;
  value?: string;
  lang?: string | null;
  meta?: string | null;
  url?: string;
  alt?: string | null;
  title?: string | null;
  children?: MdastNode[];
  [key: string]: unknown;
}

export interface MdastRoot extends MdastNode {
  type: 'root';
  children: MdastNode[];
}

export interface ParsedMarkdown {
  meta: DeckMeta;
  nodes: MdastNode[];
}

const VALID_RATIOS: ReadonlySet<string> = new Set(['16:9', '4:3', '3:4']);

export function parseMarkdown(markdown: string): ParsedMarkdown {
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkFrontmatter, ['yaml'])
    .use(remarkMath);

  const tree = processor.parse(markdown) as unknown as MdastRoot;
  const meta: DeckMeta = {};
  const nodes: MdastNode[] = [];

  for (const child of tree.children) {
    if (child.type === 'yaml' && typeof child.value === 'string') {
      const parsed = parseYamlFrontmatter(child.value);
      Object.assign(meta, parsed);
      continue;
    }
    nodes.push(child);
  }

  return { meta, nodes };
}

function parseYamlFrontmatter(raw: string): DeckMeta {
  try {
    const data = yaml.load(raw);
    if (!data || typeof data !== 'object') return {};
    const record = data as Record<string, unknown>;
    const meta: DeckMeta = {};

    if (typeof record.title === 'string') meta.title = record.title.trim();
    if (typeof record.subtitle === 'string') meta.subtitle = record.subtitle.trim();
    if (typeof record.author === 'string') meta.author = record.author.trim();
    if (typeof record.date === 'string' || record.date instanceof Date) {
      meta.date =
        record.date instanceof Date
          ? record.date.toISOString().slice(0, 10)
          : record.date.trim();
    }
    if (typeof record.theme === 'string') meta.theme = record.theme.trim();
    if (typeof record.ratio === 'string' && VALID_RATIOS.has(record.ratio.trim())) {
      meta.ratio = record.ratio.trim() as AspectRatio;
    }
    if (record.paginate === 'auto' || record.paginate === 'manual') {
      meta.paginate = record.paginate;
    }

    return meta;
  } catch {
    return {};
  }
}

export type CommentIntent =
  | { kind: 'note'; text: string }
  | { kind: 'col-break' }
  | { kind: 'directives'; directives: SlideDirectives }
  | { kind: 'unknown' };

/**
 * Parses low-intrusion HTML comments used as slide directives or speaker notes:
 * - <!-- layout: two-cols -->
 * - <!-- align: center -->
 * - <!-- subtitle: ... -->
 * - <!-- note: ... --> or multi-line <!-- note\n...\n-->
 * - <!-- col -->
 */
export function parseHtmlComment(rawHtml: string): CommentIntent | null {
  const trimmed = rawHtml.trim();
  const match = /^<!--([\s\S]*?)-->$/.exec(trimmed);
  if (!match) return null;

  const inner = match[1].trim();
  if (!inner) return { kind: 'unknown' };

  if (/^col(?:\s*-?break)?$/i.test(inner)) {
    return { kind: 'col-break' };
  }

  const noteMatch = /^notes?(?::|\s+)([\s\S]+)$/i.exec(inner);
  if (noteMatch) {
    return { kind: 'note', text: noteMatch[1].trim() };
  }

  // Parse one or more key: value directives inside the same comment
  const directives: SlideDirectives = {};
  let matchedAny = false;
  const lines = inner.split(/\r?\n/);

  for (const line of lines) {
    const kv = /^([a-zA-Z_-]+)\s*:\s*(.+)$/.exec(line.trim());
    if (!kv) continue;
    const key = kv[1].toLowerCase();
    const val = kv[2].trim();

    if (key === 'layout' && VALID_LAYOUTS.has(val as SlideLayout)) {
      directives.layout = val as SlideLayout;
      matchedAny = true;
    } else if (key === 'align' && (val === 'left' || val === 'center')) {
      directives.align = val;
      matchedAny = true;
    } else if (key === 'class') {
      directives.className = val;
      matchedAny = true;
    } else if (key === 'subtitle') {
      directives.subtitle = val;
      matchedAny = true;
    }
  }

  return matchedAny ? { kind: 'directives', directives } : { kind: 'unknown' };
}

export function extractPlainText(node: MdastNode): string {
  if (typeof node.value === 'string') return node.value;
  if (!Array.isArray(node.children)) return '';
  return node.children.map(extractPlainText).join('');
}
