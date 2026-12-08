export const layoutsCss = /* css */ `
/* Handdrawn Paper — Fixed Master Shell (No full-page border, faint corner marks only) */
.hd-chrome-page {
  position: absolute;
  top: 28px;
  left: 36px;
  font-family: var(--hd-font-mono);
  font-size: 13px;
  letter-spacing: 0.08em;
  color: var(--hd-muted);
  pointer-events: none;
  z-index: 2;
}

.hd-corner-tr {
  position: absolute;
  top: 22px;
  right: 26px;
  pointer-events: none;
  opacity: 0.42;
  z-index: 1;
}

.hd-corner-bl {
  position: absolute;
  bottom: 20px;
  left: 28px;
  pointer-events: none;
  opacity: 0.36;
  z-index: 1;
}

.hd-corner-br {
  position: absolute;
  bottom: 22px;
  right: 28px;
  pointer-events: none;
  opacity: 0.36;
  z-index: 1;
}

/* Main Content Frame with generous calm negative space */
.slide-canvas-content {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  padding: var(--hd-pad-top) var(--hd-pad-x) var(--hd-pad-bottom);
  display: flex;
  flex-direction: column;
}

/* Cover Slide — only cover pages use slightly larger headline */
.layout-cover .slide-canvas-content {
  justify-content: center;
  align-items: center;
  text-align: center;
}

.slide-cover-inner {
  max-width: 780px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.slide-cover-rule {
  width: 96px;
  height: 8px;
  margin-bottom: 24px;
  background: var(--hd-blue);
  border-radius: 99px;
}

.slide-cover-title {
  margin: 0 0 18px;
  font-family: var(--hd-font-hand);
  font-size: 46px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--hd-ink);
}

.slide-cover-subtitle {
  margin: 0 0 32px;
  font-size: 20px;
  line-height: 1.65;
  color: var(--hd-muted);
}

.slide-cover-meta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 5px 16px;
  border: 1.25px dashed var(--hd-faint);
  border-radius: 999px;
  font-family: var(--hd-font-mono);
  font-size: 13px;
  color: var(--hd-muted);
}

/* Section Divider Slide */
.layout-section .slide-canvas-content {
  justify-content: center;
  align-items: center;
  text-align: center;
}

.slide-section-inner {
  max-width: 700px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.slide-section-num {
  font-family: var(--hd-font-mono);
  font-size: 104px;
  font-weight: 700;
  line-height: 1;
  color: rgba(17, 17, 17, 0.11);
  margin-bottom: 12px;
  letter-spacing: -0.04em;
}

.slide-section-rule {
  width: 72px;
  height: 7px;
  background: var(--hd-green);
  border-radius: 99px;
  margin-bottom: 20px;
}

.slide-section-title {
  margin: 0 0 14px;
  font-family: var(--hd-font-hand);
  font-size: 38px;
  font-weight: 600;
  line-height: 1.32;
  color: var(--hd-ink);
}

.slide-section-subtitle {
  margin: 0;
  font-size: 18px;
  color: var(--hd-muted);
}

/* Standard Body Header — Locked Optical Title Size + Pale Blue Handdrawn Underline */
.slide-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 28px;
  flex-shrink: 0;
}

.slide-title {
  margin: 0;
  font-family: var(--hd-font-hand);
  font-size: 30px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--hd-ink);
}

.slide-title-underline {
  width: 112px;
  height: 7px;
  margin-top: 8px;
  background: var(--hd-blue);
  border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
}

.slide-subtitle {
  margin: 10px 0 0;
  font-size: 15.5px;
  color: var(--hd-muted);
}

/* Body Region — Generous Margins, Paper-Filled Light Containers */
.slide-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  max-width: 860px;
  width: 100%;
  margin: 0 auto;
}

.layout-two-cols .slide-body,
.layout-cards .slide-body,
.layout-steps .slide-body,
.layout-media-split .slide-body,
.layout-table .slide-body,
.layout-diagram .slide-body,
.layout-code-focus .slide-body {
  max-width: 1020px;
}

.slide-body p {
  margin: 0 0 16px;
}

.slide-body p:last-child {
  margin-bottom: 0;
}

.slide-body h3 {
  display: inline-block;
  margin: 0 0 14px;
  padding: 2px 12px;
  font-family: var(--hd-font-hand);
  font-size: 20px;
  font-weight: 600;
  background: var(--hd-blue);
  border-radius: 6px 10px 6px 8px;
  color: var(--hd-ink);
}

/* Pastel marker highlight for strong text — zero heavy shadows */
.slide-body strong {
  font-weight: 600;
  background: linear-gradient(transparent 58%, var(--hd-peach) 58%, var(--hd-peach) 92%, transparent 92%);
  padding: 0 3px;
}

.slide-body a {
  color: var(--hd-ink);
  text-decoration: underline;
  text-decoration-color: var(--hd-accent);
  text-decoration-thickness: 1.5px;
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
  content: '';
  position: absolute;
  left: 4px;
  top: 12px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  border: 1.5px solid var(--hd-ink);
  background: var(--hd-peach);
}

.slide-body ol {
  counter-reset: hd-ol;
}

.slide-body ol > li {
  counter-increment: hd-ol;
  padding-left: 34px;
}

.slide-body ol > li::before {
  content: counter(hd-ol);
  position: absolute;
  left: 0;
  top: 4px;
  width: 22px;
  height: 22px;
  line-height: 20px;
  text-align: center;
  font-family: var(--hd-font-mono);
  font-size: 12px;
  border: 1.25px solid var(--hd-ink);
  border-radius: 50%;
  background: var(--hd-green);
}

/* Inline Code */
.slide-body code:not(pre code) {
  font-family: var(--hd-font-mono);
  font-size: 0.84em;
  padding: 1px 7px;
  border: 1.2px solid var(--hd-ink);
  border-radius: 5px 7px 6px 5px;
  background: var(--hd-paper);
}

/* Blockquote & Quote Layout */
.slide-body blockquote {
  margin: 12px 0;
  padding: 10px 20px;
  border-left: 2px dashed var(--hd-ink);
  background: rgba(220, 234, 214, 0.36);
  border-radius: 0 8px 8px 0;
  color: var(--hd-ink);
  font-family: var(--hd-font-hand);
  font-size: 21px;
}

.layout-quote .slide-body {
  align-items: center;
  max-width: 760px;
}

.layout-quote .slide-body blockquote {
  padding: 18px 28px;
  border: 1.35px solid var(--hd-ink);
  border-radius: 14px 10px 16px 12px;
  background: var(--hd-paper);
  font-size: 27px;
  line-height: 1.62;
}

/* Two Columns — Contrast Archetype with Polarity Cues */
.slide-two-cols {
  display: grid;
  grid-template-columns: 1fr 1px 1fr;
  gap: 34px;
  align-items: stretch;
  font-size: 18.5px;
  line-height: 1.62;
}

.slide-col {
  padding: 18px 22px;
  border: 1.25px solid var(--hd-ink);
  border-radius: 12px 9px 14px 10px;
  background: var(--hd-paper);
}

.slide-col.is-negative {
  border-style: dashed;
  border-color: var(--hd-muted);
}

.slide-col.is-positive {
  border-width: 1.7px;
}

.slide-col-left h3,
.slide-col.is-negative h3 {
  background: var(--hd-peach);
}

.slide-col-right h3,
.slide-col.is-positive h3 {
  background: var(--hd-green);
}

.slide-col-divider {
  width: 1px;
  align-self: stretch;
  border-left: 1.25px dashed var(--hd-faint);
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
  max-height: 410px;
  object-fit: contain;
  display: block;
  border: 1.25px solid var(--hd-ink);
  border-radius: 8px 11px 9px 10px;
  background: var(--hd-paper);
  padding: 6px;
}

/* Handdrawn Matrix Table */
.slide-body table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 18px;
  border: 1.35px solid var(--hd-ink);
  border-radius: 10px;
  overflow: hidden;
  background: var(--hd-paper);
}

.slide-body th {
  text-align: left;
  padding: 11px 16px;
  font-family: var(--hd-font-hand);
  font-weight: 600;
  background: var(--hd-blue);
  border-bottom: 1.35px solid var(--hd-ink);
  border-right: 1px solid rgba(17, 17, 17, 0.25);
}

.slide-body th:last-child,
.slide-body td:last-child {
  border-right: none;
}

.slide-body td {
  padding: 12px 16px;
  border-bottom: 1px dashed rgba(17, 17, 17, 0.28);
  border-right: 1px dashed rgba(17, 17, 17, 0.22);
  vertical-align: top;
}

.slide-body tr:last-child td {
  border-bottom: none;
}

/* Code Blocks — Fine ink outline on paper */
.slide-code-block {
  position: relative;
  border: 1.3px solid var(--hd-ink);
  border-radius: 10px 8px 12px 9px;
  background: var(--hd-paper);
  overflow: hidden;
  margin: 10px 0;
}

.slide-code-lang {
  position: absolute;
  top: 8px;
  right: 12px;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--hd-purple);
  font-family: var(--hd-font-mono);
  font-size: 11px;
  color: var(--hd-ink);
  z-index: 2;
}

.slide-code-block pre.shiki {
  margin: 0;
  padding: 22px 26px;
  background: transparent !important;
  font-family: var(--hd-font-mono);
  font-size: 15px;
  line-height: 1.62;
  overflow: auto;
  max-height: 430px;
}

/* Mermaid Diagrams — Open paper space (no heavy box, matches Visual DNA V6) */
.slide-mermaid-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 14px 16px;
  margin: 6px 0;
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
  max-height: 420px;
  height: auto;
}

/* Math */
.slide-math-block {
  margin: 14px 0;
  padding: 16px 22px;
  border: 1.25px dashed var(--hd-ink);
  border-radius: 10px;
  background: rgba(217, 232, 246, 0.28);
  text-align: center;
  overflow-x: auto;
  overflow-y: hidden;
}

.slide-math-block .katex-display {
  margin: 0.2em 0;
}

/* Takeaway Layout */
.layout-takeaway .slide-body {
  max-width: 780px;
}

.layout-takeaway .slide-body li {
  font-family: var(--hd-font-hand);
  font-size: 22px;
  margin-bottom: 18px;
}

.layout-takeaway .slide-body ul > li::before {
  background: var(--hd-accent);
  border-color: var(--hd-accent);
}

/* TOC, Cards, Steps & Takeaway Bar (Handdrawn Paper) */
.slide-toc-grid {
  flex: 1;
  display: grid;
  grid-template-columns: 0.34fr 0.66fr;
  gap: 48px;
  align-items: center;
}

.slide-toc-aside {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.slide-toc-title {
  margin: 0;
  font-family: var(--hd-font-hand);
  font-size: 38px;
  font-weight: 600;
  color: var(--hd-ink);
}

.slide-toc-list {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1.25px dashed var(--hd-faint);
}

.slide-toc-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 15px 6px;
  border-bottom: 1.25px dashed var(--hd-faint);
  font-size: 20px;
}

.slide-toc-num {
  font-family: var(--hd-font-mono);
  font-size: 13px;
  padding: 2px 8px;
  background: var(--hd-blue);
  border-radius: 6px;
  color: var(--hd-ink);
  flex-shrink: 0;
}

.slide-toc-text {
  flex: 1;
}

.slide-toc-tag {
  font-family: var(--hd-font-mono);
  font-size: 12px;
  padding: 2px 10px;
  border: 1.2px solid var(--hd-ink);
  border-radius: 999px;
  background: var(--hd-green);
  color: var(--hd-ink);
}

.slide-deck-cards {
  gap: 14px;
}

.slide-cards-intro {
  font-size: 18px;
  color: var(--hd-muted);
  text-align: center;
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
  gap: 10px;
}

.slide-steps-grid .slide-card {
  flex: 1;
  min-width: 0;
}

.slide-step-arrow {
  display: flex;
  align-items: center;
  font-family: var(--hd-font-mono);
  font-size: 20px;
  color: var(--hd-muted);
  flex-shrink: 0;
}

.slide-card {
  padding: 18px 20px;
  border: 1.25px solid var(--hd-ink);
  border-radius: 12px 9px 14px 10px;
  background: var(--hd-paper);
  display: flex;
  flex-direction: column;
  font-size: 18px;
  line-height: 1.58;
}

.slide-card.is-negative {
  border-style: dashed;
  border-color: var(--hd-muted);
}

.slide-card.is-featured,
.slide-card.is-positive {
  border-width: 1.7px;
}

.slide-card-head {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px dashed rgba(17, 17, 17, 0.22);
}

.slide-card-num,
.slide-card-step,
.slide-card-badge {
  align-self: flex-start;
  font-family: var(--hd-font-mono);
  font-size: 12px;
  padding: 2px 9px;
  border-radius: 6px;
  background: var(--hd-blue);
  color: var(--hd-ink);
}

.slide-card.is-negative .slide-card-badge,
.slide-card.is-negative .slide-card-num {
  background: var(--hd-peach);
}

.slide-card.is-positive .slide-card-badge,
.slide-card.is-featured .slide-card-badge,
.slide-card.is-featured .slide-card-num {
  background: var(--hd-green);
}

.slide-card-title {
  margin: 0 !important;
  padding: 0 !important;
  background: transparent !important;
  font-family: var(--hd-font-hand);
  font-size: 20px;
  font-weight: 600;
  color: var(--hd-ink);
}

.slide-card-content p {
  margin: 0 0 10px;
}

.slide-card-content li {
  margin-bottom: 8px;
  font-size: 18px;
}

.slide-takeaway-bar {
  margin-top: 16px;
  padding: 10px 18px;
  border-left: 3px solid var(--hd-ink);
  background: rgba(217, 232, 246, 0.42);
  border-radius: 0 8px 8px 0;
  font-family: var(--hd-font-hand);
  font-size: 18px;
  line-height: 1.5;
  color: var(--hd-ink);
  flex-shrink: 0;
}

.slide-takeaway-bar p {
  margin: 0;
}

/* 3:4 Portrait Aspect Ratio Adaptation */
.ratio-3-4 .slide-canvas-content {
  padding: 88px 60px 72px;
}

.ratio-3-4 .slide-two-cols,
.ratio-3-4 .slide-media-split {
  grid-template-columns: 1fr;
  gap: 24px;
}

.ratio-3-4 .slide-col-divider {
  width: 100%;
  height: 1px;
  border-left: none;
  border-top: 1.25px dashed var(--hd-faint);
}
`;
