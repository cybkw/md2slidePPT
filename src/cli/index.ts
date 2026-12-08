#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { cac } from 'cac';
import {
  buildHtml,
  listThemes,
  CANVAS_SIZES,
  type AspectRatio,
} from '../core/index.js';
import { createLocalAssetResolver } from './assets.js';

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
  .command('[input]', '将 Markdown 文件转换为单文件离线 HTML PPT')
  .option('-o, --output <file>', '输出 HTML 文件路径（默认同目录同名 .html）')
  .option('-t, --theme <id>', '主题名称（editorial-light | handdrawn-paper | handdrawn-eink | aurora-dark）')
  .option('-r, --ratio <ratio>', '画幅比例（16:9 | 4:3 | 3:4）')
  .option('--paginate <mode>', '分页模式（auto | manual）')
  .action(
    async (
      input: string | undefined,
      options: {
        output?: string;
        theme?: string;
        ratio?: string;
        paginate?: string;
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

      const outputPath = options.output
        ? path.resolve(process.cwd(), options.output)
        : path.join(
            path.dirname(inputPath),
            `${path.basename(inputPath, path.extname(inputPath))}.html`,
          );

      try {
        const { html, deck } = await buildHtml(markdown, {
          theme: options.theme,
          ratio,
          paginate,
          resolveAsset: createLocalAssetResolver(path.dirname(inputPath)),
        });

        await fs.mkdir(path.dirname(outputPath), { recursive: true });
        await fs.writeFile(outputPath, html, 'utf-8');

        const sizeKb = (Buffer.byteLength(html, 'utf-8') / 1024).toFixed(1);
        const features = [
          deck.features.hasCode ? '代码高亮' : null,
          deck.features.hasMermaid ? 'Mermaid' : null,
          deck.features.hasMath ? 'LaTeX' : null,
        ]
          .filter(Boolean)
          .join(' / ');

        console.log(`已生成单文件 HTML PPT：${outputPath}`);
        console.log(
          `主题：${deck.themeId} | 比例：${deck.ratio} (${deck.canvas.width}x${deck.canvas.height}) | 页数：${deck.slides.length} | 大小：${sizeKb} KB`,
        );
        if (features) {
          console.log(`内联增强特性：${features}`);
        }
      } catch (err) {
        console.error('生成失败：', err instanceof Error ? err.message : String(err));
        process.exitCode = 1;
      }
    },
  );

cli.help();
cli.version('0.1.0');
cli.parse();
