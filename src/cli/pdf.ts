import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export interface ExportPdfOptions {
  /** Override detected Chromium/Edge executable path */
  browserPath?: string;
  /** Override canvas width in CSS px (auto-read from HTML if omitted) */
  canvasWidth?: number;
  /** Override canvas height in CSS px (auto-read from HTML if omitted) */
  canvasHeight?: number;
  /** Max time to wait for browser & diagrams (ms) */
  timeoutMs?: number;
}

export interface ExportPdfResult {
  pdfPath: string;
  bytes: number;
  slideCount: number;
  canvasWidth: number;
  canvasHeight: number;
}

export function findBrowserExecutable(customPath?: string): string | null {
  if (customPath && fsSync.existsSync(customPath)) return customPath;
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
            '/Applications/Chromium.app/Contents/MacOS/Chromium',
          ]
        : [
            '/usr/bin/google-chrome',
            '/usr/bin/chromium',
            '/usr/bin/chromium-browser',
            '/usr/bin/microsoft-edge',
          ];

  return candidates.find((p) => p && fsSync.existsSync(p)) ?? null;
}

function getFreePort(): Promise<number> {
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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForDebugWsUrl(port: number, timeoutMs: number): Promise<string> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const targets = (await res.json()) as Array<{
          type?: string;
          webSocketDebuggerUrl?: string;
        }>;
        const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
      }
    } catch {
      // retry until browser starts listening
    }
    await sleep(120);
  }
  throw new Error('等待无头浏览器 CDP 调试端口超时');
}

class MinimalCdpClient {
  private ws: WebSocket;
  private nextId = 1;
  private pending = new Map<
    number,
    { resolve: (value: unknown) => void; reject: (err: Error) => void }
  >();

  constructor(wsUrl: string) {
    this.ws = new WebSocket(wsUrl);
    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(String(event.data)) as {
        id?: number;
        result?: unknown;
        error?: { message?: string };
      };
      if (msg.id && this.pending.has(msg.id)) {
        const entry = this.pending.get(msg.id)!;
        this.pending.delete(msg.id);
        if (msg.error) {
          entry.reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        } else {
          entry.resolve(msg.result);
        }
      }
    });
  }

  ready(): Promise<void> {
    if (this.ws.readyState === WebSocket.OPEN) return Promise.resolve();
    return new Promise((resolve, reject) => {
      this.ws.addEventListener('open', () => resolve(), { once: true });
      this.ws.addEventListener(
        'error',
        () => reject(new Error('无法连接到无头浏览器 CDP WebSocket')),
        { once: true },
      );
    });
  }

  send<T = Record<string, unknown>>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, {
        resolve: (v) => resolve(v as T),
        reject,
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close(): void {
    try {
      this.ws.close();
    } catch {
      // ignore close errors
    }
  }
}

/**
 * Exports a compiled md2slide single-file HTML presentation to an exact-canvas vector PDF
 * via local Edge/Chrome headless CDP (`Page.printToPDF`) with zero extra npm dependencies.
 */
export async function exportHtmlToPdf(
  htmlPath: string,
  pdfPath: string,
  options: ExportPdfOptions = {},
): Promise<ExportPdfResult> {
  const absHtml = path.resolve(htmlPath);
  const absPdf = path.resolve(pdfPath);
  const timeoutMs = options.timeoutMs ?? 15000;

  if (!fsSync.existsSync(absHtml)) {
    throw new Error(`找不到源 HTML 文件：${absHtml}`);
  }

  const browserPath = findBrowserExecutable(options.browserPath);
  if (!browserPath) {
    throw new Error(
      '未找到本机 Microsoft Edge 或 Google Chrome，无法静默导出 PDF（可通过环境变量 CHROME_PATH 指定浏览器路径）。',
    );
  }

  const port = await getFreePort();
  const profileDir = await fs.mkdtemp(path.join(os.tmpdir(), 'md2slide-pdf-'));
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

  let cdp: MinimalCdpClient | null = null;
  try {
    const wsUrl = await waitForDebugWsUrl(port, Math.min(timeoutMs, 10000));
    cdp = new MinimalCdpClient(wsUrl);
    await cdp.ready();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1340,
      height: 780,
      deviceScaleFactor: 1,
      mobile: false,
    });

    await cdp.send('Page.navigate', { url: pathToFileURL(absHtml).href });
    await sleep(350);

    // Wait for fonts, images, and optional Mermaid SVG diagrams to finish rendering
    const deadline = Date.now() + timeoutMs;
    let pageInfo: {
      canvasWidth: number;
      canvasHeight: number;
      slideCount: number;
      ready: boolean;
    } = {
      canvasWidth: options.canvasWidth ?? 1280,
      canvasHeight: options.canvasHeight ?? 720,
      slideCount: 0,
      ready: false,
    };

    while (Date.now() < deadline) {
      const evalRes = await cdp.send<{ result?: { value?: typeof pageInfo } }>('Runtime.evaluate', {
        expression: `(async () => {
          if (document.readyState !== 'complete') return { ready: false, canvasWidth: 1280, canvasHeight: 720, slideCount: 0 };
          if (document.fonts && document.fonts.ready) {
            await document.fonts.ready;
          }
          const cfg = window.__MD2SLIDE_CONFIG__ || {};
          const mermaidOk = !cfg.hasMermaid || document.documentElement.dataset.mermaidReady === 'true' || document.documentElement.dataset.mermaidReady === 'error';
          const imgs = Array.from(document.querySelectorAll('img'));
          const imgsOk = imgs.every((img) => img.complete);
          return {
            ready: mermaidOk && imgsOk,
            canvasWidth: Number(cfg.canvasWidth) || 1280,
            canvasHeight: Number(cfg.canvasHeight) || 720,
            slideCount: document.querySelectorAll('.md2slide-slide').length,
          };
        })()`,
        awaitPromise: true,
        returnByValue: true,
      });

      if (evalRes.result?.value) {
        pageInfo = evalRes.result.value;
        if (pageInfo.ready) break;
      }
      await sleep(150);
    }

    const canvasWidth = options.canvasWidth ?? pageInfo.canvasWidth;
    const canvasHeight = options.canvasHeight ?? pageInfo.canvasHeight;

    // 96 CSS px = 1 inch
    const paperWidth = canvasWidth / 96;
    const paperHeight = canvasHeight / 96;

    const pdfRes = await cdp.send<{ data: string }>('Page.printToPDF', {
      landscape: false,
      displayHeaderFooter: false,
      printBackground: true,
      preferCSSPageSize: true,
      paperWidth,
      paperHeight,
      marginTop: 0,
      marginBottom: 0,
      marginLeft: 0,
      marginRight: 0,
      scale: 1,
    });

    const buffer = Buffer.from(pdfRes.data, 'base64');
    await fs.mkdir(path.dirname(absPdf), { recursive: true });
    await fs.writeFile(absPdf, buffer);

    return {
      pdfPath: absPdf,
      bytes: buffer.byteLength,
      slideCount: pageInfo.slideCount,
      canvasWidth,
      canvasHeight,
    };
  } finally {
    cdp?.close();
    proc.kill();
    await fs.rm(profileDir, { recursive: true, force: true }).catch(() => {});
  }
}
