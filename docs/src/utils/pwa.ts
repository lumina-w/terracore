export interface OfflineAsset {
  url: string;
  size: number;
  hash: string;
}

export const MEDIA_HASH_HEADER = 'X-TC-Media-Hash';

export interface OfflineManifest {
  version: string;
  coreCount: number;
  coreBytes: number;
  mediaCount: number;
  mediaBytes: number;
  totalBytes: number;
  core: OfflineAsset[];
  media: OfflineAsset[];
}

export type AssetCategory = 'core' | 'media' | 'ignore';

export interface ByteRange {
  start: number;
  end: number;
}

const CORE_ROOT_FILES = new Set([
  '/search-index.json',
  '/site.webmanifest',
  '/favicon-16x16.png',
  '/favicon-32x32.png',
  '/apple-touch-icon.png',
  '/favicon.ico',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-192.png',
  '/icon-maskable-512.png',
  '/logo-128.webp',
]);

const IGNORED_FILES = new Set(['/sw.js', '/offline-manifest.json', '/robots.txt']);

/**
 * Converts a relative path inside `dist/` (POSIX slashes) into the public URL
 * served by Astro (`trailingSlash: 'always'`).
 */
export function distPathToUrl(relPath: string): string {
  const normalized = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (normalized === 'index.html') return '/';
  if (normalized.endsWith('/index.html')) {
    return `/${normalized.slice(0, -'index.html'.length)}`;
  }
  return `/${normalized}`;
}

/**
 * Classifies a built asset URL into:
 * - `core`: pages, JS/CSS bundles, fonts, search index, app icons (precached automatically)
 * - `media`: images, videos, PDFs, downloadable documents (cached on view or via full offline download)
 * - `ignore`: service worker itself, manifest metadata, sitemaps, sourcemaps
 */
export function classifyAssetUrl(url: string): AssetCategory {
  if (
    IGNORED_FILES.has(url) ||
    url.endsWith('.map') ||
    /^\/sitemap.*\.xml$/i.test(url) ||
    url.startsWith('/_vercel/')
  ) {
    return 'ignore';
  }

  if (
    url === '/' ||
    url.endsWith('/') ||
    url.endsWith('.html') ||
    url.startsWith('/_astro/') ||
    url.startsWith('/fonts/') ||
    CORE_ROOT_FILES.has(url)
  ) {
    return 'core';
  }

  return 'media';
}

/**
 * Parses a single HTTP `Range: bytes=...` header against a known total byte size.
 * Returns `null` when the header is absent, malformed, multi-range or unsatisfiable.
 */
export function parseByteRange(rangeHeader: string | null, totalSize: number): ByteRange | null {
  if (!rangeHeader || totalSize <= 0) return null;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return null;

  const [, startStr, endStr] = match;
  if (!startStr && !endStr) return null;

  let start: number;
  let end: number;

  if (!startStr) {
    const suffixLength = Number.parseInt(endStr, 10);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) return null;
    start = Math.max(0, totalSize - suffixLength);
    end = totalSize - 1;
  } else {
    start = Number.parseInt(startStr, 10);
    end = endStr ? Number.parseInt(endStr, 10) : totalSize - 1;
  }

  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  if (start < 0 || start >= totalSize) return null;
  end = Math.min(end, totalSize - 1);
  if (end < start) return null;

  return { start, end };
}

/** Formats bytes using es-CO locale rules (e.g. `21,4 MB`, `348 KB`). */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    const kb = Math.max(1, Math.round(bytes / 1024));
    return `${kb.toLocaleString('es-CO')} KB`;
  }
  const mb = bytes / (1024 * 1024);
  return `${mb.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`;
}
