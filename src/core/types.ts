export type AspectRatio = '16:9' | '4:3' | '3:4';

export interface CanvasSize {
  width: number;
  height: number;
}

export const CANVAS_SIZES: Record<AspectRatio, CanvasSize> = {
  '16:9': { width: 1280, height: 720 },
  '4:3': { width: 1024, height: 768 },
  '3:4': { width: 900, height: 1200 },
};

export type SlideLayout =
  | 'cover'
  | 'toc'
  | 'section'
  | 'content'
  | 'two-cols'
  | 'cards'
  | 'steps'
  | 'media-split'
  | 'quote'
  | 'code-focus'
  | 'diagram'
  | 'table'
  | 'takeaway';

export const VALID_LAYOUTS: ReadonlySet<SlideLayout> = new Set<SlideLayout>([
  'cover',
  'toc',
  'section',
  'content',
  'two-cols',
  'cards',
  'steps',
  'media-split',
  'quote',
  'code-focus',
  'diagram',
  'table',
  'takeaway',
]);

export interface DeckMeta {
  title?: string;
  subtitle?: string;
  author?: string;
  date?: string;
  theme?: string;
  ratio?: AspectRatio;
  paginate?: 'auto' | 'manual';
}

export interface SlideDirectives {
  layout?: SlideLayout;
  align?: 'left' | 'center';
  className?: string;
  subtitle?: string;
}

export interface SlideFeatures {
  hasCode: boolean;
  hasMermaid: boolean;
  hasMath: boolean;
}

export interface RenderedSlide {
  index: number;
  total: number;
  layout: SlideLayout;
  title?: string;
  subtitle?: string;
  bodyHtml: string;
  notes: string;
  directives: SlideDirectives;
  features: SlideFeatures;
}

export interface CompiledDeck {
  meta: DeckMeta;
  themeId: string;
  ratio: AspectRatio;
  canvas: CanvasSize;
  slides: RenderedSlide[];
  features: SlideFeatures;
}

export type AssetResolver = (src: string) => Promise<string | null> | string | null;

export interface CompileOptions {
  theme?: string;
  ratio?: AspectRatio;
  paginate?: 'auto' | 'manual';
  resolveAsset?: AssetResolver;
}

export interface BundleAssets {
  playerScript: string;
  playerCss: string;
  mermaidScript?: string;
  katexCss?: string;
}

export interface BuildHtmlOptions extends CompileOptions {
  assets?: Partial<BundleAssets>;
}

export interface BuildHtmlResult {
  html: string;
  deck: CompiledDeck;
}
