export const tokensCss = /* css */ `
:root {
  --viewport-bg: #020208;
  --progress-color: #38f9d7;

  /* 60-30-10 Deep Space & Single Aurora Accent */
  --au-bg: #050510;
  --au-surface: rgba(20, 27, 48, 0.72);
  --au-surface-strong: rgba(14, 38, 48, 0.62);
  --au-surface-danger: rgba(48, 18, 28, 0.44);
  --au-border: rgba(148, 163, 184, 0.22);
  --au-border-accent: rgba(56, 249, 215, 0.52);
  --au-border-danger: rgba(242, 116, 116, 0.48);

  --au-ink: #e6edf3;
  --au-muted: #9eb0c7;
  --au-subtle: #64748b;
  --au-accent: #38f9d7;
  --au-accent-soft: rgba(56, 249, 215, 0.12);
  --au-danger: #f27474;
  --au-danger-soft: rgba(242, 116, 116, 0.12);

  --au-font-sans: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei UI', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --au-font-mono: 'JetBrains Mono', 'Cascadia Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

  --au-pad-x: 78px;
  --au-pad-top: 60px;
  --au-pad-bottom: 58px;
}

.md2slide-slide {
  background-color: var(--au-bg);
  background-image:
    radial-gradient(circle at 82% 52%, rgba(56, 249, 215, 0.075) 0%, rgba(18, 30, 62, 0.18) 36%, transparent 64%),
    radial-gradient(circle at 18% 82%, rgba(30, 48, 92, 0.18) 0%, transparent 48%),
    radial-gradient(rgba(230, 237, 243, 0.22) 1px, transparent 1px);
  background-size: 100% 100%, 100% 100%, 96px 96px;
  color: var(--au-ink);
  font-family: var(--au-font-sans);
  font-size: 20px;
  line-height: 1.66;
}
`;
