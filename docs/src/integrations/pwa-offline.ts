import { createHash } from 'node:crypto';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import {
  classifyAssetUrl,
  distPathToUrl,
  type OfflineAsset,
  type OfflineManifest,
} from '../utils/pwa';
import { buildServiceWorkerSource } from '../utils/sw-template';

async function walkFiles(dir: string, rootDir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(full, rootDir)));
    } else if (entry.isFile()) {
      results.push(path.relative(rootDir, full));
    }
  }
  return results;
}

export async function generateOfflineArtifacts(distDir: string): Promise<OfflineManifest> {
  const relFiles = (await walkFiles(distDir, distDir)).sort();
  const core: OfflineAsset[] = [];
  const media: OfflineAsset[] = [];
  const hash = createHash('sha256');

  for (const relPath of relFiles) {
    const url = distPathToUrl(relPath);
    const category = classifyAssetUrl(url);
    if (category === 'ignore') continue;

    const fullPath = path.join(distDir, relPath);
    const [info, content] = await Promise.all([stat(fullPath), readFile(fullPath)]);
    const fileHash = createHash('sha256').update(content).digest('hex').slice(0, 12);
    const asset: OfflineAsset = { url, size: info.size, hash: fileHash };

    hash.update(`${url}:${fileHash}\n`);

    if (category === 'core') {
      core.push(asset);
    } else {
      media.push(asset);
    }
  }

  const coreBytes = core.reduce((sum, item) => sum + item.size, 0);
  const mediaBytes = media.reduce((sum, item) => sum + item.size, 0);

  const manifest: OfflineManifest = {
    version: hash.digest('hex').slice(0, 12),
    coreCount: core.length,
    coreBytes,
    mediaCount: media.length,
    mediaBytes,
    totalBytes: coreBytes + mediaBytes,
    core,
    media,
  };

  await writeFile(
    path.join(distDir, 'offline-manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
    'utf-8',
  );
  await writeFile(path.join(distDir, 'sw.js'), buildServiceWorkerSource(manifest), 'utf-8');

  return manifest;
}

export default function pwaOffline(): AstroIntegration {
  return {
    name: 'terracore-pwa-offline',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const manifest = await generateOfflineArtifacts(distDir);
        logger.info(
          `PWA offline ready (v${manifest.version}): ${manifest.coreCount} core assets, ${manifest.mediaCount} media assets.`,
        );
      },
    },
  };
}
