#!/usr/bin/env node
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { cac } from 'cac';
import {
  buildHtml,
  listThemes,
  CANVAS_SIZES,
  type AspectRatio,
} from '../core/index.js';
import { createLocalAssetResolver } from './assets.js';
import { exportHtmlToPdf } from './pdf.js';

const cli = cac('md2slide');

cli
  .command('themes', '列出所有内置主题')
  .action(() => {
    const themes = listThemes();
    console.log('内置主题列表：\n');
    for (const t of themes) {
      console.log(`  ${t.id.padEnd(18)} ${t.name}`);
      console.log(`  ${''.padEnd(18)} ${t.description}`);
      if (t.source) {
        console.log(`  ${''.padEnd(18)} 来源：${t.source}`);
      }
      console.log('');
    }
  });

cli
  .command('pdf <htmlFile>', '将已生成的 md2slide HTML 幻灯片静默导出为高清矢量 PDF')
  .option('-o, --output <file>', '输出 PDF 文件路径（默认同目录同名 .pdf）')
  .option('--browser <path>', '手动指定 Edge/Chrome 可执行文件路径（也可设 CHROME_PATH）')
  .action(async (htmlFile: string, options: { output?: string; browser?: string }) => {
    const htmlPath = path.resolve(process.cwd(), htmlFile);
    const pdfPath = options.output
      ? path.resolve(process.cwd(), options.output)
      : path.join(path.dirname(htmlPath), `${path.basename(htmlPath, path.extname(htmlPath))}.pdf`);

    try {
      const res = await exportHtmlToPdf(htmlPath, pdfPath, { browserPath: options.browser });
      const sizeKb = (res.bytes / 1024).toFixed(1);
      console.log(`已导出高清矢量 PDF：${res.pdfPath}`);
      console.log(
        `页数：${res.slideCount} | 画布：${res.canvasWidth}x${res.canvasHeight} | 大小：${sizeKb} KB`,
      );
    } catch (err) {
      console.error('导出 PDF 失败：', err instanceof Error ? err.message : String(err));
      process.exitCode = 1;
    }
  });

cli
  .command('[input]', '将 Markdown 文件转换为单文件离线 HTML PPT（支持 --pdf 同步静默导出 PDF）')
  .option('-o, --output <file>', '输出文件路径（默认同目录同名 .html；若后缀为 .pdf 则直接导出 PDF）')
  .option('-t, --theme <id>', '主题名称（editorial-light | handdrawn-paper | handdrawn-eink | aurora-dark）')
  .option('-r, --ratio <ratio>', '画幅比例（16:9 | 4:3 | 3:4）')
  .option('--paginate <mode>', '分页模式（auto | manual）')
  .option('--pdf [file]', '同时静默导出高清矢量 PDF（不传路径时默认同目录同名 .pdf）')
  .option('--browser <path>', '手动指定 Edge/Chrome 路径用于 PDF 导出')
  .action(
    async (
      input: string | undefined,
      options: {
        output?: string;
        theme?: string;
        ratio?: string;
        paginate?: string;
        pdf?: boolean | string;
        browser?: string;
      },
    ) => {
      if (!input) {
        cli.outputHelp();
        process.exitCode = 1;
        return;
      }

      const inputPath = path.resolve(process.cwd(), input);
      let markdown: string;
      try {
        markdown = await fs.readFile(inputPath, 'utf-8');
      } catch (err) {
        console.error(`无法读取输入文件：${inputPath}`);
        console.error(err instanceof Error ? err.message : String(err));
        process.exitCode = 1;
        return;
      }

      let ratio: AspectRatio | undefined;
      if (options.ratio) {
        if (!(options.ratio in CANVAS_SIZES)) {
          console.error(
            `不支持的画幅比例 "${options.ratio}"，可选值：${Object.keys(CANVAS_SIZES).join(', ')}`,
          );
          process.exitCode = 1;
          return;
        }
        ratio = options.ratio as AspectRatio;
      }

      let paginate: 'auto' | 'manual' | undefined;
      if (options.paginate) {
        if (options.paginate !== 'auto' && options.paginate !== 'manual') {
          console.error(`不支持的分页模式 "${options.paginate}"，可选值：auto, manual`);
          process.exitCode = 1;
          return;
        }
        paginate = options.paginate;
      }

      const outputIsPdfOnly =
        typeof options.output === 'string' &&
        path.extname(options.output).toLowerCase() === '.pdf';

      const baseOutputDir = options.output
        ? path.dirname(path.resolve(process.cwd(), options.output))
        : path.dirname(inputPath);
      const baseOutputName = options.output
        ? path.basename(options.output, path.extname(options.output))
        : path.basename(inputPath, path.extname(inputPath));

      const htmlOutputPath = outputIsPdfOnly
        ? path.join(os.tmpdir(), `md2slide-tmp-${Date.now()}-${baseOutputName}.html`)
        : options.output
          ? path.resolve(process.cwd(), options.output)
          : path.join(baseOutputDir, `${baseOutputName}.html`);

      const pdfOutputPath = outputIsPdfOnly
        ? path.resolve(process.cwd(), options.output!)
        : typeof options.pdf === 'string' && options.pdf.trim()
          ? path.resolve(process.cwd(), options.pdf)
          : options.pdf === true
            ? path.join(baseOutputDir, `${baseOutputName}.pdf`)
            : null;

      try {
        const { html, deck } = await buildHtml(markdown, {
          theme: options.theme,
          ratio,
          paginate,
          resolveAsset: createLocalAssetResolver(path.dirname(inputPath)),
        });

        await fs.mkdir(path.dirname(htmlOutputPath), { recursive: true });
        await fs.writeFile(htmlOutputPath, html, 'utf-8');

        if (!outputIsPdfOnly) {
          const sizeKb = (Buffer.byteLength(html, 'utf-8') / 1024).toFixed(1);
          const features = [
            deck.features.hasCode ? '代码高亮' : null,
            deck.features.hasMermaid ? 'Mermaid' : null,
            deck.features.hasMath ? 'LaTeX' : null,
          ]
            .filter(Boolean)
            .join(' / ');

          console.log(`已生成单文件 HTML PPT：${htmlOutputPath}`);
          console.log(
            `主题：${deck.themeId} | 比例：${deck.ratio} (${deck.canvas.width}x${deck.canvas.height}) | 页数：${deck.slides.length} | 大小：${sizeKb} KB`,
          );
          if (features) {
            console.log(`内联增强特性：${features}`);
          }
        }

        if (pdfOutputPath) {
          const pdfRes = await exportHtmlToPdf(htmlOutputPath, pdfOutputPath, {
            browserPath: options.browser,
            canvasWidth: deck.canvas.width,
            canvasHeight: deck.canvas.height,
          });
          const pdfSizeKb = (pdfRes.bytes / 1024).toFixed(1);
          console.log(`已导出高清矢量 PDF：${pdfRes.pdfPath}`);
          console.log(
            `PDF 页数：${pdfRes.slideCount} | 尺寸：${pdfRes.canvasWidth}x${pdfRes.canvasHeight} | 大小：${pdfSizeKb} KB`,
          );
        }
      } catch (err) {
        console.error('生成失败：', err instanceof Error ? err.message : String(err));
        process.exitCode = 1;
      } finally {
        if (outputIsPdfOnly) {
          await fs.rm(htmlOutputPath, { force: true }).catch(() => {});
        }
      }
    },
  );

cli.help();
cli.version('0.2.0');
cli.parse();
