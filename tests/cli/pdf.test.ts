import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { buildHtml } from '../../src/core/index.js';
import { exportHtmlToPdf, findBrowserExecutable } from '../../src/cli/pdf.js';

function countPdfPages(buffer: Buffer): number {
  const latin1 = buffer.toString('latin1');
  return (latin1.match(/\/Type\s*\/Page\b(?!s)/g) || []).length;
}

describe('md2slide silent PDF exporter', () => {
  it('throws clear error when source HTML file does not exist', async () => {
    await expect(
      exportHtmlToPdf('/non-existent-path/missing.html', '/tmp/out.pdf'),
    ).rejects.toThrow(/找不到源 HTML 文件/);
  });

  it('exports a valid PDF matching exact slide count without trailing blank pages (including Mermaid)', async () => {
    const browser = findBrowserExecutable();
    if (!browser) return;

    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'md2slide-pdf-test-'));
    try {
      const md = `# PDF 导出测试

副标题

## 第二页：Mermaid 尾页防空白回归

\`\`\`mermaid
flowchart LR
  A[普通 Markdown] --> B[单文件 HTML] --> C[高清 PDF]
\`\`\`

> 底部结论锚点条
`;
      const { html } = await buildHtml(md, { theme: 'aurora-dark' });
      const htmlPath = path.join(tmpDir, 'deck.html');
      const pdfPath = path.join(tmpDir, 'deck.pdf');
      await fs.writeFile(htmlPath, html, 'utf-8');

      const result = await exportHtmlToPdf(htmlPath, pdfPath);
      expect(result.slideCount).toBe(2);
      expect(result.canvasWidth).toBe(1280);
      expect(result.canvasHeight).toBe(720);
      expect(result.bytes).toBeGreaterThan(2000);

      const buf = await fs.readFile(pdfPath);
      expect(buf.subarray(0, 5).toString('ascii')).toBe('%PDF-');
      // Regression check: Mermaid appends a .mermaidTooltip div to document.body;
      // @media print must hide non-viewport body siblings so no trailing blank page is emitted.
      expect(countPdfPages(buf)).toBe(2);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  }, 25000);

  it('exports exact portrait canvas dimensions for 3:4 ratio', async () => {
    const browser = findBrowserExecutable();
    if (!browser) return;

    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'md2slide-pdf-34-'));
    try {
      const md = `# 竖屏封面\n\n## 第二页\n\n- 竖屏条目`;
      const { html } = await buildHtml(md, { theme: 'handdrawn-eink', ratio: '3:4' });
      const htmlPath = path.join(tmpDir, 'portrait.html');
      const pdfPath = path.join(tmpDir, 'portrait.pdf');
      await fs.writeFile(htmlPath, html, 'utf-8');

      const result = await exportHtmlToPdf(htmlPath, pdfPath);
      expect(result.slideCount).toBe(2);
      expect(result.canvasWidth).toBe(900);
      expect(result.canvasHeight).toBe(1200);

      const buf = await fs.readFile(pdfPath);
      expect(countPdfPages(buf)).toBe(2);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  }, 25000);
});
