export const layoutsCss = /* css */ `
/* Editorial Light — Chrome & Running Header/Footer */
.ed-chrome-header {
  position: absolute;
  top: 28px;
  left: var(--ed-pad-x);
  right: var(--ed-pad-x);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--ed-rule);
  font-family: var(--ed-font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ed-subtle);
  pointer-events: none;
  z-index: 2;
}

.ed-chrome-footer {
  position: absolute;
  bottom: 26px;
  left: var(--ed-pad-x);
  right: var(--ed-pad-x);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: var(--ed-font-mono);
  font-size: 12px;
  letter-spacing: 0.1em;
  color: var(--ed-subtle);
  pointer-events: none;
  z-index: 2;
}

.ed-chrome-mark {
  display: inline-block;
  width: 24px;
  height: 1px;
  background: var(--ed-accent);
  opacity: 0.65;
}

/* Main Content Frame */
.slide-canvas-content {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  padding: var(--ed-pad-top) var(--ed-pad-x) var(--ed-pad-bottom);
  display: flex;
  flex-direction: column;
}

/* Cover Slide */
.layout-cover .slide-canvas-content {
  justify-content: flex-end;
  padding-top: 96px;
  padding-bottom: 92px;
}

.slide-cover-inner {
  max-width: 92%;
}

.slide-cover-rule {
  width: 48px;
  height: 2px;
  background: var(--ed-accent);
  margin-bottom: 32px;
}

.slide-cover-title {
  margin: 0 0 22px;
  font-family: var(--ed-font-serif);
  font-size: 52px;
  font-weight: 600;
  line-height: 1.24;
  letter-spacing: -0.02em;
  color: var(--ed-ink);
}

.slide-cover-subtitle {
  margin: 0 0 40px;
  font-size: 22px;
  line-height: 1.6;
  color: var(--ed-muted);
  max-width: 720px;
}

.slide-cover-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: var(--ed-font-mono);
  font-size: 13px;
  letter-spacing: 0.08em;
  color: var(--ed-subtle);
  padding-top: 22px;
  border-top: 1px solid var(--ed-rule);
}

/* Section Divider Slide */
.layout-section .slide-canvas-content {
  justify-content: center;
}

.slide-section-inner {
  max-width: 760px;
}

.slide-section-num {
  font-family: var(--ed-font-mono);
  font-size: 96px;
  font-weight: 700;
  line-height: 1;
  color: rgba(24, 24, 22, 0.1);
  margin-bottom: 14px;
  letter-spacing: -0.04em;
}

.slide-section-rule {
  width: 36px;
  height: 2px;
  background: var(--ed-accent);
  margin-bottom: 24px;
}

.slide-section-title {
  margin: 0 0 18px;
  font-family: var(--ed-font-serif);
  font-size: 46px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.015em;
  color: var(--ed-ink);
}

.slide-section-subtitle {
  margin: 0;
  font-size: 20px;
  line-height: 1.65;
  color: var(--ed-muted);
}

/* Standard Slide Header */
.slide-header {
  margin-bottom: 30px;
  flex-shrink: 0;
}

.slide-title {
  margin: 0;
  font-family: var(--ed-font-serif);
  font-size: 34px;
  font-weight: 600;
  line-height: 1.28;
  letter-spacing: -0.015em;
  color: var(--ed-ink);
}

.slide-title-underline {
  width: 32px;
  height: 2px;
  background: var(--ed-accent);
  margin-top: 14px;
}

.slide-subtitle {
  margin: 12px 0 0;
  font-size: 16px;
  color: var(--ed-muted);
}

/* Body Typography */
.slide-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  max-width: 920px;
}

.layout-two-cols .slide-body,
.layout-cards .slide-body,
.layout-steps .slide-body,
.layout-media-split .slide-body,
.layout-table .slide-body,
.layout-diagram .slide-body,
.layout-code-focus .slide-body {
  max-width: 100%;
}

.slide-body p {
  margin: 0 0 18px;
}

.slide-body p:last-child {
  margin-bottom: 0;
}

.slide-body h3 {
  margin: 0 0 14px;
  font-family: var(--ed-font-serif);
  font-size: 22px;
  font-weight: 600;
  color: var(--ed-ink);
}

.slide-body strong {
  font-weight: 600;
  color: var(--ed-ink);
}

.slide-body a {
  color: var(--ed-accent);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.slide-body ul,
.slide-body ol {
  margin: 0 0 18px;
  padding-left: 0;
  list-style: none;
}

.slide-body li {
  position: relative;
  padding-left: 26px;
  margin-bottom: 14px;
}

.slide-body li:last-child {
  margin-bottom: 0;
}

.slide-body ul > li::before {
  content: '—';
  position: absolute;
  left: 0;
  color: var(--ed-accent);
  font-weight: 500;
}

.slide-body ol {
  counter-reset: ed-ol;
}

.slide-body ol > li {
  counter-increment: ed-ol;
  padding-left: 34px;
}

.slide-body ol > li::before {
  content: '0' counter(ed-ol);
  position: absolute;
  left: 0;
  top: 3px;
  font-family: var(--ed-font-mono);
  font-size: 13px;
  color: var(--ed-accent);
  letter-spacing: 0.04em;
}

/* Inline Code */
.slide-body code:not(pre code) {
  font-family: var(--ed-font-mono);
  font-size: 0.84em;
  padding: 2px 7px;
  border-radius: 3px;
  background: var(--ed-surface);
  color: var(--ed-ink);
  border: 1px solid var(--ed-rule);
}

/* Blockquote & Quote Layout */
.slide-body blockquote {
  margin: 12px 0;
  padding: 6px 0 6px 26px;
  border-left: 2px solid var(--ed-accent);
  color: var(--ed-muted);
  font-family: var(--ed-font-serif);
  font-size: 23px;
  line-height: 1.68;
}

.layout-quote .slide-body {
  align-items: center;
  text-align: left;
  max-width: 820px;
  margin: 0 auto;
}

.layout-quote .slide-body blockquote {
  border-left-width: 3px;
  padding-left: 34px;
  font-size: 31px;
  line-height: 1.58;
  color: var(--ed-ink);
}

/* Two Columns */
.slide-two-cols {
  display: grid;
  grid-template-columns: 1fr 1px 1fr;
  gap: 44px;
  align-items: start;
  padding-top: 8px;
}

.slide-col-divider {
  width: 1px;
  align-self: stretch;
  background: var(--ed-rule);
}

/* Media Split */
.slide-media-split {
  display: grid;
  grid-template-columns: 1.15fr 0.95fr;
  gap: 52px;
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
  max-height: 440px;
  object-fit: contain;
  border-radius: 4px;
  border: 1px solid var(--ed-rule);
  display: block;
}

/* Tables */
.slide-body table {
  width: 100%;
  border-collapse: collapse;
  font-size: 18px;
  line-height: 1.55;
}

.slide-body th {
  text-align: left;
  padding: 12px 16px;
  font-family: var(--ed-font-mono);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--ed-muted);
  border-top: 2px solid var(--ed-ink);
  border-bottom: 1px solid var(--ed-ink);
  background: transparent;
}

.slide-body td {
  padding: 14px 16px;
  border-bottom: 1px solid var(--ed-rule);
  color: var(--ed-ink);
  vertical-align: top;
}

.slide-body tr:last-child td {
  border-bottom: 1px solid var(--ed-ink);
}

/* Code Blocks */
.slide-code-block {
  position: relative;
  border: 1px solid var(--ed-rule);
  border-radius: 4px;
  background: #fbfaf7;
  overflow: hidden;
  margin: 12px 0;
}

.slide-code-lang {
  position: absolute;
  top: 10px;
  right: 14px;
  font-family: var(--ed-font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ed-subtle);
  z-index: 2;
}

.slide-code-block pre.shiki {
  margin: 0;
  padding: 24px 28px;
  background: transparent !important;
  font-family: var(--ed-font-mono);
  font-size: 15.5px;
  line-height: 1.62;
  overflow: auto;
  max-height: 440px;
}

/* Mermaid Diagrams */
.slide-mermaid-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 18px 20px;
  background: #fbfaf7;
  border: 1px solid var(--ed-rule);
  border-radius: 4px;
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
  margin: 16px 0;
  padding: 18px 24px;
  background: var(--ed-surface);
  border-radius: 4px;
  text-align: center;
  overflow-x: auto;
  overflow-y: hidden;
}

.slide-math-block .katex-display {
  margin: 0.2em 0;
}

/* Takeaway Layout */
.layout-takeaway .slide-body {
  justify-content: center;
}

.layout-takeaway .slide-body li {
  font-family: var(--ed-font-serif);
  font-size: 24px;
  margin-bottom: 20px;
}

/* Alignment Override */
.align-center .slide-header,
.align-center .slide-body {
  text-align: center;
  align-items: center;
}

.align-center .slide-title-underline {
  margin-left: auto;
  margin-right: auto;
}

/* TOC, Cards, Steps & Takeaway Bar */
.slide-toc-grid {
  flex: 1;
  display: grid;
  grid-template-columns: 0.34fr 0.66fr;
  gap: 56px;
  align-items: center;
}

.slide-toc-title {
  margin: 0;
  font-family: var(--ed-font-serif);
  font-size: 42px;
  font-weight: 600;
  color: var(--ed-ink);
}

.slide-toc-list {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--ed-rule);
}

.slide-toc-item {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 18px 0;
  border-bottom: 1px solid var(--ed-rule);
  font-size: 20px;
}

.slide-toc-num {
  font-family: var(--ed-font-mono);
  font-size: 14px;
  color: var(--ed-accent);
  flex-shrink: 0;
}

.slide-toc-text {
  flex: 1;
}

.slide-toc-tag {
  font-family: var(--ed-font-mono);
  font-size: 12px;
  padding: 2px 10px;
  border: 1px solid var(--ed-rule);
  border-radius: 999px;
  color: var(--ed-muted);
}

.slide-deck-cards {
  gap: 16px;
}

.slide-cards-intro {
  font-size: 18px;
  color: var(--ed-muted);
}

.slide-cards-grid {
  display: grid;
  gap: 24px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
}

.slide-cards-grid.cols-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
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
  font-family: var(--ed-font-mono);
  font-size: 20px;
  color: var(--ed-accent);
  flex-shrink: 0;
}

.slide-card {
  padding: 20px 22px;
  border: 1px solid var(--ed-rule);
  border-radius: 4px;
  background: #fbfaf7;
  display: flex;
  flex-direction: column;
  font-size: 18px;
  line-height: 1.6;
}

.slide-card.is-featured,
.slide-card.is-positive {
  border-color: var(--ed-accent);
  background: var(--ed-bg);
}

.slide-card.is-negative {
  border-style: dashed;
}

.slide-card-head {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--ed-rule);
}

.slide-card-num,
.slide-card-step,
.slide-card-badge {
  align-self: flex-start;
  font-family: var(--ed-font-mono);
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--ed-accent);
}

.slide-card-title {
  margin: 0;
  font-family: var(--ed-font-serif);
  font-size: 21px;
  font-weight: 600;
  color: var(--ed-ink);
}

.slide-card-content p {
  margin: 0 0 10px;
}

.slide-card-content li {
  margin-bottom: 8px;
  font-size: 18px;
}

.slide-takeaway-bar {
  margin-top: 18px;
  padding: 10px 18px;
  border-left: 3px solid var(--ed-accent);
  background: var(--ed-surface);
  font-size: 17.5px;
  line-height: 1.5;
  color: var(--ed-ink);
  flex-shrink: 0;
}

.slide-takeaway-bar p {
  margin: 0;
}

/* 3:4 Portrait Aspect Ratio Adaptation */
.ratio-3-4 .slide-canvas-content {
  padding: 88px 64px 76px;
}

.ratio-3-4 .ed-chrome-header,
.ratio-3-4 .ed-chrome-footer {
  left: 64px;
  right: 64px;
}

.ratio-3-4 .slide-cover-title {
  font-size: 50px;
}

.ratio-3-4 .slide-two-cols,
.ratio-3-4 .slide-media-split {
  grid-template-columns: 1fr;
  gap: 28px;
}

.ratio-3-4 .slide-col-divider {
  width: 100%;
  height: 1px;
}
`;
