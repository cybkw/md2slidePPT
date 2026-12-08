export const layoutsCss = /* css */ `
/* Aurora Dark — Deep Space Subtle Orbit Ring & Page Counter */
.au-chrome-ring {
  position: absolute;
  right: -110px;
  top: 50%;
  transform: translateY(-50%);
  width: 560px;
  height: 560px;
  border-radius: 50%;
  border: 1px solid rgba(56, 249, 215, 0.08);
  box-shadow: inset 0 0 90px rgba(56, 249, 215, 0.04);
  pointer-events: none;
  z-index: 1;
}

.au-chrome-page {
  position: absolute;
  right: 34px;
  bottom: 24px;
  font-family: var(--au-font-mono);
  font-size: 14px;
  color: var(--au-subtle);
  pointer-events: none;
  z-index: 3;
}

.slide-canvas-content {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  padding: var(--au-pad-top) var(--au-pad-x) var(--au-pad-bottom);
  display: flex;
  flex-direction: column;
}

/* Cover Slide — Left-Aligned High-Contrast Aurora Headline */
.layout-cover .slide-canvas-content {
  justify-content: center;
  align-items: flex-start;
}

.slide-cover-inner {
  max-width: 86%;
}

.slide-cover-rule {
  display: none;
}

.slide-cover-title {
  margin: 0 0 22px;
  font-size: 56px;
  font-weight: 700;
  line-height: 1.22;
  letter-spacing: -0.015em;
  color: var(--au-accent);
}

.slide-cover-subtitle {
  margin: 0 0 42px;
  font-size: 22px;
  line-height: 1.6;
  color: var(--au-muted);
}

.slide-cover-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: var(--au-font-mono);
  font-size: 15px;
  color: var(--au-subtle);
}

/* Section Divider Slide — Giant Translucent Teal Numeral + Bright Title */
.layout-section .slide-canvas-content {
  justify-content: center;
  align-items: flex-start;
}

.slide-section-inner {
  max-width: 90%;
}

.slide-section-num {
  font-family: var(--au-font-mono);
  font-size: 132px;
  font-weight: 700;
  line-height: 0.95;
  color: rgba(56, 249, 215, 0.16);
  margin-bottom: 18px;
  letter-spacing: -0.04em;
}

.slide-section-rule {
  display: none;
}

.slide-section-title {
  margin: 0 0 16px;
  font-size: 46px;
  font-weight: 700;
  line-height: 1.24;
  color: var(--au-accent);
}

.slide-section-subtitle {
  margin: 0;
  font-size: 20px;
  color: var(--au-muted);
}

/* Table of Contents Slide */
.slide-toc-grid {
  flex: 1;
  display: grid;
  grid-template-columns: 0.34fr 0.66fr;
  gap: 52px;
  align-items: center;
}

.slide-toc-title {
  margin: 0;
  font-size: 52px;
  font-weight: 700;
  color: var(--au-accent);
  line-height: 1.2;
}

.slide-toc-aside .slide-title-underline {
  display: none;
}

.slide-toc-list {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--au-border);
}

.slide-toc-item {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 18px 4px;
  border-bottom: 1px solid var(--au-border);
  font-size: 21px;
  color: var(--au-ink);
}

.slide-toc-num {
  font-family: var(--au-font-mono);
  font-size: 17px;
  font-weight: 600;
  color: var(--au-accent);
  flex-shrink: 0;
}

.slide-toc-text {
  flex: 1;
}

.slide-toc-tag {
  font-family: var(--au-font-mono);
  font-size: 13px;
  padding: 3px 12px;
  border: 1px solid var(--au-border-accent);
  border-radius: 999px;
  color: var(--au-accent);
  background: var(--au-accent-soft);
}

/* Standard Slide Header — Bold Left-Aligned Aurora Title */
.slide-header {
  margin-bottom: 26px;
  flex-shrink: 0;
}

.slide-title {
  margin: 0;
  font-size: 38px;
  font-weight: 700;
  line-height: 1.24;
  letter-spacing: -0.01em;
  color: var(--au-accent);
}

.slide-title-underline {
  display: none;
}

.slide-subtitle {
  margin: 10px 0 0;
  font-size: 17px;
  color: var(--au-muted);
}

/* Body Region */
.slide-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 100%;
}

.slide-body p {
  margin: 0 0 16px;
}

.slide-body p:last-child {
  margin-bottom: 0;
}

.slide-body h3 {
  margin: 0 0 14px;
  font-size: 22px;
  font-weight: 600;
  color: var(--au-ink);
}

.slide-body strong {
  font-weight: 600;
  color: var(--au-accent);
}

.slide-body a {
  color: var(--au-accent);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.slide-body ul,
.slide-body ol {
  margin: 0 0 16px;
  padding-left: 0;
  list-style: none;
}

.slide-body li {
  position: relative;
  padding-left: 26px;
  margin-bottom: 13px;
}

.slide-body li:last-child {
  margin-bottom: 0;
}

.slide-body ul > li::before {
  content: '·';
  position: absolute;
  left: 6px;
  top: -1px;
  font-size: 24px;
  line-height: 1.3;
  color: var(--au-accent);
  font-weight: 700;
}

.slide-body ol {
  counter-reset: au-ol;
}

.slide-body ol > li {
  counter-increment: au-ol;
  padding-left: 38px;
}

.slide-body ol > li::before {
  content: '0' counter(au-ol);
  position: absolute;
  left: 0;
  top: 2px;
  font-family: var(--au-font-mono);
  font-size: 15px;
  font-weight: 600;
  color: var(--au-accent);
}

/* Inline Code */
.slide-body code:not(pre code) {
  font-family: var(--au-font-mono);
  font-size: 0.85em;
  padding: 2px 8px;
  border-radius: 5px;
  border: 1px solid var(--au-border);
  background: rgba(15, 23, 42, 0.85);
  color: var(--au-accent);
}

/* Blockquote & Quote Layout */
.slide-body blockquote {
  margin: 12px 0;
  padding: 12px 22px;
  border-left: 3px solid var(--au-accent);
  background: var(--au-surface);
  border-radius: 0 8px 8px 0;
  color: var(--au-ink);
  font-size: 21px;
}

.layout-quote .slide-body {
  align-items: center;
  max-width: 860px;
  margin: 0 auto;
}

.layout-quote .slide-body blockquote {
  padding: 24px 32px;
  border: 1px solid var(--au-border-accent);
  border-left: 4px solid var(--au-accent);
  border-radius: 12px;
  background: var(--au-surface-strong);
  font-size: 28px;
  line-height: 1.56;
}

/* Two Columns — Dark Glass Contrast Cards */
.slide-two-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 28px;
  align-items: stretch;
  font-size: 18.5px;
  line-height: 1.6;
}

.slide-col-divider {
  display: none;
}

.slide-col {
  padding: 22px 26px;
  border: 1px solid var(--au-border);
  border-radius: 12px;
  background: var(--au-surface);
}

.slide-col.is-negative {
  border-color: var(--au-border-danger);
  background: var(--au-surface-danger);
}

.slide-col.is-positive {
  border-color: var(--au-border-accent);
  background: var(--au-surface-strong);
  box-shadow: 0 0 28px rgba(56, 249, 215, 0.06);
}

.slide-col h3 {
  font-size: 21px;
  margin-bottom: 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--au-border);
}

.slide-col.is-negative h3 {
  color: var(--au-danger);
  border-bottom-color: rgba(242, 116, 116, 0.22);
}

.slide-col.is-positive h3 {
  color: var(--au-accent);
  border-bottom-color: rgba(56, 249, 215, 0.25);
}

.slide-col.is-negative ul > li::before {
  content: '×';
  font-size: 16px;
  top: 2px;
  color: var(--au-danger);
}

.slide-col.is-positive ul > li::before {
  content: '✓';
  font-size: 15px;
  top: 2px;
  color: var(--au-accent);
}

.slide-col li {
  margin-bottom: 10px;
}

/* Cards & Steps Grid */
.slide-deck-cards {
  gap: 16px;
}

.slide-cards-intro {
  font-size: 18px;
  color: var(--au-muted);
}

.slide-cards-grid {
  display: grid;
  gap: 22px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
}

.slide-cards-grid.cols-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.slide-steps-grid {
  display: flex;
  align-items: stretch;
  gap: 12px;
}

.slide-steps-grid .slide-card {
  flex: 1;
  min-width: 0;
}

.slide-step-arrow {
  display: flex;
  align-items: center;
  font-family: var(--au-font-mono);
  font-size: 22px;
  color: var(--au-accent);
  flex-shrink: 0;
}

.slide-card {
  padding: 20px 22px;
  border: 1px solid var(--au-border);
  border-radius: 12px;
  background: var(--au-surface);
  display: flex;
  flex-direction: column;
  font-size: 18px;
  line-height: 1.58;
}

.slide-card.is-negative {
  border-color: var(--au-border-danger);
  background: var(--au-surface-danger);
}

.slide-card.is-featured,
.slide-card.is-positive {
  border-color: var(--au-border-accent);
  background: var(--au-surface-strong);
  box-shadow: 0 0 26px rgba(56, 249, 215, 0.08);
}

.slide-card-head {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--au-border);
}

.slide-card-num,
.slide-card-step,
.slide-card-badge {
  align-self: flex-start;
  font-family: var(--au-font-mono);
  font-size: 12.5px;
  letter-spacing: 0.06em;
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--au-border);
  color: var(--au-muted);
}

.slide-card.is-featured .slide-card-badge,
.slide-card.is-featured .slide-card-num,
.slide-card.is-positive .slide-card-badge,
.slide-card.is-positive .slide-card-num,
.slide-card-step {
  border-color: var(--au-border-accent);
  background: var(--au-accent-soft);
  color: var(--au-accent);
}

.slide-card.is-negative .slide-card-badge,
.slide-card.is-negative .slide-card-num {
  border-color: var(--au-border-danger);
  background: var(--au-danger-soft);
  color: var(--au-danger);
}

.slide-card-title {
  margin: 0 !important;
  font-size: 21px;
  font-weight: 600;
  color: var(--au-ink);
}

.slide-card.is-featured .slide-card-title,
.slide-card.is-positive .slide-card-title {
  color: var(--au-accent);
}

.slide-card-content p {
  margin: 0 0 10px;
  color: var(--au-ink);
}

.slide-card-content li {
  margin-bottom: 8px;
  font-size: 18px;
}

/* Media Split */
.slide-media-split {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 44px;
  align-items: center;
}

.slide-media-pane {
  display: flex;
  justify-content: center;
  align-items: center;
}

.slide-media-pane img,
.slide-body img {
  max-width: 100%;
  max-height: 430px;
  object-fit: contain;
  border-radius: 10px;
  border: 1px solid var(--au-border);
  background: rgba(255, 255, 255, 0.94);
  padding: 8px;
  display: block;
}

/* Tables */
.slide-body table {
  width: 100%;
  margin-bottom: 16px;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 18px;
  line-height: 1.52;
  border: 1px solid var(--au-border);
  border-radius: 10px;
  overflow: hidden;
  background: var(--au-surface);
}

.slide-body th {
  text-align: left;
  padding: 12px 16px;
  font-family: var(--au-font-mono);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--au-accent);
  background: rgba(56, 249, 215, 0.08);
  border-bottom: 1px solid var(--au-border-accent);
}

.slide-body td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--au-border);
  color: var(--au-ink);
  vertical-align: top;
}

.slide-body tr:last-child td {
  border-bottom: none;
}

/* Code Blocks — Minimal Terminal Window Dots */
.slide-code-block {
  position: relative;
  border: 1px solid var(--au-border);
  border-radius: 12px;
  background: rgba(9, 13, 26, 0.92);
  overflow: hidden;
  margin: 10px 0;
  padding-top: 30px;
}

.slide-code-block::before {
  content: '•  •  •';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 30px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  font-size: 16px;
  letter-spacing: 2px;
  color: rgba(148, 163, 184, 0.5);
  border-bottom: 1px solid var(--au-border);
  background: rgba(18, 25, 45, 0.72);
}

.slide-code-lang {
  position: absolute;
  top: 7px;
  right: 14px;
  font-family: var(--au-font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--au-accent);
  z-index: 2;
}

.slide-code-block pre.shiki {
  margin: 0;
  padding: 20px 24px;
  background: transparent !important;
  font-family: var(--au-font-mono);
  font-size: 15.5px;
  line-height: 1.65;
  overflow: auto;
  max-height: 410px;
}

/* Mermaid Diagrams */
.slide-mermaid-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background: var(--au-surface);
  border: 1px solid var(--au-border);
  border-radius: 12px;
  margin: 8px 0;
}

.slide-mermaid-wrap pre.mermaid {
  margin: 0;
  display: flex;
  justify-content: center;
  width: 100%;
  background: transparent;
}

.slide-mermaid-wrap svg {
  max-width: 100%;
  max-height: 410px;
  height: auto;
}

/* Math */
.slide-math-block {
  margin: 14px 0;
  padding: 16px 24px;
  border: 1px solid var(--au-border);
  border-radius: 10px;
  background: var(--au-surface);
  text-align: center;
  overflow-x: auto;
  overflow-y: hidden;
  color: var(--au-ink);
}

.slide-math-block .katex-display {
  margin: 0.2em 0;
}

/* Takeaway Layout */
.layout-takeaway .slide-body {
  max-width: 960px;
}

.layout-takeaway .slide-body li {
  font-size: 22px;
  margin-bottom: 18px;
}

/* Bottom Anchor Takeaway Strip (Signature Aurora Vertical Accent Bar) */
.slide-takeaway-bar {
  margin-top: 18px;
  padding: 4px 0 4px 18px;
  border-left: 3px solid var(--au-accent);
  font-size: 18.5px;
  line-height: 1.5;
  color: var(--au-ink);
  flex-shrink: 0;
}

.slide-takeaway-bar p {
  margin: 0;
}

/* 3:4 Portrait Adaptation */
.ratio-3-4 .slide-canvas-content {
  padding: 72px 54px 64px;
}

.ratio-3-4 .slide-toc-grid,
.ratio-3-4 .slide-two-cols,
.ratio-3-4 .slide-media-split,
.ratio-3-4 .slide-cards-grid,
.ratio-3-4 .slide-cards-grid.cols-4 {
  grid-template-columns: 1fr;
  gap: 20px;
}

.ratio-3-4 .slide-steps-grid {
  flex-direction: column;
}

.ratio-3-4 .slide-step-arrow {
  justify-content: center;
  transform: rotate(90deg);
}
`;
