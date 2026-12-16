import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { classifyAssetUrl, distPathToUrl, formatBytes, parseByteRange } from './pwa';
import { generateOfflineArtifacts } from '../integrations/pwa-offline';

describe('distPathToUrl', () => {
  it('normalizes root and nested index.html paths to trailing-slash URLs', () => {
    expect(distPathToUrl('index.html')).toBe('/');
    expect(distPathToUrl('empezar/recorrido/index.html')).toBe('/empezar/recorrido/');
    expect(distPathToUrl('404.html')).toBe('/404.html');
    expect(distPathToUrl('videos/recorrido-app.mp4')).toBe('/videos/recorrido-app.mp4');
  });
});

describe('classifyAssetUrl', () => {
  it('classifies core pages, bundles, fonts, search index and brand icons as core', () => {
    expect(classifyAssetUrl('/')).toBe('core');
    expect(classifyAssetUrl('/empezar/recorrido/')).toBe('core');
    expect(classifyAssetUrl('/404.html')).toBe('core');
    expect(classifyAssetUrl('/_astro/app.abc123.js')).toBe('core');
    expect(classifyAssetUrl('/fonts/inter.woff2')).toBe('core');
    expect(classifyAssetUrl('/search-index.json')).toBe('core');
    expect(classifyAssetUrl('/site.webmanifest')).toBe('core');
    expect(classifyAssetUrl('/icon-512.png')).toBe('core');
    expect(classifyAssetUrl('/favicon.ico')).toBe('core');
    expect(classifyAssetUrl('/icon-maskable-512.png')).toBe('core');
    expect(classifyAssetUrl('/logo-128.webp')).toBe('core');
  });

  it('classifies screenshots, videos and documents as media', () => {
    expect(classifyAssetUrl('/capturas/landing.webp')).toBe('media');
    expect(classifyAssetUrl('/videos/recorrido-app.mp4')).toBe('media');
    expect(classifyAssetUrl('/documentos/manual.pdf')).toBe('media');
    expect(classifyAssetUrl('/terracore.jpg')).toBe('media');
  });

  it('ignores service worker, manifest metadata, sitemaps and sourcemaps', () => {
    expect(classifyAssetUrl('/sw.js')).toBe('ignore');
    expect(classifyAssetUrl('/offline-manifest.json')).toBe('ignore');
    expect(classifyAssetUrl('/robots.txt')).toBe('ignore');
    expect(classifyAssetUrl('/sitemap-index.xml')).toBe('ignore');
    expect(classifyAssetUrl('/_astro/app.js.map')).toBe('ignore');
    expect(classifyAssetUrl('/_vercel/insights/script.js')).toBe('ignore');
  });
});

describe('parseByteRange', () => {
  it('parses standard open-ended, bounded and suffix byte ranges', () => {
    expect(parseByteRange('bytes=0-', 1000)).toEqual({ start: 0, end: 999 });
    expect(parseByteRange('bytes=100-199', 1000)).toEqual({ start: 100, end: 199 });
    expect(parseByteRange('bytes=500-5000', 1000)).toEqual({ start: 500, end: 999 });
    expect(parseByteRange('bytes=-200', 1000)).toEqual({ start: 800, end: 999 });
    expect(parseByteRange('bytes=-5000', 1000)).toEqual({ start: 0, end: 999 });
  });

  it('rejects invalid or unsatisfiable ranges', () => {
    expect(parseByteRange(null, 1000)).toBeNull();
    expect(parseByteRange('bytes=-', 1000)).toBeNull();
    expect(parseByteRange('bytes=1000-1200', 1000)).toBeNull();
    expect(parseByteRange('bytes=300-200', 1000)).toBeNull();
    expect(parseByteRange('bytes=0-10, 20-30', 1000)).toBeNull();
    expect(parseByteRange('items=0-10', 1000)).toBeNull();
  });
});

describe('formatBytes', () => {
  it('formats kilobytes and megabytes using es-CO locale', () => {
    expect(formatBytes(0)).toBe('0 KB');
    expect(formatBytes(348 * 1024)).toBe('348 KB');
    expect(formatBytes(10.5 * 1024 * 1024)).toBe('10,5 MB');
  });
});

describe('generateOfflineArtifacts', () => {
  it('builds offline-manifest.json and sw.js from a built dist directory', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'tc-docs-pwa-'));
    try {
      await mkdir(path.join(dir, 'empezar'), { recursive: true });
      await mkdir(path.join(dir, '_astro'), { recursive: true });
      await mkdir(path.join(dir, 'videos'), { recursive: true });
      await mkdir(path.join(dir, 'capturas'), { recursive: true });

      await writeFile(path.join(dir, 'index.html'), '<html>home</html>');
      await writeFile(path.join(dir, 'empezar', 'index.html'), '<html>empezar</html>');
      await writeFile(path.join(dir, '_astro', 'main.js'), 'console.log("ok")');
      await writeFile(path.join(dir, 'search-index.json'), '[]');
      await writeFile(path.join(dir, 'robots.txt'), 'User-agent: *');
      await writeFile(path.join(dir, 'capturas', 'a.webp'), 'img-bytes');
      await writeFile(path.join(dir, 'videos', 'demo.mp4'), 'video-bytes-123456');

      const manifest = await generateOfflineArtifacts(dir);

      expect(manifest.version).toMatch(/^[a-f0-9]{12}$/);
      expect(manifest.core.map((a) => a.url)).toEqual([
        '/_astro/main.js',
        '/empezar/',
        '/',
        '/search-index.json',
      ]);
      expect(manifest.media.map((a) => a.url)).toEqual(['/capturas/a.webp', '/videos/demo.mp4']);
      expect(manifest.totalBytes).toBe(manifest.coreBytes + manifest.mediaBytes);

      const writtenManifest = JSON.parse(
        await readFile(path.join(dir, 'offline-manifest.json'), 'utf-8'),
      );
      expect(writtenManifest.version).toBe(manifest.version);

      const swSource = await readFile(path.join(dir, 'sw.js'), 'utf-8');
      expect(swSource).toContain(`const VERSION = "${manifest.version}"`);
      expect(swSource).toContain('/videos/demo.mp4');
      expect(swSource).toContain('MEDIA_HASHES');
      expect(swSource).toContain('Partial Content');

      // Replacing a single media file keeping the same name changes only its hash and build version.
      const prevImgHash = manifest.media.find((a) => a.url === '/capturas/a.webp')?.hash;
      const prevVideoHash = manifest.media.find((a) => a.url === '/videos/demo.mp4')?.hash;
      expect(prevImgHash).toMatch(/^[a-f0-9]{12}$/);
      expect(prevVideoHash).toMatch(/^[a-f0-9]{12}$/);

      await writeFile(path.join(dir, 'capturas', 'a.webp'), 'updated-img-bytes');
      const updated = await generateOfflineArtifacts(dir);
      expect(updated.version).not.toBe(manifest.version);
      expect(updated.media.find((a) => a.url === '/capturas/a.webp')?.hash).not.toBe(prevImgHash);
      expect(updated.media.find((a) => a.url === '/videos/demo.mp4')?.hash).toBe(prevVideoHash);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
