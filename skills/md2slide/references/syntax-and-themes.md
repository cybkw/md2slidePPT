# Syntax, Themes & Theme Pack Authoring Reference

Load this reference when compressing long-form articles into slide-ready Markdown, applying layout directives, or creating a new Theme Pack.

## Built-in Themes

| Theme ID | Mood | Palette & Key Traits |
| --- | --- | --- |
| `editorial-light` (default) | Minimalist editorial magazine | Warm ivory `#F7F5F0`, serif headings + clean sans body, terracotta hairline `#9E3B2E`, generous margins |
| `handdrawn-paper` | Technical handdrawn notebook | Near-white paper `#FBFAF5`, fine ink lines, 4 soft pastel marker highlights, faint corner marks, Mermaid `look: 'handDrawn'` |
| `handdrawn-eink` | Matte e-ink reader notes | Cool-warm matte `#EAEBE4` micro-grain, strict monochrome ink scale, inverted black-white positive badges, grayscale code blocks |
| `aurora-dark` | Deep-space high-contrast keynote | 60-30-10 dark navy `#050510` + single aurora cyan `#38f9d7` accent, subtle orbit ring, giant section numerals, terminal code frames |

## Slide Authoring Syntax (Low-Intrusion Markdown)

- **Pagination**: `#` starts a cover (slide 1) or section divider (later slides with giant watermark numerals); `##` starts a body slide; `---` forces a manual break. Set `paginate: manual` in YAML frontmatter to split only on `---`.
- **Frontmatter**: supports `title`, `subtitle`, `author`, `date`, `theme`, `ratio` (`16:9` | `4:3` | `3:4`), and `paginate`. CLI flags override frontmatter.
- **Auto-inferred & explicit layouts** (`<!-- layout: <name> -->`):
  - `toc`: heading `目录` / `本课目录` / `Agenda` + list items (supports `01 Title [Pill Tag]`).
  - `two-cols`: use `<!-- layout: two-cols -->` and split left/right with `<!-- col -->`. Headings containing negative keywords (`避坑`, `误区`, `传统`, `反例`, `×`) or positive keywords (`推荐`, `正解`, `工作流`, `✓`) automatically receive contrast styling.
  - `steps` / `cards`: 3–4 `###` sub-sections on one slide (prefix `01` / `STEP 01` triggers `steps` arrows; suffix `[Tag]` adds a pill badge).
  - `diagram`: Mermaid code block, or explicit `<!-- layout: diagram -->` for a full-width centered illustration + single caption sentence (omit `FIG 01` / `图 1` captions under handdrawn illustrations).
  - `media-split`: 1 standalone image + text/list automatically splits side by side.
  - `table`, `code-focus`, `quote`, `takeaway`, `content`.
- **Bottom takeaway anchor bar**: a trailing `> One-sentence conclusion` blockquote at the end of any multi-block body slide automatically docks as a styled bottom takeaway strip.
- **Speaker notes**: `<!-- note: Single-line or multi-line notes -->` (toggled with `N` during playback).
- **Readability rules**:
  - Keep titles concise (6–18 Chinese characters) so sub-headings avoid single-character orphan wraps.
  - Keep each column in `two-cols` to 3–4 short bullets; split into two slides instead of shrinking font sizes below `18px`.
  - Numbers paired with short units (`49 倍`, `6000 积分`, `95%`) are automatically wrapped in `.md2-nowrap` by the renderer.

## Authoring a New Theme Pack (Inside the Repository)

1. Create `src/themes/<theme-id>/` with `tokens.css.ts`, `layouts.css.ts`, and `index.ts` exporting a `ThemePack`.
2. Export CSS as TypeScript template strings (`*.css.ts`) so `tsup`, `tsx`, and `vitest` resolve identically without custom CSS loaders.
3. Align `shikiTheme` and `mermaidConfig` (always keep `flowchart: { htmlLabels: false, padding: 18 }`) with the theme background.
4. Implement `renderChrome()` for consistent page numbers and running chrome; lock body title optical size across body pages.
5. Support all layouts (`cover`, `toc`, `section`, `content`, `two-cols`, `cards`, `steps`, `media-split`, `quote`, `code-focus`, `diagram`, `table`, `takeaway`), `.slide-takeaway-bar`, `.is-negative` / `.is-positive`, and `.ratio-3-4` portrait stacking.
6. Register the theme in `src/themes/registry.ts`, update CLI help + tests (`tests/core/pipeline.test.ts`), and credit third-party visual inspirations in `NOTICE.md`.

## Rendering Pitfalls to Preserve

- **Mermaid clipping**: `src/player/runtime.ts` must reset `#md2slide-stage` to `scale(1)` and pass `htmlLabels: false` before `mermaid.run()`, then restore scale.
- **KaTeX vertical scrollbar**: `.slide-math-block` requires `overflow-x: auto; overflow-y: hidden;` with compact `.katex-display { margin: 0.2em 0; }`.
- **Handdrawn image blending**: when using `mix-blend-mode: multiply` to blend illustrations into paper/e-ink backgrounds, never add CSS `filter` on the same `<img>` element (it creates an isolated stacking context and exposes a rectangular background box).
- **Offline discipline**: never reference external CDNs (`https://...`) for fonts, scripts, or images in exported HTML.
