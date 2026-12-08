# Three-Gate Verification & Minimal Troubleshooting

Load this reference when `md2slide-check` reports issues or screenshots show visual defects.

## The Three Automated Gates

`md2slide-check <deck.html> [--screenshots <dir>] [--min-font 18]` uses native Node `WebSocket` + local Edge/Chrome headless CDP (set `CHROME_PATH` if the browser is in a custom location):

1. **Static gate**: verifies slide count > 0, zero un-inlined relative image paths (`./...`, `../...`), and zero external CDN `<script>`/`<link>` tags.
2. **Rendered DOM gate**: navigates `#1`..`#N` at `1340×780`, verifying per slide:
   - `.slide-canvas-content` has zero vertical or horizontal overflow (`<= 3px` tolerance).
   - Bottom body/takeaway block does not collide with footer chrome.
   - All `<img>` elements load cleanly (`complete && naturalWidth > 0`).
   - Computed body font size (`p`, `li`, `td`) meets the floor (`>= 18px` by default).
3. **Visual screenshot gate**: captures clean PNGs (with floating HUD hidden) for direct human/agent inspection of orphan line wraps, visual balance, diagram legibility, and illustration blending.

## Targeted Fix Loop (Avoid Breaking Passing Slides)

1. Identify the exact slide number, layout, and failure message from `md2slide-check` or the screenshot.
2. Separate **content density fixes** (trimming verbose bullets, splitting an overloaded slide into two, shortening an `###` heading) from **theme CSS fixes** (font floor, padding, spacing).
3. Apply the minimal change in one place — edit `.md` for single-slide density, or `src/themes/<id>/layouts.css.ts` only for systemic theme bugs.
4. Rebuild (if source TS/CSS changed), re-generate `<deck.html>`, and re-run `md2slide-check` until exit code 0, then visually re-check only the affected slide screenshots.
