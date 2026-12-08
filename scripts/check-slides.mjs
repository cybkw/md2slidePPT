#!/usr/bin/env node
/**
 * md2slide 自动化三关验收脚本（零额外 npm 依赖，基于 Node 原生 WebSocket + 本机 Edge/Chrome CDP）
 * 1. 静态结构自查：页数、备注覆盖、未解析本地图片、外部 CDN 泄露
 * 2. 真实渲染实测：1280x720 画布零溢屏、不撞底栏、图片完整加载、正文计算字号不低于底线
 * 3. 可选高速批量截图（通过 --screenshots <dir> 输出 PNG 供人工与 AI 审图）
 */
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';

function parseArgs(argv) {
  const args = { input: '', screenshots: '', minFont: 18 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--screenshots' || a === '-s') {
      args.screenshots = argv[++i] ?? '';
    } else if (a === '--min-font') {
      args.minFont = Number(argv[++i] ?? 18);
    } else if (!a.startsWith('-') && !args.input) {
      args.input = a;
    }
  }
  return args;
}

function findBrowserExecutable() {
  if (process.env.CHROME_PATH && fsSync.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates =
    process.platform === 'win32'
      ? [
          `${process.env['ProgramFiles(x86)']}\\Microsoft\\Edge\\Application\\msedge.exe`,
          `${process.env.ProgramFiles}\\Microsoft\\Edge\\Application\\msedge.exe`,
          `${process.env.ProgramFiles}\\Google\\Chrome\\Application\\chrome.exe`,
          `${process.env['ProgramFiles(x86)']}\\Google\\Chrome\\Application\\chrome.exe`,
          `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
        ]
      : process.platform === 'darwin'
        ? [
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
          ]
        : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/microsoft-edge'];

  return candidates.find((p) => p && fsSync.existsSync(p)) ?? null;
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 9222;
      server.close(() => resolve(port));
    });
    server.on('error', reject);
  });
}

async function waitForDebugEndpoint(port, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {
      // retry until browser starts
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('等待无头浏览器 CDP 调试端口超时');
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }

  ready() {
    if (this.ws.readyState === WebSocket.OPEN) return Promise.resolve();
    return new Promise((resolve, reject) => {
      this.ws.addEventListener('open', () => resolve(), { once: true });
      this.ws.addEventListener('error', (err) => reject(err), { once: true });
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    try {
      this.ws.close();
    } catch {
      // ignore
    }
  }
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function runStaticChecks(htmlText) {
  const errors = [];
  const warnings = [];

  const slideMatches = [...htmlText.matchAll(/<section\s+class="md2slide-slide[^"]*"/g)];
  const slideCount = slideMatches.length;
  if (slideCount === 0) {
    errors.push('未检测到任何 .md2slide-slide 页面');
  }

  const relativeImg = htmlText.match(/<img[^>]+src=["'](?:\.\.?\/|[^"':]+?\.(?:png|jpe?g|webp|svg|gif))["']/gi);
  if (relativeImg && relativeImg.length > 0) {
    errors.push(`发现 ${relativeImg.length} 处未内联的本地图片路径（离线打开会裂图）`);
  }

  const externalCdn = htmlText.match(/<(?:script|link)[^>]+(?:src|href)=["']https?:\/\//gi);
  if (externalCdn && externalCdn.length > 0) {
    errors.push(`发现 ${externalCdn.length} 处外部 CDN 引用，违反单文件离线红线`);
  }

  return { slideCount, errors, warnings };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.input) {
    console.error('用法：node scripts/check-slides.mjs <deck.html> [--screenshots <dir>] [--min-font 18]');
    process.exit(1);
  }

  const htmlPath = path.resolve(process.cwd(), opts.input);
  const htmlText = await fs.readFile(htmlPath, 'utf-8');

  // Gate 1: Static checks
  const staticRes = await runStaticChecks(htmlText);
  const issues = [...staticRes.errors];
  const notes = [];

  const browserPath = findBrowserExecutable();
  if (!browserPath) {
    console.error('未找到本机 Edge 或 Chrome，无法执行第 2 关真实渲染验收（可通过 CHROME_PATH 指定）。');
    process.exit(1);
  }

  const port = await getFreePort();
  const profileDir = await fs.mkdtemp(path.join(os.tmpdir(), 'md2slide-check-'));
  const proc = spawn(
    browserPath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profileDir}`,
      '--window-size=1340,780',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  let cdp = null;
  try {
    const wsUrl = await waitForDebugEndpoint(port);
    cdp = new CdpClient(wsUrl);
    await cdp.ready();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1340,
      height: 780,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const fileUrl = pathToFileURL(htmlPath).href;
    await cdp.send('Page.navigate', { url: fileUrl });
    await sleep(600);

    // Wait up to 4s if page uses Mermaid
    const waitStart = Date.now();
    while (Date.now() - waitStart < 4000) {
      const readyEval = await cdp.send('Runtime.evaluate', {
        expression: `(() => {
          const cfg = window.__MD2SLIDE_CONFIG__ || {};
          if (!cfg.hasMermaid) return true;
          return document.documentElement.dataset.mermaidReady === 'true' || document.documentElement.dataset.mermaidReady === 'error';
        })()`,
        returnByValue: true,
      });
      if (readyEval.result?.value === true) break;
      await sleep(150);
    }

    if (opts.screenshots) {
      await fs.mkdir(path.resolve(process.cwd(), opts.screenshots), { recursive: true });
    }

    // Measure every slide
    const countEval = await cdp.send('Runtime.evaluate', {
      expression: `document.querySelectorAll('.md2slide-slide').length`,
      returnByValue: true,
    });
    const total = Number(countEval.result?.value ?? 0);
    let notedSlides = 0;

    for (let i = 0; i < total; i++) {
      await cdp.send('Runtime.evaluate', {
        expression: `window.location.hash = '#${i + 1}'; document.getElementById('md2slide-hud')?.classList.remove('is-visible');`,
      });
      await sleep(120);

      const inspect = await cdp.send('Runtime.evaluate', {
        expression: `(() => {
          const slide = document.querySelectorAll('.md2slide-slide')[${i}];
          if (!slide) return null;
          const content = slide.querySelector('.slide-canvas-content');
          const contentRect = content ? content.getBoundingClientRect() : null;
          const overflowY = content ? Math.round(content.scrollHeight - content.clientHeight) : 0;
          const overflowX = content ? Math.round(content.scrollWidth - content.clientWidth) : 0;

          // Check bottom chrome collision if a footer bar exists
          const footerChrome = slide.querySelector('.eink-chrome-bottom, .ed-chrome-footer');
          const bodyEl = slide.querySelector('.slide-takeaway-bar') || slide.querySelector('.slide-body');
          let footerOverlap = 0;
          if (footerChrome && bodyEl) {
            const fRect = footerChrome.getBoundingClientRect();
            const bRect = bodyEl.getBoundingClientRect();
            footerOverlap = Math.round(bRect.bottom - fRect.top);
          }

          // Check minimum readable body font size
          const textEls = Array.from(slide.querySelectorAll('.slide-body p, .slide-body li, .slide-body td'));
          let minFont = 999;
          let minFontSample = '';
          for (const el of textEls) {
            const txt = (el.textContent || '').trim();
            if (!txt) continue;
            if (el.closest('pre, code, .katex, svg')) continue;
            const fs = parseFloat(getComputedStyle(el).fontSize || '20');
            if (fs < minFont) {
              minFont = fs;
              minFontSample = txt.slice(0, 18);
            }
          }
          if (minFont === 999) minFont = null;

          // Check broken images
          const imgs = Array.from(slide.querySelectorAll('img'));
          const brokenImgs = imgs.filter((img) => !img.complete || img.naturalWidth === 0).length;

          return {
            index: ${i + 1},
            layout: slide.dataset.layout || '',
            hasNotes: Boolean((slide.dataset.notes || '').trim()),
            overflowY,
            overflowX,
            footerOverlap,
            minFont,
            minFontSample,
            brokenImgs,
            title: (slide.querySelector('h1, h2')?.textContent || '').trim().slice(0, 28),
          };
        })()`,
        returnByValue: true,
      });

      const r = inspect.result?.value;
      if (!r) continue;
      if (r.hasNotes) notedSlides += 1;

      const slideErrs = [];
      if (r.overflowY > 3) slideErrs.push(`垂直溢屏 +${r.overflowY}px`);
      if (r.overflowX > 3) slideErrs.push(`水平溢屏 +${r.overflowX}px`);
      if (r.footerOverlap > 2) slideErrs.push(`内容侵占底栏 +${r.footerOverlap}px`);
      if (r.brokenImgs > 0) slideErrs.push(`存在 ${r.brokenImgs} 张裂图`);
      if (r.minFont !== null && r.minFont < opts.minFont - 0.1) {
        slideErrs.push(`正文字号 ${r.minFont}px < 底线 ${opts.minFont}px（"${r.minFontSample}"）`);
      }

      if (slideErrs.length > 0) {
        issues.push(`第 ${String(r.index).padStart(2, '0')} 页 [${r.layout}] "${r.title}": ${slideErrs.join('；')}`);
      } else {
        notes.push(
          `  ✓ P${String(r.index).padStart(2, '0')} [${r.layout.padEnd(11)}] minFont=${r.minFont ?? '-'}px  ${r.title}`,
        );
      }

      if (opts.screenshots) {
        const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
        const outFile = path.join(
          path.resolve(process.cwd(), opts.screenshots),
          `slide-${String(r.index).padStart(2, '0')}.png`,
        );
        await fs.writeFile(outFile, Buffer.from(shot.data, 'base64'));
      }
    }

    console.log(`\nmd2slide 自动化三关验收报告：${path.basename(htmlPath)}`);
    console.log(`总页数：${total} | 含演讲者备注：${notedSlides}/${total} | 字号底线：>= ${opts.minFont}px`);
    for (const line of notes) console.log(line);

    if (issues.length > 0) {
      console.error(`\n❌ 未通过项（${issues.length} 处）：`);
      for (const err of issues) console.error(`  - ${err}`);
      process.exitCode = 1;
    } else {
      console.log(`\n✅ 全部 ${total} 页通过三关检测（零溢屏、零裂图、字号达标、零外链 CDN）。`);
    }
  } finally {
    cdp?.close();
    proc.kill();
    await fs.rm(profileDir, { recursive: true, force: true }).catch(() => {});
  }
}

main().catch((err) => {
  console.error('验收脚本执行失败：', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
