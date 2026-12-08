import fs from 'node:fs/promises';
import path from 'node:path';
import type { AssetResolver } from '../core/types.js';

const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
};

function isExternalOrDataUrl(src: string): boolean {
  return /^(?:https?:|data:|blob:|mailto:|#)/i.test(src.trim());
}

/**
 * Creates an AssetResolver that reads local image files relative to `baseDir`
 * and encodes them as Base64 Data URLs for single-file offline HTML delivery.
 */
export function createLocalAssetResolver(baseDir: string): AssetResolver {
  return async (src: string) => {
    const trimmed = src.trim();
    if (!trimmed || isExternalOrDataUrl(trimmed)) {
      return null;
    }

    const decoded = decodeURIComponent(trimmed);
    const fullPath = path.resolve(baseDir, decoded);
    const ext = path.extname(fullPath).toLowerCase();
    const mime = MIME_BY_EXT[ext];
    if (!mime) return null;

    try {
      const buffer = await fs.readFile(fullPath);
      return `data:${mime};base64,${buffer.toString('base64')}`;
    } catch {
      return null;
    }
  };
}
