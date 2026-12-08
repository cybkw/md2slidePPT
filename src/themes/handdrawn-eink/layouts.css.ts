export const layoutsCss = /* css */ `
/* Handdrawn E-Ink — Matte Reader Master Shell */
.eink-chrome-top {
  position: absolute;
  top: 26px;
  left: 36px;
  right: 36px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: var(--eink-font-mono);
  font-size: 12px;
  letter-spacing: 0.1em;
  color: var(--eink-muted);
  pointer-events: none;
  z-index: 2;
}

.eink-chrome-left {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.eink-mode-pill {
  padding: 2px 7px;
  border: 1px solid var(--eink-ink);
  border-radius: 3px;
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--eink-ink);
  background: transparent;
}

.eink-chrome-bottom {
  position: absolute;
  bottom: 22px;
  left: 36px;
  right: 36px;
  padding-top: 8px;
  border-top: 1px dashed var(--eink-rule);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: var(--eink-font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--eink-faint);
  pointer-events: none;
  z-index: 2;
}

.eink-corner-dots {
  opacity: 0.45;
}

/* Main Content Frame */
.slide-canvas-content {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  padding: var(--eink-pad-top) var(--eink-pad-x) var(--eink-pad-bottom);
  display: flex;
  flex-direction: column;
}

/* Cover Slide */
.layout-cover .slide-canvas-content {
  justify-content: center;
  align-items: center;
  text-align: center;
}

.slide-cover-inner {
  max-width: 840px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.slide-cover-rule {
  width: 104px;
  height: 6px;
  margin-bottom: 26px;
  background: repeating-linear-gradient(
    -45deg,
    var(--eink-ink),
    var(--eink-ink) 2px,
    transparent 2px,
    transparent 6px
  );
  border: 1px solid var(--eink-ink);
  border-radius: 99px;
}

.slide-cover-title {
  margin: 0 0 20px;
  font-family: var(--eink-font-hand);
  font-size: 45px;
  font-weight: 600;
  line-height: 1.32;
  color: var(--eink-ink);
}

.slide-cover-subtitle {
  margin: 0 0 34px;
  font-size: 20px;
  line-height: 1.65;
  color: var(--eink-muted);
  max-width: 720px;
}

.slide-cover-meta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 5px 18px;
  border: 1.25px dashed var(--eink-ink);
  border-radius: 999px;
  font-family: var(--eink-font-mono);
  font-size: 13px;
  color: var(--eink-muted);
}

/* Section Divider Slide */
.layout-section .slide-canvas-content {
  justify-content: center;
  align-items: center;
  text-align: center;
}

.slide-section-inner {
  max-width: 740px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.slide-section-num {
  font-family: var(--eink-font-mono);
  font-size: 112px;
  font-weight: 700;
  line-height: 1;
  color: rgba(23, 23, 22, 0.14);
  margin-bottom: 14px;
  letter-spacing: -0.04em;
}

.slide-section-rule {
  width: 76px;
  height: 5px;
  background: var(--eink-mark-strong);
  border: 1px solid var(--eink-ink);
  border-radius: 99px;
  margin-bottom: 22px;
}

.slide-section-title {
  margin: 0 0 14px;
  font-family: var(--eink-font-hand);
  font-size: 38px;
  font-weight: 600;
  line-height: 1.32;
  color: var(--eink-ink);
}

.slide-section-subtitle {
  margin: 0;
  font-size: 18.5px;
  color: var(--eink-muted);
}

/* Standard Body Header — Fixed Optical Scale Across All Body Slides */
.slide-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 24px;
  flex-shrink: 0;
}

.slide-title {
  margin: 0;
  font-family: var(--eink-font-hand);
  font-size: 30px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--eink-ink);
}

.slide-title-underline {
  width: 118px;
  height: 6px;
  margin-top: 8px;
  background: var(--eink-mark-strong);
  border-bottom: 1.35px solid var(--eink-ink);
  border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
}

.slide-subtitle {
  margin: 10px 0 0;
  font-size: 15.5px;
  color: var(--eink-muted);
}

/* Body Region */
.slide-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  max-width: 880px;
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
  max-width: 1060px;
}

.slide-body p {
  margin: 0 0 15px;
}

.slide-body p:last-child {
  margin-bottom: 0;
}

.slide-body h3 {
  display: inline-block;
  margin: 0 0 14px;
  padding: 2px 12px;
  font-family: var(--eink-font-hand);
  font-size: 20px;
  font-weight: 600;
  background: var(--eink-mark);
  border: 1.15px solid var(--eink-ink);
  border-radius: 6px 10px 6px 8px;
  color: var(--eink-ink);
}

/* Pencil-shade highlight for strong text — strictly monochrome */
.slide-body strong {
  font-weight: 600;
  background: linear-gradient(transparent 56%, var(--eink-mark-strong) 56%, var(--eink-mark-strong) 92%, transparent 92%);
  padding: 0 3px;
}

.slide-body a {
  color: var(--eink-ink);
  text-decoration: underline;
  text-decoration-style: dashed;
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
  border: 1.5px solid var(--eink-ink);
  background: var(--eink-mark-strong);
}

.slide-body ol {
  counter-reset: eink-ol;
}

.slide-body ol > li {
  counter-increment: eink-ol;
  padding-left: 34px;
}

.slide-body ol > li::before {
  content: counter(eink-ol);
  position: absolute;
  left: 0;
  top: 4px;
  width: 22px;
  height: 22px;
  line-height: 20px;
  text-align: center;
  font-family: var(--eink-font-mono);
  font-size: 12px;
  border: 1.25px solid var(--eink-ink);
  border-radius: 50%;
  background: var(--eink-mark);
}

/* Inline Code */
.slide-body code:not(pre code) {
  font-family: var(--eink-font-mono);
  font-size: 0.84em;
  padding: 1px 7px;
  border: 1.15px solid var(--eink-ink);
  border-radius: 4px;
  background: var(--eink-surface);
}

/* Blockquote & Quote Layout */
.slide-body blockquote {
  margin: 12px 0;
  padding: 10px 20px;
  border-left: 2.2px solid var(--eink-ink);
  background: var(--eink-surface);
  color: var(--eink-ink);
  font-family: var(--eink-font-hand);
  font-size: 20.5px;
}

.layout-quote .slide-body {
  align-items: center;
  max-width: 780px;
}

.layout-quote .slide-body blockquote {
  padding: 20px 28px;
  border: 1.4px solid var(--eink-ink);
  border-radius: 12px 9px 14px 10px;
  background: var(--eink-paper);
  font-size: 26px;
  line-height: 1.62;
}

/* Two Columns — Strong Monochrome Contrast (Dashed Negative vs Bold/Inverted Positive) */
.slide-two-cols {
  display: grid;
  grid-template-columns: 1fr 1px 1fr;
  gap: 32px;
  align-items: stretch;
  font-size: 18px;
  line-height: 1.58;
}

.slide-col {
  padding: 16px 20px;
  border: 1.35px solid var(--eink-ink);
  border-radius: 10px 8px 12px 9px;
  background: rgba(234, 235, 228, 0.72);
}

.slide-col.is-negative {
  border-style: dashed;
  border-color: var(--eink-faint);
  background: rgba(224, 226, 217, 0.42);
}

.slide-col.is-positive {
  border-width: 2px;
  border-color: var(--eink-ink);
}

.slide-col h3 {
  font-size: 18.5px;
  margin-bottom: 12px;
}

.slide-col.is-negative h3 {
  background: var(--eink-surface);
  border-style: dashed;
  color: var(--eink-muted);
}

.slide-col.is-positive h3 {
  background: var(--eink-ink);
  color: var(--eink-paper);
  border-color: var(--eink-ink);
}

.slide-col li {
  margin-bottom: 9px;
}

.slide-col ul > li::before {
  top: 10px;
}

.slide-col.is-negative ul > li::before {
  background: transparent;
  border-color: var(--eink-faint);
}

.slide-col.is-positive ul > li::before {
  background: var(--eink-ink);
  border-color: var(--eink-ink);
}

.slide-col-divider {
  width: 1px;
  align-self: stretch;
  border-left: 1.25px dashed var(--eink-faint);
}

/* Media Split */
.slide-media-split {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 40px;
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
  display: block;
  margin: 0 auto;
  mix-blend-mode: multiply;
}

/* Dedicated Diagram Slide (for full-width handdrawn illustrations or Mermaid) */
.layout-diagram .slide-body {
  align-items: center;
  text-align: center;
  gap: 12px;
}

.layout-diagram .slide-body > p {
  max-width: 880px;
  margin: 0;
  color: var(--eink-muted);
  font-size: 18px;
}

.layout-diagram .slide-body img {
  max-width: 88%;
  max-height: 415px;
  border: none;
  border-radius: 4px;
  padding: 0;
  mix-blend-mode: multiply;
}

/* Monochrome Handdrawn Matrix Table (enforce >= 18px floor) */
.slide-body table {
  width: 100%;
  margin-bottom: 18px;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 18px;
  line-height: 1.5;
  border: 1.4px solid var(--eink-ink);
  border-radius: 8px;
  overflow: hidden;
  background: var(--eink-paper);
}

.slide-body th {
  text-align: left;
  padding: 10px 14px;
  font-family: var(--eink-font-hand);
  font-weight: 600;
  background: var(--eink-mark);
  border-bottom: 1.4px solid var(--eink-ink);
  border-right: 1px solid rgba(23, 23, 22, 0.25);
}

.slide-body th:last-child,
.slide-body td:last-child {
  border-right: none;
}

.slide-body td {
  padding: 11px 14px;
  border-bottom: 1px dashed rgba(23, 23, 22, 0.28);
  border-right: 1px dashed rgba(23, 23, 22, 0.2);
  vertical-align: top;
}

.slide-body tr:last-child td {
  border-bottom: none;
}

/* Code Blocks — Grayscale E-Ink Ink Frame */
.slide-code-block {
  position: relative;
  border: 1.35px solid var(--eink-ink);
  border-radius: 8px;
  background: var(--eink-surface);
  overflow: hidden;
  margin: 10px 0;
}

.slide-code-lang {
  position: absolute;
  top: 8px;
  right: 12px;
  padding: 2px 8px;
  border: 1px solid var(--eink-ink);
  border-radius: 4px;
  background: var(--eink-paper);
  font-family: var(--eink-font-mono);
  font-size: 11px;
  color: var(--eink-ink);
  z-index: 2;
}

.slide-code-block pre.shiki {
  margin: 0;
  padding: 20px 24px;
  background: transparent !important;
  font-family: var(--eink-font-mono);
  font-size: 15px;
  line-height: 1.68;
  white-space: pre-wrap;
  word-break: break-word;
  overflow: auto;
  max-height: 430px;
  filter: grayscale(100%) contrast(1.1);
}

/* Mermaid Diagrams */
.slide-mermaid-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 12px 16px;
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
  border: 1.25px dashed var(--eink-ink);
  border-radius: 8px;
  background: var(--eink-surface);
  text-align: center;
  overflow-x: auto;
  overflow-y: hidden;
}

.slide-math-block .katex-display {
  margin: 0.2em 0;
}

/* Takeaway Layout */
.layout-takeaway .slide-body {
  max-width: 820px;
}

.layout-takeaway .slide-body li {
  font-family: var(--eink-font-hand);
  font-size: 21px;
  margin-bottom: 16px;
}

.layout-takeaway .slide-body ul > li::before {
  background: var(--eink-ink);
  border-color: var(--eink-ink);
}

/* TOC, Cards, Steps & Takeaway Bar (E-Ink Monochrome) */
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
  font-family: var(--eink-font-hand);
  font-size: 40px;
  font-weight: 600;
  color: var(--eink-ink);
}

.slide-toc-list {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1.25px solid var(--eink-rule);
}

.slide-toc-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 15px 4px;
  border-bottom: 1px dashed var(--eink-rule);
  font-size: 20px;
}

.slide-toc-num {
  font-family: var(--eink-font-mono);
  font-size: 14px;
  font-weight: 600;
  color: var(--eink-ink);
  flex-shrink: 0;
}

.slide-toc-text {
  flex: 1;
}

.slide-toc-tag {
  font-family: var(--eink-font-mono);
  font-size: 12px;
  padding: 2px 10px;
  border: 1.2px solid var(--eink-ink);
  border-radius: 999px;
  background: var(--eink-ink);
  color: var(--eink-paper);
}

.slide-deck-cards {
  gap: 14px;
}

.slide-cards-intro {
  font-size: 18px;
  color: var(--eink-muted);
  text-align: center;
}

.slide-cards-grid {
  display: grid;
  gap: 20px;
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
  font-family: var(--eink-font-mono);
  font-size: 20px;
  font-weight: 600;
  color: var(--eink-ink);
  flex-shrink: 0;
}

.slide-card {
  padding: 16px 18px;
  border: 1.3px solid var(--eink-ink);
  border-radius: 10px 8px 12px 9px;
  background: var(--eink-paper);
  display: flex;
  flex-direction: column;
  font-size: 18px;
  line-height: 1.56;
}

.slide-card.is-negative {
  border-style: dashed;
  border-color: var(--eink-faint);
  background: rgba(224, 226, 217, 0.45);
}

.slide-card.is-featured,
.slide-card.is-positive {
  border-width: 2px;
}

.slide-card-head {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 10px;
  padding-bottom: 10px;
  border-bottom: 1px dashed var(--eink-rule);
}

.slide-card-num,
.slide-card-step,
.slide-card-badge {
  align-self: flex-start;
  font-family: var(--eink-font-mono);
  font-size: 12px;
  padding: 2px 9px;
  border: 1px solid var(--eink-ink);
  border-radius: 4px;
  background: var(--eink-mark);
  color: var(--eink-ink);
}

.slide-card.is-featured .slide-card-badge,
.slide-card.is-featured .slide-card-num,
.slide-card.is-positive .slide-card-badge,
.slide-card.is-positive .slide-card-num {
  background: var(--eink-ink);
  color: var(--eink-paper);
}

.slide-card-title {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  background: transparent !important;
  font-family: var(--eink-font-hand);
  font-size: 20px;
  font-weight: 600;
  color: var(--eink-ink);
}

.slide-card-content p {
  margin: 0 0 10px;
}

.slide-card-content li {
  margin-bottom: 8px;
  font-size: 18px;
}

/* Bottom Anchor Takeaway Bar (E-Ink Annotation Strip) */
.slide-takeaway-bar {
  margin-top: 16px;
  padding: 10px 18px;
  border-left: 3.5px solid var(--eink-ink);
  background: var(--eink-surface);
  font-family: var(--eink-font-hand);
  font-size: 18px;
  line-height: 1.5;
  color: var(--eink-ink);
  flex-shrink: 0;
}

.slide-takeaway-bar p {
  margin: 0;
}

/* 3:4 Portrait Adaptation */
.ratio-3-4 .slide-canvas-content {
  padding: 88px 58px 72px;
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
  border-top: 1.25px dashed var(--eink-faint);
}
`;
