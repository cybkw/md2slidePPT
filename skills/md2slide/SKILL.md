---
name: md2slide
description: Convert Markdown files or drafts into single-file offline HTML slide decks and exact-canvas vector PDFs using md2slide (4 built-in themes: editorial-light, handdrawn-paper, handdrawn-eink, aurora-dark), switch slide styles or aspect ratios, author new Theme Packs, or run three-gate visual verification (overflow, font-size floor, screenshots). Trigger when the user asks to turn Markdown into an HTML/PDF PPT, export slides to PDF, restyle an existing deck, or check generated slides.
---

# md2slide

Turn ordinary Markdown into a single-file offline HTML slide deck while keeping content and visual style decoupled.

## 1. Locate the CLI runtime

Resolve the executable before editing or building slides:

1. Check if `md2slide` is globally installed (`md2slide --version`) or if the current workspace is the `md2slide` repository (`dist/cli/index.js` or `src/cli/index.ts`).
2. If inside a cloned repository without `dist/`, run `npm install` and `npm run build` once.
3. If neither is available, check `MD2SLIDE_HOME` or ask the user for confirmation before installing globally:
   ```bash
   npm install -g git+https://github.com/cybkw/md2slidePPT.git
   ```

Completion criterion: you have a verified command prefix (`md2slide` or `node <repo>/dist/cli/index.js`) and matching checker (`md2slide-check` or `node <repo>/scripts/check-slides.mjs`).

## 2. Route the request

Choose one branch:

- **Convert or iterate content** — user provides a `.md` draft, outline, or text edits. Keep all changes inside `.md`; avoid inlining CSS into slide content. Read [`references/syntax-and-themes.md`](references/syntax-and-themes.md) when compressing long articles into slides or applying layout directives (`toc`, `two-cols`, `steps`, `cards`, `diagram`, takeaway bars, speaker notes).
- **Switch theme or ratio** — re-compile the same `.md` with `--theme <id>` (`editorial-light` | `handdrawn-paper` | `handdrawn-eink` | `aurora-dark`) and/or `--ratio <16:9|4:3|3:4>`. Leave the `.md` content untouched unless overflow occurs.
- **Author a new Theme Pack** — user supplies a style reference image/PDF or visual tokens. Read [`references/syntax-and-themes.md`](references/syntax-and-themes.md) for the `ThemePack` contract and known rendering pitfalls before creating `src/themes/<theme-id>/`.

## 3. Compile the single-file HTML deck (and optional PDF)

Run the CLI:

```bash
# Single-file HTML only
md2slide <input.md> -o <output.html> --theme <theme-id> --ratio 16:9

# HTML + exact-canvas silent PDF together
md2slide <input.md> -o <output.html> --theme <theme-id> --pdf

# Direct PDF export only, or convert an existing HTML deck to PDF
md2slide <input.md> -o <output.pdf> --theme <theme-id>
md2slide pdf <output.html> -o <output.pdf>
```

Default theme is `editorial-light`; default ratio is `16:9`. Relative local images referenced in `<input.md>` are automatically Base64-inlined; Mermaid and KaTeX assets are inlined only when used. Silent PDF export uses local Edge/Chrome CDP (`--browser <path>` or `CHROME_PATH` if custom).

Completion criterion: `<output.html>` (and `<output.pdf>` if requested) exists and the CLI prints slide count, theme ID, canvas size, and file size with exit code 0.

## 4. Verify with the three-gate check

Read [`references/verification-gate.md`](references/verification-gate.md) whenever checks fail or visual defects appear.

Run the automated checker with screenshot output:

```bash
md2slide-check <output.html> --screenshots .tmp/check/<deck-slug>
```

Inspect screenshots of key slides (cover, tables, two-column contrast, diagrams, code/math) directly to confirm clean line breaks, balanced whitespace, and zero clipping. Fix only the root cause and re-run the check until exit code 0.

Completion criterion: `md2slide-check` exits 0 (zero overflow, zero footer collision, zero broken/un-inlined images, body text `>= 18px`, zero external CDN links) and key screenshots pass visual inspection.

## 5. Deliver

Report to the user:
- Output `.html` (and `.pdf` if exported) path, slide count, theme, ratio, and file size.
- Verification summary (checker exit status, screenshots inspected, and PDF page count match if exported).
- Keyboard shortcuts for playback: `←` / `→` / `Space` to navigate, `F` for fullscreen, `N` to toggle speaker notes.
