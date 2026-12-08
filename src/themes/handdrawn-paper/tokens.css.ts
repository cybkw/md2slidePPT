export const tokensCss = /* css */ `
:root {
  --viewport-bg: #22211e;
  --progress-color: #d66f4d;

  /* Visual DNA V6 Palette (adapted from ian-handdrawn-ppt, MIT) */
  --hd-paper: #fbfaf5;
  --hd-ink: #111111;
  --hd-muted: #5f5a50;
  --hd-faint: #a7a195;
  --hd-blue: #d9e8f6;
  --hd-green: #dcead6;
  --hd-peach: #f5deb8;
  --hd-purple: #e4dcf4;
  --hd-accent: #d66f4d;

  /* Hard-pen restrained Chinese typography stack */
  --hd-font-hand: 'LXGW WenKai', 'Kaiti SC', 'STKaiti', 'KaiTi', 'PingFang SC', 'Microsoft YaHei UI', sans-serif;
  --hd-font-body: 'LXGW WenKai', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei UI', sans-serif;
  --hd-font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

  --hd-pad-x: 96px;
  --hd-pad-top: 76px;
  --hd-pad-bottom: 68px;
}

.md2slide-slide {
  background-color: var(--hd-paper);
  /* Extremely subtle paper grain — no yellow/beige tint, no borders */
  background-image: radial-gradient(rgba(17, 17, 17, 0.032) 0.65px, transparent 0.65px);
  background-size: 22px 22px;
  color: var(--hd-ink);
  font-family: var(--hd-font-body);
  font-size: 20px;
  line-height: 1.72;
}
`;
