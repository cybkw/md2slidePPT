export const tokensCss = /* css */ `
:root {
  --viewport-bg: #232421;
  --progress-color: #171716;

  /* E-Ink Matte Paper & Pure Ink Grayscale Palette */
  --eink-paper: #eaebe4;
  --eink-surface: #e0e2d9;
  --eink-mark: #d4d6cd;
  --eink-mark-strong: #c5c8bd;
  --eink-ink: #171716;
  --eink-muted: #4b4c47;
  --eink-faint: #7d7f78;
  --eink-rule: #bdbeb6;

  /* Restrained Hard-Pen Chinese + Crisp Editorial E-Ink Stack */
  --eink-font-hand: 'LXGW WenKai', 'Kaiti SC', 'STKaiti', 'KaiTi', 'Songti SC', 'Noto Serif SC', serif;
  --eink-font-body: 'LXGW WenKai', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei UI', sans-serif;
  --eink-font-mono: 'JetBrains Mono', 'Cascadia Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

  --eink-pad-x: 92px;
  --eink-pad-top: 78px;
  --eink-pad-bottom: 66px;
}

.md2slide-slide {
  background-color: var(--eink-paper);
  /* Subtle electronic-ink micro-grain texture, matte zero-glare */
  background-image:
    radial-gradient(rgba(23, 23, 22, 0.042) 0.7px, transparent 0.7px),
    radial-gradient(rgba(23, 23, 22, 0.022) 0.7px, transparent 0.7px);
  background-size: 18px 18px;
  background-position: 0 0, 9px 9px;
  color: var(--eink-ink);
  font-family: var(--eink-font-body);
  font-size: 20px;
  line-height: 1.72;
  letter-spacing: 0.012em;
}
`;
